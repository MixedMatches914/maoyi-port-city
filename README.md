<div align="center">

<img src="./assets/screenshots/02-harbor.png" alt="贸弈·港口城市" width="100%">

<br><br>

# 贸弈 · 港口城市

**一款可探索港口城市中的外贸谈判游戏**

读一封英文询盘 · 走三轮谈判 · 在港口核查 · 拼出证据链 · 盖章成交

<br>

[![知乎黑客松 S3](https://img.shields.io/badge/知乎黑客松-S3%20·%20AI%20×%20出海-9c5b3c?style=flat-square)](https://www.zhihu.com/hackathon?activity_code=zhihu_hackathon_2026_p3)
[![AI Works](https://img.shields.io/badge/AI%20Works-已上线%20·%20真模型-2f6fed?style=flat-square)](https://ff1hzhgnz3hm.aiworks.site)
[![Single File](https://img.shields.io/badge/交付-单文件%20HTML5-f0c27a?style=flat-square)](#技术架构)
[![License](https://img.shields.io/badge/License-MIT-4f9e6b?style=flat-square)](./LICENSE)

<br>

[**🤖 真 AI 试玩（推荐）**](https://ff1hzhgnz3hm.aiworks.site)　·　[**🎮 静态 Demo**](https://mixedmatches914.github.io/maoyi-port-city/)　·　[**🎬 108 秒演示片**](https://mixedmatches914.github.io/maoyi-port-city/trailer/)　·　[**📊 评委快速入口 PPT**](./docs/评委快速入口.pptx)　·　[**📄 产品说明计划书**](./docs/产品说明计划书.md)

<br>

<sub>两个入口的区别：[真 AI 版](#两个入口该点哪个) 由 AI Works 承载后端，可真实调用知乎直答与知乎搜索；[静态 Demo](#两个入口该点哪个) 由 GitHub Pages 承载，玩法完整、AI 走本地降级。评审核心创新请优先使用真 AI 版。</sub>

<br>

**AI 预审动态演示**（真实操作录制：读信 → 点「让助手先看一眼」→ 助手给出可疑点与追问建议）

<img src="./assets/screenshots/ai-precheck-demo.gif" alt="AI 预审动态演示" width="88%">

<sub>助手「刘看山」只能看到邮件原文与已掌握的线索，因此会看错——玩家必须拿现场证据推翻它。</sub>

</div>

---

## 两个入口该点哪个

| | 🤖 [AI Works 真 AI 版](https://ff1hzhgnz3hm.aiworks.site)（推荐评审） | 🎮 [GitHub Pages 静态 Demo](https://mixedmatches914.github.io/maoyi-port-city/) |
|---|---|---|
| 玩法 | 完整，与静态版同一份 `index.html` | 完整 |
| AI 预审 / 谈判建议 | **真实调用知乎直答 `zhida-fast-1p5`** | 本地预置降级文案 |
| 联网背调 | **真实调用知乎搜索 / 全网搜索** | 本地预置线索 |
| 依赖 | 平台托管 Node 后端，无需配置 | 纯静态，双击也能玩 |
| 适合 | **评估 AI 场景价值（40% 权重）** | 快速看画面、离线或弱网环境 |

> 两个入口使用**同一份游戏代码**。差别只在后端是否存在：静态站没有服务端，因此按设计自动降级；这不是 AI 功能的缺失，而是本项目"接口不可用时游戏仍然可玩"的工程策略。

---

## 这是什么

父亲留下一间外贸公司，账上只剩一万元。每天邮箱里躺着一封新的英文询盘——有人真想买，有人只想骗走你的免费样品。

你得读信、谈价、跑码头打听，把零碎的线索拼成证据链，最后决定这一单接还是不接。

六天后，如果你还活着，公司进入自由经营：客户和事件会一直生成下去。

> 这不是一道选择题，是一封可能让你赚钱、也可能让你亏钱的英文邮件。

---

## 为什么它和别的不一样

大多数外贸教学是文档式的：列出注意事项，让读者自己消化。**贸弈把判断过程拆成四个必须动手的动作。**

| | 传统外贸教学 | 贸弈 · 港口城市 |
|---|---|---|
| **风险识别** | 读文章记住"警惕样品费骗局" | 在邮件里自己标出可疑句子，标错了不会被纠正 |
| **信息获取** | 被告知"要核实主体" | 走上街头，问货代、司机、银行、仓库——每个人说法不一样 |
| **决策成本** | 无需承担后果 | 判断错了要亏真金白银，公司账上的钱会变少 |
| **AI 的使用** | AI 给答案，照做 | AI 给建议，**但它会看错**，你得拿证据推翻它 |

### AI 会犯错，是玩法而不是缺陷

助手「刘看山」只能看到你**已经掌握**的信息，它不知道客户的真实身份。所以它会把热情的语气读成可靠，也会忽略藏在付款路径里的矛盾——**它有六成机会是错的**。

<div align="center">
<img src="./assets/screenshots/06-ai-precheck.png" alt="AI 预审" width="88%">
<br><sub>AI 返回的可疑点与追问建议：真实接口调用，但它看不到客户档案的真相</sub>
</div>

这个设计想说的是：**风控的关键不是听 AI 的，而是知道什么时候不该听它。**

作品结束时，会统计 AI 给了几次建议、其中几次被证据推翻。

---

## 玩法：一封询盘的生命周期

```
① 读信          ② 三轮谈判        ③ 现场核查         ④ 落纸
英文原文         耐心有限           走出办公室         证据板三格
中文对照         问多会冷淡         货代/司机/银行     主体 · 付款 · 样品
术语可查         问软拿不到料       机构 vs 传闻       盖章成交
```

**前六天**是精心设计的教学曲线：第 1 天顺单、第 3 天压轴大案、第 6 天收官复盘。
**第 7 天起**进入自由经营，客户由本地生成器按章节难度持续产出。

---

## 截图

<div align="center">

| 港口城镇 | 酒吧 · 打听线索 |
|:---:|:---:|
| <img src="./assets/screenshots/02-harbor.png" width="420"> | <img src="./assets/screenshots/03-bar.png" width="420"> |
| **邮件终端** | **三轮谈判** |
| <img src="./assets/screenshots/04-mail.png" width="420"> | <img src="./assets/screenshots/05-negotiate.png" width="420"> |
| **证据板 · 三格推理** | **盖章结算** |
| <img src="./assets/screenshots/07-evidence.png" width="420"> | <img src="./assets/screenshots/08-settle.png" width="420"> |
| **港口银行 · 查流水** | **公证行 · 查主体** |
| <img src="./assets/screenshots/09-bank.png" width="420"> | <img src="./assets/screenshots/10-notary.png" width="420"> |

</div>

---

## 技术架构

整个游戏是**一个 HTML 文件**（约 3 MB），像素字体与全部美术内嵌，双击即玩、零外部依赖。

| 层级 | 实现 |
|---|---|
| **渲染** | Canvas 2D，16px 网格逐帧重绘；屋顶/窗户/路面用预烘焙精灵与哈希纹理 |
| **世界** | 城镇地图 76×48 格，14 个可进入场景；物件按 y 排序分前后两遍绘制，实现角色与家具的正确遮挡 |
| **交互** | WASD/方向键移动 + E 交互；终端面板承载邮件、谈判、证据板、改造、关系网、成就 |
| **数据** | 客户生成器、线索链、章节进度、季节天气、升级树全部本地实现，离线可玩 |
| **AI** | 服务端经**知乎直答 API** 做询盘预审与谈判建议；只把邮件原文交给模型，不给客户真相 |
| **搜索** | 服务端经**知乎搜索 / 全网搜索 API** 做「联网背调」，返回真实社区内容作为线索 |

### 服务端设计

```
浏览器 (index.html)
    │  POST /api/ai       { messages }
    │  GET  /api/search   ?q=&kind=zhihu|global
    ▼
server.js ──► openapi.zhihu.com
              Authorization: Bearer <ZHIHU_ACCESS_SECRET>
              X-Request-Timestamp: <unix>
                 │
                 ├─ 知乎直答 (zhida-fast-1p5)
                 └─ 知乎搜索 / 全网搜索
```

**凭证安全**：`ZHIHU_ACCESS_SECRET` 只存在于服务端（本地开发时读 `.env`，AI Works 版由平台托管的服务端持有），前端 HTML 与公开仓库中没有任何密钥。

**调用纪律**：搜索结果缓存 30 分钟；额度耗尽或接口失败时降级到本地建议，保证游戏始终可玩（不会因为 API 挂了就玩不了）。

---

## 快速开始

### 方式一：在线体验真 AI（零配置，推荐）

打开 **[https://ff1hzhgnz3hm.aiworks.site](https://ff1hzhgnz3hm.aiworks.site)** 即可。这是已通过审核的 AI Works 可运行版本，后端已托管，无需安装任何东西，直接体验真实模型调用。

### 方式二：直接打开（无需 AI）

```
双击 index.html 即可
```

会走本地降级文案——所有玩法完整可玩，只是 AI 建议变成预置版本。

### 方式三：本地启用真实 AI

```bash
# 1. 准备凭证：https://developer.zhihu.com/profile 申请 Access Secret
# 2. 配置环境变量
echo "ZHIHU_ACCESS_SECRET=你的secret" > .env

# 3. 启动
node server.js

# 4. 浏览器打开 http://localhost:8787
```

`/api/health` 会返回 `{ ok: true, hasKey: true }` 用于确认凭证已生效。默认端口为 **8787**，也可通过 `PORT` 环境变量覆盖。

---

## 评委快速体验

**30 秒路径（建议用真 AI 版）**：

1. 打开 **[AI Works 真 AI 版](https://ff1hzhgnz3hm.aiworks.site)**（若要评估 AI 场景价值，务必用这个入口）
2. 点击「推门上班」进入港口城市
3. **WASD / 方向键**移动，靠近可交互对象按 **E**
4. 走到贸易公司电脑前读今日询盘 → 工作台点问题完成三轮谈判
5. 点「让助手先看一眼」体验 AI 预审（**这是核心创新的观察点**：它会指出可疑点，但刻意不下"是骗局"的结论）
6. 去银行 / 仓库核查 → 把线索拖进右侧三格 → 决策页盖章
7. 结算页查看复盘：**AI 给了几次建议、其中几次被你的证据推翻**

若只想快速看画面或处于弱网环境，可改用 [GitHub Pages 静态 Demo](https://mixedmatches914.github.io/maoyi-port-city/)；该入口的 AI 为本地降级文案，不影响玩法完整性。

**直达任意场景**（浏览器控制台）：

```js
window.__portcity.get()            // 查看游戏状态
window.__portcity.enter("notary")  // 公证行
window.__portcity.enter("bank")    // 银行
window.__portcity.terminal()       // 打开工作台
```

---

## 项目结构

```
.
├── index.html                    # 完整游戏（单文件，约 3 MB）
├── server.js                     # 可选静态服务器 + 知乎 API 代理
├── assets/
│   ├── screenshots/              # 游戏截图（10 张）
│   └── video/
│       └── maoyi-trailer-1080p.mp4   # 108 秒演示片原片（1920×1080 / 100.5 MB）
├── trailer/
│   └── index.html            # 宣传片页（在线播放 + 下载）
├── docs/
│   ├── 产品说明计划书.md          # 创作思路 / 技术方案 / 场景价值
│   └── 宣传片说明.md              # 宣传片分镜、配音与制作方式
├── LICENSE
└── README.md
```

---

## 与知乎社区的关系

赛道 **03「AI × 出海」** 的目标方向是询盘解析、客商沟通、贸易资料与单证辅助、市场情报——本作品正中靶心。

知乎沉淀了大量外贸从业者关于样品费骗局、L/C 风险、货代与买方同址的经验讨论，但这些内容分散，缺少可练习的场景。**贸弈把这些经验变成可交互的核查动作**，让知识从"读过"变成"用过"。

作品的气质也呼应社区：不盲从权威，用事实与逻辑做判断。AI 给出看似合理的建议，玩家需要拿证据去验证。这正是社区"质疑—求证"的精神。

---

## 108 秒演示片

[![108 秒演示片](./assets/screenshots/trailer-poster.jpg)](https://mixedmatches914.github.io/maoyi-port-city/trailer/)

**[▶ 在线观看](https://mixedmatches914.github.io/maoyi-port-city/trailer/)**　·　**[⬇ 下载原片 100.5 MB](./assets/video/maoyi-trailer-1080p.mp4)**　·　[分镜与制作说明](./docs/宣传片说明.md)

1920×1080 / 30 fps / 108 秒 / 中文配音 + 音效 + BGM。所有画面为真实实机截取，未重绘 UI。

| # | 时间 | 内容 |
|---|---|---|
| 1 | 0–10s | 英文询盘与可疑句标红，悬念开场 |
| 2 | 10–20s | 港口城市街景与办公室，镜头缓推 |
| 3 | 20–35s | 工作台读信、客户档案与三轮追问 |
| 4 | 35–50s | 证据板三格推理与核验单 |
| 5 | 50–60s | 城市地图 15 个地点，现场核查 |
| 6 | 60–70s | 「这一次，我选自己判断」——结算与多结局 |
| 7 | 70–75s | 片尾：作品名与试玩入口 |

---

## 赛事信息

| | |
|---|---|
| 赛事 | 知乎黑客松 S3 · 湾区共创季 |
| 赛道 | 03 AI × 出海 |
| 项目页 | [zhihu.com/hackathon/project/60157](https://www.zhihu.com/hackathon/project/60157?activity_code=zhihu_hackathon_2026_p3) |
| **真 AI 可运行版（推荐）** | **[https://ff1hzhgnz3hm.aiworks.site](https://ff1hzhgnz3hm.aiworks.site)** · AI Works 审核通过 |
| 静态 Demo | [mixedmatches914.github.io/maoyi-port-city](https://mixedmatches914.github.io/maoyi-port-city/) |
| AI Works 项目页 | [zhihu.com/project/detail/121020](https://www.zhihu.com/project/detail/121020) |
| 宣传片 | [宣传片页](https://mixedmatches914.github.io/maoyi-port-city/trailer/) |
| 宣传片片源 | [`assets/video/maoyi-trailer-1080p.mp4`](./assets/video/maoyi-trailer-1080p.mp4) |

**素材声明**：刘看山形象仅限比赛期间使用，赛后不得商用。

---

<div align="center">
<sub>

**《贸弈》** · 让每一次决策，都成为故事的一部分

</sub>
</div>
