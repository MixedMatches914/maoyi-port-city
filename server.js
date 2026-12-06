/**
 * 贸弈 · 知乎开放平台代理
 *
 * 为什么需要这一层：
 *   1. ZHIHU_ACCESS_SECRET 绝不能出现在前端 HTML 里（提交作品会被看到）
 *   2. 浏览器直连 developer.zhihu.com 会被 CORS 拦
 *   3. X-Request-Timestamp 需要服务端时间，且与知乎相差不能超过 10 分钟
 *
 * 启动：
 *   1. 在 .env 写入 ZHIHU_ACCESS_SECRET=（从 developer.zhihu.com/profile 生成）
 *   2. node server.js
 *   3. 打开 http://localhost:8787
 *
 * 没有 key 也能跑：所有 /api/* 返回 503，前端自动降级到本地文案，玩法不受影响。
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const url = require("url");

const PORT = process.env.PORT || 8787;
const ROOT = __dirname;
const ZHIHU_BASE = "https://developer.zhihu.com/api/v1";
const ZHIHU_CHAT = "https://developer.zhihu.com/v1/chat/completions";

/* ---------- 读取 .env（不依赖 dotenv） ---------- */
function loadEnv() {
  const p = path.join(ROOT, ".env");
  if (!fs.existsSync(p)) return;
  fs.readFileSync(p, "utf8").split(/\r?\n/).forEach(function (line) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) return;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (!process.env[m[1]]) process.env[m[1]] = v;
  });
}
loadEnv();

const SECRET = process.env.ZHIHU_ACCESS_SECRET || "";

/* ---------- 额度与缓存纪律 ---------- */
const quotaState = { chat: 0, search: 0, failedUntil: 0 };
const CACHE = new Map();
const INFLIGHT = new Map();
const TTL_CHAT = 0;          // 直答不缓存（每次上下文不同）
const TTL_SEARCH = 30 * 60e3; // 搜索缓存 30 分钟

function cacheGet(k) {
  const hit = CACHE.get(k);
  if (!hit) return null;
  if (Date.now() - hit.at > hit.ttl) return hit; // 过期也返回，额度紧张时兜底
  return hit;
}
function cacheSet(k, v, ttl) {
  CACHE.set(k, { at: Date.now(), v: v, ttl: ttl });
}

/* ---------- 知乎调用 ---------- */
function authHeaders() {
  return {
    Authorization: "Bearer " + SECRET,
    "X-Request-Timestamp": String(Math.floor(Date.now() / 1000)),
    "Content-Type": "application/json",
  };
}

function zhihuErrorText(code) {
  const map = {
    10001: "参数错误",
    20001: "知乎凭证无效，请检查 .env 里的 ZHIHU_ACCESS_SECRET",
    30001: "今天的额度或频率用完了",
    30002: "累计额度用完",
    30003: "请求被风控拦下",
    90001: "知乎服务暂时没响应",
  };
  return map[code] || "知乎接口异常";
}

async function zhihuChat(messages, model) {
  const res = await fetch(ZHIHU_CHAT, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      model: model || "zhida-fast-1p5",
      messages: messages,
      stream: false,
      temperature: 0.7,
    }),
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch (e) {
    throw new Error("直答返回非 JSON：" + text.slice(0, 120));
  }
  if (json.error) throw new Error(json.error.message || "直答调用失败");
  const choice = json.choices && json.choices[0] && json.choices[0].message;
  if (!choice || !choice.content) throw new Error("直答返回为空");
  return { content: choice.content, model: json.model || model };
}

async function zhihuSearch(kind, q, count) {
  const apiPath = kind === "global" ? "content/global_search" : "content/zhihu_search";
  const u = new URL(ZHIHU_BASE + "/" + apiPath);
  u.searchParams.set("Query", q); /* 知乎要求大写 Q，实测小写返回 10001 */
  u.searchParams.set("count", String(count || 5));
  const res = await fetch(u.toString(), { headers: authHeaders() });
  const json = await res.json();
  if (json.Code !== 0) throw new Error(zhihuErrorText(json.Code));
  return json.Data;
}

/* ---------- JSON 返回工具 ---------- */
function sendJSON(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Access-Control-Allow-Origin": "*",
  });
  res.end(body);
}

function readBody(req) {
  return new Promise(function (resolve, reject) {
    let buf = "";
    req.on("data", function (c) {
      buf += c;
      if (buf.length > 2e6) { reject(new Error("body 过大")); req.destroy(); }
    });
    req.on("end", function () { resolve(buf); });
    req.on("error", reject);
  });
}

/* ---------- 静态文件 ---------- */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".md": "text/markdown; charset=utf-8",
  ".woff2": "font/woff2",
};

function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === "/" || rel === "") rel = "/index.html";
  const file = path.join(ROOT, rel.replace(/^\/+/, ""));
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end("forbidden"); return; }
  fs.stat(file, function (err, st) {
    if (err || !st.isFile()) { res.writeHead(404); res.end("not found"); return; }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    fs.createReadStream(file).pipe(res);
  });
}

