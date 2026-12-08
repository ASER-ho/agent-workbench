# Agent Workbench 被动观察 + 后台自动验证 —— /goal 可执行实施计划

> 版本：v1 ｜ 日期：2026-08-12
> 目标仓库：`<repo-root>`（GitHub: `ASER-ho/agent-workbench`）
> 功能：AW 启动后，通过 Claude Code hooks + JSONL 转录轮询，**被动观察**本机正在运行的 AI coding agent（Claude Code 优先、Codex 兜底），在会话结束等时机**自动触发验证**并产出回执。

---

## 0. 使用说明（执行者必读）

**关于 `/goal`**：本环境未找到 `/goal` 命令（`<local>/.claude/skills\` 和 `commands/` 都没有）。本计划书按"可直接粘贴执行"的标准写成：内容自包含、文件级精确、每阶段有验证命令。若 `/goal` 在你的 Claude Code 版本可用，把全文粘进去即可；若不可用，在任意 agent 会话里粘贴本文件路径并说"按此计划执行"效果相同。

**执行纪律（必须遵守）：**
1. **按阶段顺序执行**，每个阶段跑完该阶段验证命令、确认全绿后再进下一阶段。
2. **安全红线**（任何阶段不得违反）：
   - 自动验证**只能跑 recipe 注册表里的固定命令**，绝不执行转录/hook 里出现的任意命令。
   - hook 安装到 `~/.claude/settings.json` **必须显式用户授权 + 先备份 + 可一键卸载**。
   - 本地事件服务**只绑定 loopback (127.0.0.1)**，hook payload 带 token，禁止从公网可达。
   - 观察数据（hook payload / 转录）**必须过脱敏**（复用 `sanitizeForShare`），不得把 agent 输出当证据。
   - 现有 301 项测试不得破坏（`npm run test:*` 全过）。
3. 每阶段产出的代码**必须配测试**（本计划有明确测试清单）。

---

## 1. Context 与目标

AW 的验证栈世界级但入口是 stub。本功能让 AW **观察用户真实运行的 agent**，让验证有真实主题。参考 `clawd-on-desk`（github.com/rullerzhou-afk/clawd-on-desk）已证明观察层可行；AW 不做桌面宠物，做"观察 → 验证 → 回执"。

**目标（Definition of Done 见第 10 节）：**
- AW 启动后能显示当前/最近的真实 agent 会话状态（来自 Claude Code / Codex）。
- 用户显式启用"观察 + 自动验证"后，会话结束自动跑受信任 recipe 验证，产出回执。
- 全程不改 agent 行为、不代答权限、不执行 agent 输出。

---

## 2. 已核实的外部事实（2026-08 GitHub 研究，含未验证项标注）

### 2.1 Claude Code hooks（可信度：核心事件已验证，扩展事件标注）
- 配置：`hooks` 键在任意 settings 文件（`~/.claude/settings.json` 用户级是观察器要写的）。
- 三层结构：**event → matcher 组 → hook handler**：
  ```json
  { "hooks": { "PreToolUse": [ { "matcher": "Bash|Edit", "hooks": [ { "type": "http", "url": "http://127.0.0.1:PORT/state", "timeout": 5 } ] } ] } }
  ```
- **核心事件**（已验证）：`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`Notification`、`Stop`、`SubagentStop`、`PreCompact`、`SessionEnd`、`PermissionRequest`。
- **扩展事件**（mirror 报告 + clawd 佐证，**实施前需对 live docs 核实**）：`Setup`、`PostToolUseFailure`、`StopFailure`、`SubagentStart`、`PostCompact`、`Elicitation`、`ElicitationResult`、`WorktreeCreate`、`WorktreeRemove`、`DirectoryAdded`(≥2.1.219)。
- **stdin 公共字段**：`session_id`、`transcript_path`、`cwd`、`permission_mode`、`hook_event_name`。
- **hook 类型**：`command` / `http` / `mcp_tool` / `prompt` / `agent`。**推荐 `http`**：零 Node 依赖、无 asar 路径重写问题、免每次 spawn 进程。
- **转录**：`~/.claude/projects/<encoded-cwd>/<uuid>.jsonl`（Windows `%USERPROFILE%\.claude\projects\...`）。`<encoded-cwd>` = 绝对路径非字母数字替换为 `-`。行结构：envelope（`uuid`/`parentUuid`/`timestamp`/`sessionId`/`cwd`/`version`/`gitBranch`）+ `type` 判别符（`summary`/`user`/`assistant`/`system`/`attachment`/`file-history-snapshot`）。工具结果在顶层 `toolUseResult`（`stdout`/`stderr`/`interrupted`/`filePath`/`structuredPatch`）。
- **未验证**：`--hooks` CLI 标志**不存在**（用 settings.json）；`PermissionResponse` **不是** hook 事件（是 headless 权限决策数据结构）。

