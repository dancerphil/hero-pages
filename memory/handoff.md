# /agents 迁移交接

本文档记录第二轮（按原库重新复制）的状态。第一轮的规划见 `memory/plan.md`，本文件以它为准覆盖实现细节。

## 背景与原则

- 来源：`~/seniverse/pmos-kanban-zelda/packages/chat`（前端）与 `packages/chat-server`（stream、工具、讨论存储）。
- 目标：`packages/app/src/agents`，界面（侧边栏、页面、组件）尽量与 chat 完全一致。
- 原则：优先用脚本从原库复制，只改 import 路径与必要的 stream/存储逻辑；不手写业务。
- 上一轮手写版本已备份到 `/private/var/folders/l7/9743j1qd4tld0bnrz52wb8b00000gn/T/opencode/mig/old/`，不再使用。

## 已确认的决策

- 范围：仅 stock 核心。不迁移 power 变体、Wish、Admin、VerifyEmail、ResetPassword、TokenLogin。
- 登录：沿用 hero-pages 登录（`@/regions/user` + `@/components/Modal/ModalAuth`），由 `agents/regions/auth.ts` 适配 chat 原有的 API 名。
- 讨论存储：浏览器 IndexedDB（库 `agents`，两个 store：`discussions` 元数据、`messages` 追加式），保留 30 天，列表读取时清理。
- Stream：浏览器内执行。`discussion/transport.ts` 实现 `ChatTransport`，内部复用 chat-server 的 `discussionJob / execute / createAgent / subscribeDiscussion` 逻辑。`useChat` 保留，`DiscussionDetail` 只替换 transport 来源。
- 模型：仅 OpenRouter。前端 `getModel` 经 `/api/ai/openrouter/v1` 请求，服务端 `server/ai.ts` 透传并注入 key。
- 工具：保留 5 个（`marketDailyOfMonth`、`fundamentalDailyOfMonth`、`moneyflowOfMonth`、`topListRecent`、`webSearchRecentNews`）。前端 tool 调用 `/api/tool/*`，由 `server/agentTool.ts` 执行。
- 场景：存服务端 D1 `scene` 表，接口 `/api/scenes`（`server/agentScene.ts`）。股票列表 `/api/tool/stocks`，数据由 `scripts/sync-stocks.ts` 导入。

## 已完成

- 复制脚本与映射清单在 `/private/var/folders/l7/9743j1qd4tld0bnrz52wb8b00000gn/T/opencode/mig/`（`copy.mjs`、`flatten.mjs`、`list.txt`）。
- 复制约 94 个 chat/shared/chat-server 文件，仅改 `@zelda/shared/src/` → `@/agents/shared/`、`@/` → `@/agents/`、`react-router-dom` → `react-router`、`createInterface` 指回 hero-pages。
- 手工改动（均为小范围）：
  - `constants/flag.ts` 固定为 stock。
  - `ai/models.ts` 改为 OpenRouter，只列 `openrouter/` 开头的模型。
  - `api/tool.ts`（新）、`tools/search.ts`（新）、`ai/createTools.ts` 缩减为 5 个工具。
  - `api/discussion.ts` 改为本地实现，函数名与原来一致。
  - `discussion/db.ts`（新，IndexedDB）、`discussion/transport.ts`（新）。
  - `discussionJob.ts`、`utils.ts` 去掉 Sentry，改为 `console`。
  - `index.tsx`（新，替代 `pages/App.tsx`）：`LayoutChat` + 路由 + `ModalsProvider` + `ModalAuth`。
  - `DiscussionDetail` 仅替换 transport。
  - 站内路径加 `/agents` 前缀（`navigate`、`to`、`startsWith`）。
  - `SceneGeneral` 去掉 cron 区块（计划已决定去掉）。
  - `ToolCall` 去掉 order 确认分支（只属于 power 工具）。
  - `ButtonSettings` 去掉愿望单、用户管理两个菜单项（页面不迁移）。
- 目录拍平：仓库 lint 规则 `hero-u/source-path-depth` 要求 `src/` 下最多 `src/<dir>/<file>` 这一层。`scripts flatten.mjs` 把 `components/LayoutChat/NavX.tsx` 形式重命名为 `components/LayoutChatNavX.tsx`，并同步改写 import。
- 依赖新增：`@ai-sdk/react@^4.0.40`、`@mantine/modals@9.7.4`、`react-window@^2.3.0`、`pinyin-pro@^3.28.2`。
- 验证：`tsc --noEmit`、`tsconfig.worker.json`、`eslint packages/app/src/agents packages/app/src/server`、`pnpm --filter @hero-pages/app build` 全部通过。
- dev 冒烟：`/agents` 渲染出侧边栏与开始页，控制台只有 `/api/auth/me` 401（本地无登录态，预期）。

## 未完成 / 需要决定

1. 未做端到端验证。没有 OpenRouter key、tushare token、登录态，无法跑通一次完整讨论。需要在带 key 的环境里测：开始讨论、多 agent 流式输出、追问、切页后重新订阅、标题总结。
2. 愿望单与用户管理菜单项被移除，是否需要恢复（需要先迁移对应页面）。
3. 视觉差异：截图里输入框 placeholder 与智能体徽章有重叠。原因大概率是版本不同：chat 用 `@mantine/core 9.4.2`、React 19.2；hero-pages 用 `9.7.4`、React 19.3。需要和原库逐像素对比确认。
4. 组件命名：AGENTS.md 要求组件用类型前缀（如 `ButtonAdd`）。复制来的组件大多未改名（`Message.tsx`、`Discussion.tsx` 等），只是因为目录拍平加了前缀。是否要统一改名，待定。
5. 刷新页面会丢失正在运行的讨论（job 只在内存中）。原库由服务端持有 job，刷新不会丢。这是迁移到前端的固有行为变化，需要告知用户。
6. 服务端 `agentTool.ts` / `agentScene.ts` 是上一轮手写的，未按原库重新复制。它们的接口路径已与前端对齐，但行为未逐行对照 chat-server（例如 tushare 参数、缓存策略）。
7. `constants/flag.ts` 与 `ai/models.ts`、`ButtonSettings` 中仍保留 `APP_VARIANT === 'power'` 的死分支，未删除，目的是减少对复制代码的改动。
8. 原库的 `discussion/types.ts` 中 `DiscussionRow`、`DiscussionMessageRow` 等未使用的类型仍保留。

## 下次接手的步骤

1. 在 `packages/app` 运行 `pnpm dev`，登录一个账号并确保 D1 有场景数据（`migrations/0013_agents.sql`，`pnpm sync:stocks` 导入股票）。
2. 配置 `.dev.vars`：`OPENROUTER_API_KEY`、`TUSHARE_TOKEN`。
3. 端到端跑一次讨论，检查 IndexedDB 中的记录与 30 天清理逻辑。
4. 与原库（`pnpm --filter @zelda/chat dev:stock`，端口 3003）并排截图对比，记录差异。
5. 决定上面第 2、3、4 项。