/* ---------- 路由 ---------- */
const server = http.createServer(async function (req, res) {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    });
    res.end();
    return;
  }


  /* 生成客户外壳：真相骨架由前端给定，模型只写文案，绝不告诉它客户类型 */
  if (pathname === "/api/gen-customer" && req.method === "POST") {
    if (!SECRET) { sendJSON(res, 503, { error: "no_key", message: "未配置知乎凭证" }); return; }
    try {
      const body = JSON.parse(await readBody(req));
      const seed = body.seed || {};
      const sys = [
        "你在为一个外贸风控游戏生成虚构的海外采购商询盘档案。",
        "只输出下面 6 行，每行格式必须是「标签：内容」，不要编号、不要加粗、不要任何解释、不要多余空行：",
        "公司名：（一个虚构的海外公司全称，带 GmbH 或 LLC 或 Co.Ltd，不要用真实知名企业）",
        "联系人：（人名 + 职位，例如 Anna Weber, Purchasing Manager）",
        "询盘：（一句英文询盘，真实买家会写的那种，不要超过 30 个词）",
        "观察1：（一句中文，只描述表面现象，如邮件措辞或语气，不超过 20 字）",
        "观察2：（一句中文，只描述表面现象，如落款或联系方式，不超过 20 字）",
        "观察3：（一句中文，只描述表面现象，如邮箱域名或时区，不超过 20 字）",
        "禁止出现这些词：风险、可疑、骗局、诈骗、真实、靠谱。只描述你看到的样子，不做判断。"
      ].join("\n");
      const user = "品类：" + (seed.product || "LED照明") + "。目标市场：" + (seed.market || "欧洲") +
        "。请给一个全新的虚构公司。";
      const out = await zhihuChat([{role:"system",content:sys},{role:"user",content:user}], "zhida-fast-1p5");
      let data;
      try {
        const raw = String(out.content);
        const pick = function(labels){
          for (var i=0;i<labels.length;i++){
            var re = new RegExp(labels[i] + "\\s*[:：]\\s*([^\\n]+)");
            var m = raw.match(re);
            if (m && m[1]) return m[1].replace(/[*`#]/g,"").trim();
          }
          return "";
        };
        var obs = [pick(["观察1","观察一"]),pick(["观察2","观察二"]),pick(["观察3","观察三"])]
          .filter(function(x){return !!x;});
        data = {
          company: pick(["公司名","公司名称","公司"]) || "",
          contact: pick(["联系人","对接人"]) || "",
          inquiry: pick(["询盘","询盘内容"]) || "",
          initial: obs
        };
        /* 只要拿到公司名就放行，其余由前端用本地模板补齐 */
        if (!data.company || data.company.length < 3) throw new Error("公司名提取失败");
        if (data.company.length > 60) data.company = data.company.slice(0,60);
      } catch (e) { throw new Error("生成结果无法解析: " + String(out.content).slice(0, 150)); }
      quotaState.chat++;
      sendJSON(res, 200, { ok:true, data:data });
    } catch (e) {
      sendJSON(res, 502, { error:"upstream", message:String(e.message||e) });
    }
    return;
  }


  /* 额度查询：转发知乎 /api/v1/quota，便于确认哪条通道还能用 */
  if (pathname === "/api/quota") {
    if (!SECRET) { sendJSON(res, 503, { error: "no_key" }); return; }
    try {
      const u = "https://developer.zhihu.com/api/v1/quota";
      const r = await fetch(u, { headers: authHeaders() });
      const j = await r.json();
      sendJSON(res, 200, { ok: true, data: (j && j.Data) || [] });
    } catch (e) {
      sendJSON(res, 502, { error: "upstream", message: String(e.message || e) });
    }
    return;
  }

  /* 健康检查：前端用这个决定走真 AI 还是本地降级 */
  if (pathname === "/api/health") {
    sendJSON(res, 200, { ok: true, hasKey: !!SECRET, quota: quotaState });
    return;
  }

  /* 直答 */
  if (pathname === "/api/ai" && req.method === "POST") {
    if (!SECRET) { sendJSON(res, 503, { error: "no_key", message: "未配置知乎凭证，使用本地建议" }); return; }
    try {
      const body = JSON.parse(await readBody(req));
      const messages = body.messages;
      if (!Array.isArray(messages) || !messages.length) { sendJSON(res, 400, { error: "bad_request" }); return; }
      const key = "chat:" + JSON.stringify(messages).slice(0, 500);
      let task = INFLIGHT.get(key);
      if (!task) {
        task = zhihuChat(messages, body.model).finally(function () { INFLIGHT.delete(key); });
        INFLIGHT.set(key, task);
      }
      const out = await task;
      quotaState.chat++;
      sendJSON(res, 200, { ok: true, content: out.content, model: out.model });
    } catch (e) {
      sendJSON(res, 502, { error: "upstream", message: String(e.message || e) });
    }
    return;
  }

  /* 搜索（知乎 / 全网） */
  if (pathname === "/api/search" && req.method === "GET") {
    if (!SECRET) { sendJSON(res, 503, { error: "no_key" }); return; }
    const q = parsed.query.q;
    if (!q) { sendJSON(res, 400, { error: "missing q" }); return; }
    const kind = parsed.query.kind === "global" ? "global" : "zhihu";
    const key = "search:" + kind + ":" + q;
    const hit = cacheGet(key);
    if (hit) { sendJSON(res, 200, { ok: true, cached: true, data: hit.v }); return; }
    try {
      const data = await zhihuSearch(kind, q, parsed.query.count || 5);
      cacheSet(key, data, TTL_SEARCH);
      quotaState.search++;
      sendJSON(res, 200, { ok: true, cached: false, data: data });
    } catch (e) {
      if (hit) { sendJSON(res, 200, { ok: true, cached: true, stale: true, data: hit.v }); return; }
      sendJSON(res, 502, { error: "upstream", message: String(e.message || e) });
    }
    return;
  }

  serveStatic(req, res, pathname);
});

server.listen(PORT, "0.0.0.0", function () {
  console.log("");
  console.log("  贸弈 · 本地服务已启动");
  console.log("  http://localhost:" + PORT);
  console.log("  知乎凭证：" + (SECRET ? "已配置 ✓" : "未配置（将使用本地降级文案）"));
  console.log("");
});