### 2.2 Codex CLI
- 配置 `~/.codex/config.toml`；hooks 需 `[features] hooks = true`。
- **hooks 在 Windows 上默认关闭**（openai/codex#15490）——**Windows 下 Codex 观察必须用 JSONL 轮询**。
- 会话 JSONL：`~/.codex/sessions/YYYY/MM/DD/rollout-<ts>-<uuid>.jsonl`，每行 `{"timestamp","type","payload"}`；`type` 含 `session_meta`（首行：`id`/`cwd`/`originator`/`cli_version`）、`response_item`（`function_call`/`custom_tool_call`）、`event_msg`（`task_started`/`user_message`/`exec_command_end`/`patch_apply_end`/`task_complete`/`context_compacted`/`turn_aborted`）。解析器必须宽容（未知 type 跳过）。

### 2.3 clawd-on-desk 参考机制
- **safe-merge** 写 `~/.claude/settings.json`，保留用户已有 hooks；marker 去重（如 `clawd-hook.js`）；配置被外部改动后 watcher 重新注入。
- hook 脚本零依赖、冷启动 <100ms；fire-and-forget POST 到 `127.0.0.1:23333/state`。
- `SessionStart` hook 兼做 auto-start（server 不在线就拉起 app）。
- Codex 用 hook + **JSONL 增量轮询**双通道（轮询间隔 ~1.5s）。

### 2.4 ACP（结论：不用于本功能）
ACP（github.com/agentclientprotocol，JetBrains+Zed 维护，v2 Draft 2026-07）**只适用于"客户端自己 spawn agent"**，是 editor 式控制协议，**无法被动观察已运行的进程**。本功能用 hooks + 转录轮询，不用 ACP。

### 2.5 其他被动观察机制
转录轮询是主流（agentprobe/agentwatch/agents-observe 均为 fs.watch + 增量 tail + 空闲计时器）。`claude --output-format stream-json --input-format stream-json` 是"驱动"接口，非被动观察。

---

## 3. 架构总览

```
┌─────────────────────────────────────────────────────────────┐
│  Agent 进程（Claude Code / Codex）                            │
│   ├─ HTTP hooks ──► AW 本地事件服务 (127.0.0.1:随机端口)        │
│   └─ 写 JSONL 转录 ──► chokidar 监听 + 增量 tail                │
└─────────────────────────────────────────────────────────────┘
                            │
              ┌─────────────▼─────────────┐
              │ observation 服务（main 进程） │
              │  agent-events 归一化        │
              │  auto-verifier 触发         │
              └─────────────┬─────────────┘
              ┌─────────────▼─────────────┐
              │ ControlledVerificationManager │  ← 复用现有，不改
              │ （recipe 注册表限定的自动验证）  │
              └─────────────┬─────────────┘
                    ┌───────▼───────┐
                    │ receipt 产出 + UI │
                    └───────────────┘
```

**双通道设计**（研究推荐）：
- **主通道：Claude Code HTTP hooks** —— 实时、零依赖。
- **兜底通道：JSONL 转录 tail 轮询** —— `~/.claude/projects/**/*.jsonl` + `~/.codex/sessions/**/rollout-*.jsonl`，无需安装任何东西，覆盖 hook 未启用/Windows Codex 场景。

---

## 4. 新文件清单（每个含接口、关键逻辑、安全点）

