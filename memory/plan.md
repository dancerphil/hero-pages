# 五子棋与反五子棋合并计划

目标：反五子棋不再是独立页面，而是 `/gomoku` 页面内的一个模式。两种模式共用同一个棋盘组件和同一套对局流程，只在规则、AI、文案上不同。

难度：中低。不涉及新算法，主要工作是把两个页面的状态流程合并，并删除旧页面。

## 现状对比

| 项目 | 五子棋 `PageGomoku` | 反五子棋 `PageAntiGomoku` |
| --- | --- | --- |
| 胜负判定 | `winningLineAt`：自己连五获胜 | `losingLine`：自己连五判负 |
| 获胜方 | 连五的一方 | 连五的一方的对手 |
| AI | `gomokuMove` + ONNX 模型（可选） | `antiGomokuMove`，纯启发式，无模型 |
| AI 耗时 | 2000 ms MCTS | 500 ms MCTS |
| 高亮 | `winningLine`（获胜五连） | 用 `losingLine` 作为 `winningLine` 传入 `BoardLine` |
| 模型下拉框 | 有 | 无 |
| 文案 | 你赢了 / AI 赢了 / 平局 | 你赢了（AI 连成五子）/ AI 输了（你连成五子） |

两者都已经是人执黑先手，棋盘渲染都用 `components/Board/BoardLine.tsx`（已支持 `winningLine`）。

## 方案：同一页面切换模式（已选定）

### 1. 模式配置

在 `PageGomoku/index.tsx` 内定义一份模式配置，两种模式各一份：

- `standard`：
  - 判定：`winningLineAt`，落子方连五则落子方获胜。
  - AI：`gomokuMove`，`evaluate` 来自当前选中的模型，`cPuct` 来自模型。
  - 文案：你赢了 / AI 赢了 / 平局 / 轮到你（黑）/ AI 思考中…
- `anti`：
  - 判定：`losingLine`，落子方连五则落子方判负，获胜方为对手。
  - AI：`antiGomokuMove({ board, player: 'white' })`，同步函数。
  - 文案：你赢了（AI 连成五子）/ AI 输了（你连成五子）/ 平局 / 轮到你（黑）/ AI 思考中…

配置只包含“这一步是否结束对局、结束时的获胜方”和“AI 怎么走”。其它流程（落子、胜负状态、平局、重开、高亮、`nextPaint`）共用一份代码。

### 2. 共用流程

`place(pos)` 的流程保持现有结构：

1. 人类落子，更新棋盘和 `lastMove`。
2. 调用模式配置判断是否结束对局。结束则设置 `winner` 与 `winningLine` 并返回。
3. 若棋盘已满（平局）则返回。
4. 设置 `thinking`，`await nextPaint()`，再计算 AI 落子。
5. AI 落子后再做一次同样的结束判定。

`nextPaint` 必须保留在共用流程里。反向模式的 AI 同样同步阻塞约 500 ms，不加这一步会出现上一轮修过的“落子不显示”问题。

`winner` 统一存获胜方。反向模式在判负时，`winner` 设为对手。

### 3. UI

- 在状态文案上方加 `SegmentedControl`，选项为“标准 / 反向”。切换模式时清空棋盘（相当于重新开始）。
- 模型下拉框只在 `standard` 模式渲染。
- 底部说明文字：`standard` 显示“15×15 交点落子 · 五子连珠 · {modelId}”，`anti` 显示“15×15 交点落子 · 先连五者负”。

### 4. 删除与路由

- 删除 `packages/app/src/pages/PageAntiGomoku/`。
- `packages/app/src/entry/routes.tsx`：删除 `PageAntiGomoku` 的 import 与 `{ path: 'anti-gomoku' ... }`。
- `packages/app/src/entry/AppLazyPages.ts`：删除 `PageAntiGomoku` 的 lazy 导出。
- `packages/app/src/modules/Menu/sitemapIcons.ts`：删除 `'anti-gomoku'` 条目。侧边栏由路由生成，删除路由后菜单项自然消失。
- `packages/games-core` 下的反五子棋逻辑（`ai/anti-gomoku.ts`、`ai/anti-gomoku-evaluate.ts`、`anti-gomoku.ts` 类型）保留不动。
- 与现有 `packages/games-core/src/anti-gomoku.ts` 里的 `AntiGomokuPlayer` 类型重复，可选地统一为 `GomokuPlayer`。这一步不影响功能，可以不做。

### 5. 待确认的小问题

- 旧地址 `/anti-gomoku` 删除后直接 404。是否需要加一条重定向到 `/gomoku`？默认不加。
- `memory/handoff.md` 仍然指向本文件作为“第一轮规划”。本文件已被覆盖，那段引用会失效，需要决定是否同步修改 handoff.md。

## 实施顺序

1. 在 `PageGomoku/index.tsx` 中加入模式配置、模式切换和共用流程，保持标准模式行为不变。
2. 接入反向模式的判定和 AI，只在 `anti` 模式下隐藏模型下拉框。
3. 删除 `PageAntiGomoku` 与 routes、AppLazyPages、sitemapIcons 中的引用。
4. 运行 `tsc --noEmit`、`eslint`，确认 `packages/games-core` 测试仍然通过。

## 验证

自动：

- `packages/app` 的 `tsc --noEmit` 与 `eslint` 通过。
- `packages/games-core` 的 `vitest run` 全部通过（已有 66 个测试）。

手动（浏览器，`pnpm dev`）：

- 标准模式：模型下拉框可见，AI 能正常落子，人连五获胜、AI 连五获胜、平局三种结局文案正确，高亮正确。
- 反向模式：模型下拉框隐藏；人连五判负（AI 获胜）、AI 连五判负（人获胜）文案正确，高亮为判负的五连。
- 切换模式时棋盘清空，之前的结束状态被重置。
- 两种模式下人落子后棋子立即显示，不等 AI 完成（`nextPaint` 生效）。
- 侧边栏不再出现“反五子棋”，访问 `/anti-gomoku` 的结果符合待确认的决定。
