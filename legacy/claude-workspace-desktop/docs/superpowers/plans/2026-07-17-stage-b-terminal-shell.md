# Stage B — AI Terminal Workspace Shell Implementation Plan

## Objective

建立与真实 Claude 入口隔离的单 Session 控制回路：fixture workspace + deterministic stub Agent + 明确确认 + start/input/stream/stop/crash/timeout/cleanup。不得读取真实 SecretStore，不得发起付费请求。

## Design constraints

- 新增 `session` IPC namespace；legacy `terminal.start` 在 renderer/preload 不可用，在 main 固定拒绝。
- 一次只允许一个活动 Session。
- `prepareLaunch` 生成短期、一次性、参数指纹绑定的 confirmation plan；`start` 只接受 plan id。
- 主进程只接收 safe workspace label；拒绝绝对路径、遍历前缀和未选择状态。
- Stub 使用无 shell 的直接子进程；Electron close 必须清理。
- UI 只有一个主要启动动作；确认对话框显示 workspace、Agent、Provider、model、executable basename、风险与 Stop 能力。

## Task 1 — RED unit tests

- [x] readiness、stub 元数据与安全路径验证。
- [x] confirmation id 参数绑定、一次性与错误 id 拒绝。
- [x] start/input/stream/stop 完整闭环与单 Session 限制。
- [x] crash 后恢复新 Session。
- [x] timeout 与子进程退出。

## Task 2 — Main session control loop

- [x] shared contracts、IPC channels、Adapter 与 StubAgentAdapter。
- [x] Session 状态机、confirmation binding、timeout 与 child identity。
- [x] IPC push events、before-quit cleanup 与 bounded stop。
- [x] preload 最小 session API；移除 legacy launch bridge。

## Task 3 — UI shell

- [x] TerminalPanel 使用 session API。
- [x] 固定 stub Agent/local provider/deterministic model 与 safe workspace label。
- [x] accessible confirmation dialog、input、streamed output、Stop 与恢复。
- [x] 双语、高对比、可见 focus、native disabled 与单主操作层级。
- [x] Capsule 保存后重新加载 main 清洗过的 workspace label。

## Task 4 — Automated observation

- [x] node unit/static 13/13。
- [x] Electron E2E 12/12，覆盖生命周期、duplicate、crash、timeout、starting/running close cleanup。
- [x] legacy bridge、路径/密钥、进程泄漏与 Stage A regression 扫描。
- [x] production build 与 browser smoke；4 个 browser-only skip 明确保留。

## Task 5 — Seal

- [x] Impeccable 等价可用性检查，保留 PRODUCT.md 授权限制。
- [x] 独立 reviewer 无 Critical/Important。
- [x] grill-me 对抗验收。
- [x] 本地原子 commit 与 post-commit build/tests/process/privacy。
- [x] 输出 `STAGE_B_SEALED` 并进入 Stage C。