### 4.1 `src/shared/observation-types.ts` —— 共享类型
```ts
export type AgentKind = 'claude-code' | 'codex'

export interface ObservedAgentEvent {
  agentKind: AgentKind
  event: string            // 归一化事件名，见第 6 节
  sessionId: string
  cwd: string
  transcriptPath: string | null
  toolName?: string
  toolInputDigest?: string // 只存摘要/哈希，不存原始工具输入
  sourcePid?: number
  timestamp: number
  raw: unknown             // 原始事件（仅测试/调试用，UI 不展示）
}

export interface ObservedSession {
  agentKind: AgentKind
  sessionId: string
  cwd: string
  displayPath: string      // basename 或脱敏标签，绝不全路径
  status: 'idle' | 'thinking' | 'working' | 'attention' | 'sleeping' | 'error' | 'ended'
  startedAt: number
  lastEventAt: number
  eventCount: number
}

export interface ObservationStatus {
  enabled: boolean
  hooksInstalled: boolean
  hookConfigPath: string | null   // ~/.claude/settings.json，仅显示 basename
  activeSessions: ObservedSession[]
  lastError: string | null
}

export interface AutoVerifySettings {
  autoVerifyEnabled: boolean
  workspaceOnly: boolean          // 只验证当前选中工作区
  recipeIds: string[]             // 允许自动跑的 recipe 白名单
}

export interface VerificationTriggerRequest {
  sessionId: string
  cwd: string
  contract: unknown               // 复用 VerificationContract
}
```

### 4.2 `src/main/services/observation/event-server.ts` —— 本地事件服务
```ts
export interface ObservationEventServer {
  start(): Promise<{ port: number; token: string }>
  stop(): Promise<void>
  onEvent(handler: (event: ObservedAgentEvent) => void): () => void
}
```
- Node `http` 模块，`server.listen(0, '127.0.0.1')` 取随机端口（**绝不绑定 0.0.0.0**）。
- 端点 `POST /state`：
  - 请求头带 `Authorization: Bearer <token>`（token 由 AW 生成，写进 hook payload）。
  - body 上限 4KB（超限拒绝）。
  - 解析后交给 `agent-events.normalizeHookEvent()`。
  - **响应固定 `{"ok":true}`，绝不在响应里带任何 agent 数据。**
- 端点 `GET /health`（供 SessionStart hook 判断 AW 是否在运行）。
- 内存 token：`randomBytes(16).toString('hex')`，不落盘。
- 测试要点：loopback 绑定、token 校验、size limit、并发。

### 4.3 `src/main/services/observation/transcript-watcher.ts` —— 转录轮询
```ts
export interface TranscriptWatcher {
  start(dirs: { claudeProjects: string; codexSessions: string }): Promise<void>
  stop(): Promise<void>
  onEvent(handler: (event: ObservedAgentEvent) => void): () => void
}
```
- 复用现有 `chokidar` 依赖（package.json 已有 `chokidar@^5`）。
- 监听 `~/.claude/projects/**/*.jsonl` 与 `~/.codex/sessions/**/rollout-*.jsonl`。
- **增量 tail**：每个文件记录已读 offset（字节），`chokidar` 的 `change` 事件触发从 offset 续读；新文件从尾部 `max(0, size-256KB)` 起读（参考 clawd `TRANSCRIPT_TAIL_BYTES`）。
- 解析：Claude Code 行结构见 2.1；Codex 见 2.2（宽容，未知 type 跳过）。统一交给 `agent-events.normalizeTranscriptLine()`。
- 空闲计时器：会话 60s 无事件标记 idle（参考 clawd sleep 60s）。
- 路径来源：`homedir()` 拼 `.claude/projects` / `.codex/sessions`；**优先读 hook payload 里的 `transcript_path`**（更准）。

### 4.4 `src/main/services/observation/agent-events.ts` —— 归一化
- `normalizeHookEvent(payload, tokenOk): ObservedAgentEvent | null`：把 hook stdin JSON（2.1 公共字段）映射到归一化事件。
- `normalizeTranscriptLine(line, agentKind): ObservedAgentEvent | null`：解析 JSONL 行。
- **事件名映射**（第 6 节）：hook 事件名 → 内部 `session:start / user:prompt / tool:start / tool:end / assistant:stop / session:end / subagent:start / subagent:end / compact / error / notification`。
- **脱敏**：`toolInput` 只存 SHA-256 摘要（`createHash('sha256').update(JSON.stringify(toolInput)).digest('hex').slice(0,16)`），不存原文；`cwd` 只进 `displayPath`（basename）。
- 事件若缺 `session_id`/`cwd` → 丢弃并记 debug 日志。

### 4.5 `src/main/services/observation/hook-installer.ts` —— Claude Code hook 安装器
```ts
export interface HookInstaller {
  install(): Promise<{ ok: boolean; backupPath: string | null; reason?: string }>
  uninstall(): Promise<{ ok: boolean; restored: boolean }>
  isInstalled(): boolean
}
```
- **safe-merge** 进 `~/.claude/settings.json`：
  1. 读原文件（不存在则 `{}`）；**先备份**到 `~/.claude/agent-workbench-hooks.backup.json`（含时间戳）。
  2. 在 `hooks` 下为每个事件追加 clawd 式条目，**保留用户已有 hooks**。
  3. **marker 去重**：条目 command/url 里含 `agent-workbench` 标记则跳过（防重复安装）。
  4. 写回（保留原 JSON 其余字段）。
