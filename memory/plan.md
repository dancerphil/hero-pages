我需要你把 ~/github/trade 和 ~/seniverse/pmos-kanban-zelda/packages/chat 共同迁移到当前代码库的 app/src/agents 下作为一个新页面。核心的背景如下：

~/github/trade 是我一开始开发的重前端，轻后端的应用，后来我把它迁移到 ~/seniverse/pmos-kanban-zelda/packages/chat 改为重后端的应用，并且同时支持了一个电力交易 agent。

但是重后端的方案下，产生了很多体验上的问题，所以我决定回到前端管理对话。

一些倾向：

1. 大部分代码延续 ~/seniverse/pmos-kanban-zelda/packages/chat，因为这是后面改的内容。但去掉后端的 stream 改为后端 proxy，前端处理 stream。

2. 后端会有一个纯 openrouter 的转发，唯一的目的是隐藏 api-key，其他的都是纯转发，前端管理状态

3. tool 调用保留在后端，并且作为 api 提供，使用 node 放在 server 里

4. 不迁移电力交易 agent

5. scenes 保存在后端，现有的机制均保留
---

## 澄清结论（实现依据）

**运行与存储**
- 工具放在 `packages/app/src/server`，跑在 Cloudflare Worker 上，不用 Node 专有模块。
- Scenes 存 D1 新表（`scenes`），`owner` 归属用户，所有接口需要登录（`requireUser`）。
- 讨论记录存浏览器 IndexedDB，保留 30 天。
- 无 Postgres，无 cron，无由定时任务发起的讨论。

**股票数据**
- 股票列表：一次性脚本把 tushare `stock_basic` 导入 D1 表 `stock`，之后手动更新。
- tushare 请求通过 `fetch` 发到 `https://api.tushare.pro`，token 沿用环境变量 `TUSHARE_TOKEN`。
- 行情接口缓存：Cloudflare Cache API，替换 chat 的进程内 `cached`。
- 工具范围：日线、基本面指标、资金流向、龙虎榜，四个全部保留。

**新闻搜索**
- `webSearch`、`webSearchRecentNews` 在后端执行，用服务端 `OPENROUTER_API_KEY` 调用，基于 `@hero-u/ai` 的 `createWebSearchTool`。

**读网页**
- 去掉 `readUrl`，不引入 `officeparser`。

**模型与编排**
- 模型只走 OpenRouter，`server/ai.ts` 增加透传路由 `/api/ai/openrouter/*`，`requireUser` 鉴权。
- 多 agent 讨论由前端驱动，沿用 `UIMessage` 流格式。

**权限与路由**
- `/agents` 页面需要登录。
- 删除 `/trade` 路由和 `pages/PageTrade`，`/agents` 替代它。

**代码位置**
- 前端：`packages/app/src/agents/`（页面入口 `index.tsx`，其余按 chat 的目录结构组织）。
- 后端：`packages/app/src/server/` 下新增 `agentTool.ts`（工具路由）、`agentScene.ts`（scenes 路由），`ai.ts` 增加 openrouter 透传。
- 迁移：`migrations/` 新增 scenes、stock 表。

## 实现进度

已完成：
- 后端：`/api/tool/*`（股票数据 + 新闻搜索）、`/api/scenes`、`/api/ai/openrouter/*` 透传；迁移 `0013_agents.sql`；`scripts/sync-stocks.ts`。
- 前端：`src/agents/`（`/agents` 路由，懒加载）：
  - 运行时：`ai/models.ts`（OpenRouter 经代理）、`ai/tools.ts`（股票工具 + 新闻搜索，调用后端 API）、`ai/discussion.ts`（逐个 agent 流式发言、追问、标题总结）。
  - 存储：`db.ts`（IndexedDB，30 天过期）。
  - 页面：开始讨论（场景 + 参数）、讨论详情（自动跑首轮、追问）。

未完成：
- 场景编辑页（chat 的 SceneConfig，约 1000 行）尚未迁移，目前只能通过接口或数据库写入场景。
- `/trade` 路由与 `pages/PageTrade` 尚未删除，等场景编辑页完成后再删。
- 历史讨论列表仅在开始页展示，chat 的侧边栏导航未迁移。
- 未在浏览器中端到端验证（需要登录态、OpenRouter 与 tushare 的密钥）。

## 实现进度（第二轮）

- 场景编辑页已迁移：`src/agents/scene/`（`/agents/scene`），保留 chat 的读写模式、拖拽排序、Prompt 片段重命名联动、复刻、导入导出、删除。cron 与场景助手（AI 改场景）未迁移（前者按决定去掉，后者在 chat 中未被使用）。
- 场景改为全员可见，仅所有者可编辑和删除（与 chat 一致）。
- `/trade` 路由、`pages/PageTrade`、菜单图标已删除；首页“股票分析”链接改为 `/agents`。
- 工具仅保留 `fundamentalDailyOfMonth`、`marketDailyOfMonth`、`moneyflowOfMonth`、`topListRecent`、`webSearchRecentNews`。