- 事件集（先做已验证的核心事件 + clawd 佐证的）：
  `SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`Stop`、`Notification`、`SubagentStart`、`SubagentStop`、`PreCompact`、`PostCompact`、`SessionEnd`、`Elicitation`、`PostToolUseFailure`、`StopFailure`。
  - 工具事件（PreToolUse/PostToolUse/PostToolUseFailure）带 `matcher`：`"Bash|Edit|Write|Read|Glob|Grep"`。
- hook 类型选 **`http`**（推荐，零依赖）：
  ```json
  { "type": "http", "url": "http://127.0.0.1:<PORT>/state", "timeout": 5 }
  ```
  token 通过 `url` query 参数传入（`?token=<token>`），服务端校验。
- **uninstall**：从 settings.json 移除 marker 匹配的条目，恢复备份。
- **必须显式授权**：安装/卸载都通过 IPC，UI 先展示"将要写入 `~/.claude/settings.json` 的完整 JSON 预览 + 备份路径"，用户点确认才写。
- 测试要点：safe-merge 保留用户 hook、marker 去重、备份恢复、畸形 settings.json 不崩。

### 4.6 `src/main/services/observation/recipe-registry.ts` —— 受信任 recipe 注册表
```ts
export interface RegisteredRecipe {
  id: string
  label: string
  testPath: string        // 相对工作区的固定路径，如 'test/verify.spec.mjs'
  timeoutMs: number
}
export const REGISTERED_RECIPES: RegisteredRecipe[]
```
- **白名单硬编码**，默认只含 1 个示例 recipe（如 `project-default-check` → `test/verify.spec.mjs`）。
- **安全不变量**：recipe 的 `testPath` 必须满足 `resolveSafeTestTarget`（复用 `verification-safe-path.ts`），且只走 `ControlledVerificationManager` 的受控执行（环境白名单 `buildAllowlistedEnv`、超时、fail-closed 快照）。
- 注册表是"自动验证只允许跑这些"的唯一来源。**新增 recipe 需要人工代码级确认，不是运行时配置。**

### 4.7 `src/main/services/observation/auto-verifier.ts` —— 自动验证触发
```ts
export interface AutoVerifier {
  enable(settings: AutoVerifySettings): void
  disable(): void
  handleEvent(event: ObservedAgentEvent): Promise<void>  // 内部调 onSessionEnd
  getLastReceipt(): CompletedVerificationRecord | null
}
```
- 触发条件（全满足才跑）：
  1. `autoVerifyEnabled === true`；
  2. 事件是 `session:end` 或 `assistant:stop` 且 `cwd` === 当前选中工作区（`getSelectedWorkspaceBinding().cwd`）；
  3. 该工作区存在激活的 VerificationContract（复用 `VerificationWorkbench` 的契约来源，或从上次提交的契约读取）；
  4. `recipeIds` 非空。
- 执行：构造 `VerificationContract` → 调 `ControlledVerificationManager.createPreview({testPath: recipe.testPath, contract})` → `confirmAndExecute(confirmationId)`（受控、一次性、快照 fail-closed）。
- 结果：写回执（复用 `verification-export-service`），并通过新 IPC 推送 `observation:verification-completed` 给 renderer。
- **绝不**从转录/hook 内容里提取命令执行。**绝不**自动批准任何权限。

### 4.8 `src/main/ipc/observation.ts` —— IPC 处理器
```ts
export function registerObservationHandlers(deps: {...}): void
```
- `observation:status` → `ObservationStatus`
- `observation:enable` / `observation:disable` → 启停观察服务（含 hook 安装询问流）
- `observation:install-hooks`（返回 settings.json 预览 JSON + 备份路径）/ `observation:confirm-install-hooks` / `observation:uninstall-hooks`
- `observation:set-auto-verify`（写 AutoVerifySettings 到 `app.getPath('userData')/observation.json`）
- push：`observation:event`、`observation:session-updated`、`observation:verification-completed`
- **全部用 `trustedIpcMain`**（现有信任包装，不允许裸 `ipcMain`）。

### 4.9 `src/renderer/components/editors/ObservationPanel.tsx` —— UI
- 显示：`ObservationStatus`（启用开关、hooks 安装状态、活跃会话列表：agent 图标 + basename 工作区 + 状态 + 事件数）。
- 开关动作：`observation:enable` 时先弹 hook 安装预览对话框（展示要写入的 JSON + 备份路径，确认才装）。
- 自动验证设置区：开关 + recipe 白名单勾选 + "上次回执"入口（复用 `ResultWorkbench` 渲染 `CompletedVerificationRecord`）。
- **显示安全**：只显示 basename/脱敏标签，绝不显示 `cwd` 全路径、toolInput、转录内容。
- 挂载：`AppShell.tsx` 加一个 Rail 视图项（如 `observation`），或并入现有 `environment` 视图下方（**最小侵入：并入 environment，不加新 Rail 项**）。

### 4.10 `src/renderer/contexts/ObservationContext.tsx` —— 会话状态订阅
- 订阅 `observation:session-updated` / `observation:event`，维护 `ObservationStatus`，供 ObservationPanel 用。
- 遵循现有 8 个 context 的模式（Theme/Locale 等）。

---

## 5. 修改文件清单

| 文件 | 改动 |
|---|---|
| `src/shared/ipc-types.ts` | 新增 `IPC_CHANNELS.OBSERVATION_*` 常量 + 引用 `observation-types.ts` |
| `src/main/ipc/index.ts` | `registerObservationHandlers()` + 创建/持有 observation 服务实例（单例），`app.whenReady` 后启动 event-server 与 transcript-watcher |
| `src/preload/index.ts` | 暴露 `window.api.observation`（status/enable/disable/install-hooks/confirm/uninstall/set-auto-verify + onEvent/onSessionUpdated/onVerificationCompleted） |
| `src/renderer/App.tsx` | 挂 `ObservationProvider`（放最外层 context 组内） |
| `src/renderer/components/layout/AppShell.tsx` | environment 视图下方渲染 `ObservationPanel`（或独立 view） |
| `src/renderer/components/views/WorkspaceDesk.tsx` | （可选）在状态栏加"观察中"小指示点，非必需 |
| `src/renderer/locales/zh.json` / `en.json` | `observation.*` 文案键（开关、会话状态、hook 安装确认、自动验证） |
| `package.json` | **无需新运行时依赖**（http/chokidar/crypto 已有）；加 `test:observation` 脚本 |

**不改**：`ControlledVerificationManager`、`verification-safe-path`、`sameWorkspace`、`buildAllowlistedEnv`、现有 301 项测试逻辑。全部复用。

---

## 6. 事件模型（归一化映射）

| Claude Code hook 事件 | 内部事件 | 触发动作 |
|---|---|---|
| SessionStart | `session:start` | 建会话，标记 idle |
| UserPromptSubmit | `user:prompt` | 标记 thinking |
| PreToolUse | `tool:start` | 标记 working |
| PostToolUse / PostToolUseFailure | `tool:end` | 标记 working（失败→error） |
| Stop / StopFailure | `assistant:stop` | 标记 attention |
| SubagentStart / SubagentStop | `subagent:start` / `subagent:end` | 计数 |
| PreCompact / PostCompact | `compact` | 标记 working |
| Notification | `notification` | 标记 attention |
| SessionEnd | `session:end` | **触发自动验证候选** |

Codex 转录 → 内部事件映射（JSONL 兜底）：`session_meta`→`session:start`、`event_msg:task_started`→`user:prompt`、`response_item:function_call`→`tool:start`、`event_msg:exec_command_end`/`patch_apply_end`→`tool:end`、`event_msg:task_complete`→`assistant:stop`（作自动验证候选）、`event_msg:context_compacted`→`compact`。

---

## 7. 安全门禁清单（实现时逐条打勾）

- [ ] 事件服务只绑 `127.0.0.1`，随机端口。
- [ ] hook payload 带 token，服务端校验，缺失/错误拒绝。
- [ ] POST /state body ≤ 4KB，超限拒绝。
- [ ] hook 安装前展示**完整 JSON 预览 + 备份路径**，用户确认才写。
- [ ] hook 安装 safe-merge：保留用户 hooks、marker 去重、备份可恢复。
- [ ] 自动验证只跑 `REGISTERED_RECIPES` 白名单，且经 `resolveSafeTestTarget` + `buildAllowlistedEnv`。
- [ ] 转录/hook 内容不进 UI、不进回执（toolInput 只存摘要哈希）。
- [ ] 回执区分"observed（观察到）"与"verified（AW 跑过）"——回执里 `functionalVerificationPerformed` 必须为 true 才代表真验证（现有字段）。
- [ ] 观察服务异常不影响 agent（hook 是 fire-and-forget / HTTP 短超时；AW 挂了 agent 照常跑）。
- [ ] 现有 301 项测试全过。

---

## 8. 分阶段实施（每阶段独立可验证）

### Phase 1 —— 只读转录观察（无侵入，先落地）
1. 写 `observation-types.ts`、`agent-events.ts`（transcript 解析部分）、`transcript-watcher.ts`。
2. `index.ts` 启动 transcript-watcher（只监听，不装 hook）。
3. `ipc/observation.ts` 加 `observation:status` + push `observation:session-updated`。
4. preload + `ObservationContext` + `ObservationPanel`（只读列表）。
5. **验证**：`npm run build`；`npm run test:observation`（新测试）；手动 `npm run dev`，打开 Claude Code 干活，观察面板出现会话/状态变化。现有 301 测试仍全过。

### Phase 2 —— hooks + 事件服务（实时）
6. 写 `event-server.ts`、`hook-installer.ts`。
7. `index.ts` 启动 event-server；`observation:install-hooks` 流程接 UI 确认对话框。
8. hooks 事件走 `normalizeHookEvent` → 与转录双通道合并（同一 sessionId 去重，hook 优先）。
9. **验证**：新测试（event-server loopback/token/size；hook-installer safe-merge/dedup/backup）；手动安装 hooks → 打开 Claude Code → 面板实时跳状态（thinking/working/attention）。现有 301 全过。

### Phase 3 —— 自动验证（recipe 白名单）
10. 写 `recipe-registry.ts`、`auto-verifier.ts`。
11. 接 `observation:set-auto-verify` + 验证完成 push；UI 加自动验证开关 + 回执入口。
12. 关键路径：`session:end` → 工作区匹配 → 契约存在 → recipe 白名单 → `ControlledVerificationManager` 受控执行 → 回执。
13. **验证**：新测试（auto-verifier 门禁矩阵：未启用/工作区不符/无契约/白名单外/白名单内）；端到端手动：让 Claude Code 在某个工作区干活结束 → 自动出回执。现有 301 全过。

---

## 9. 测试计划（新增 `tests/unit/` 4 个文件）

| 文件 | 覆盖 |
|---|---|
| `tests/unit/observation-events.test.mts` | hook payload 归一化、transcript 行解析（Claude + Codex）、缺字段丢弃、toolInput 脱敏为摘要 |
| `tests/unit/transcript-watcher.test.mts` | 增量 tail offset、新文件从尾部读、空闲计时、畸形 JSON 行不崩 |
| `tests/unit/hook-installer.test.mts` | safe-merge 保留用户 hook、marker 去重、备份/恢复、畸形 settings.json、uninstall |
| `tests/unit/auto-verifier.test.mts` | 门禁矩阵（见 Phase 3）、recipe 白名单外拒绝、工作区不符拒绝、回执 produced |

`package.json` 加：
```json
"test:observation": "node --experimental-strip-types --no-warnings --test tests/unit/observation-events.test.mts tests/unit/transcript-watcher.test.mts tests/unit/hook-installer.test.mts tests/unit/auto-verifier.test.mts"
```
最终 `npm run test:observation && npm run test:*`（现有 301 + 新增）全过。

---

## 10. 完成定义（Definition of Done）

- [ ] Phase 1/2/3 各自验证命令全绿（build + 新增测试 + 现有 301）。
- [ ] 手动端到端：用户机器上已有一个 Claude Code 会话在跑 → AW 启动后能在面板看到它（Phase 2 起实时）。
- [ ] 启用自动验证后，会话结束在工作区生成一条受控验证回执；回执不含全路径/密钥/工具输入原文。
- [ ] hook 安装/卸载全程可见、可逆、保留用户已有 hooks。
- [ ] 未启用观察时，AW 与 agent 完全互不影响（hook 未装）。
- [ ] 安全门禁清单 10 项全部打勾。

---

## 附：执行顺序速查

```
Phase 1 (transcript 只读) → 验证 → Phase 2 (hooks 实时) → 验证 → Phase 3 (自动验证) → 验证
每个 Phase：先 types → 再 service → 再 ipc/preload → 再 UI → 再测试 → 再手动
```
