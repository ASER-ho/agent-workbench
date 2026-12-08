# Stage C — Controlled Action + Evidence Implementation Plan

## Objective

建立 fixture-only 的最小受控动作闭环：proposal → safe preview → approval/reject/cancel → controlled execution → result/diff → receipt → Markdown handoff → Safe Share。生产环境未配置 fixture root 时不执行。

## Safety constraints

- 只支持固定 command/file proposal；renderer 不能提供 executable、arguments、绝对路径、文件目标或内容。
- command direct spawn，`shell:false`，最小环境；实际 executable/arguments 与 preview 同源。
- file target 只允许 workspace 内固定相对路径；拒绝绝对路径、`..`、forbidden roots、现有 symlink/junction 和覆盖写。
- approval 绑定 proposal id/hash、session id、workspace id 和 TTL；变更、过期、拒绝、取消、替换或消费后失效。
- receipt 不使用 `completed`；只有真实执行证据才能写 `executed`。
- diff、stdout/stderr、handoff、Safe Share 脱敏 secret、用户名与完整绝对路径。

## Task 1 — RED tests

- [x] command/file preview 与 required fields。
- [x] approval binding 拒绝 hash/session/workspace mutation、过期和旧 proposal。
- [x] reject/cancel 不执行并写 receipt，已决 proposal 不可重放。
- [x] file execution 拒绝 escape/forbidden/symlink，只写批准相对路径。
- [x] command execution无 shell、参数不可变、并发仅一次成功。
- [x] result/diff/receipt/handoff/share 证据和脱敏。

## Task 2 — Main control loop

- [x] shared contracts 与 action IPC namespace。
- [x] `ControlledActionManager`、固定模板、fingerprint、approval 与 receipt ledger。
- [x] fixture gate、path containment、symlink gate、direct spawn 与 bounded output。
- [x] Markdown handoff / Safe Share sanitizer。
- [x] preload 最小 action API，绑定当前 Session snapshot。

## Task 3 — UI

- [x] running Session 下的 Controlled Action 区域。
- [x] command/file Review 入口与 display-safe preview。
- [x] accessible modal：Approve、Reject、Cancel；批准与执行分离。
- [x] receipt、diff、handoff 与 Safe Share 展示。
- [x] 中英双语、可见 focus、native disabled、非颜色状态表达与错误恢复。

## Task 4 — Observation and seal

- [x] unit/static/build/Electron E2E 全绿，Stage A/B regression 保持通过。
- [x] process、fixture artifact、privacy 与 git diff 扫描通过。
- [x] UI 等价审查、独立 reviewer、grill-me、Loji 阶段末观察。
- [x] 关闭期间 command/file 生命周期与路径解析竞态回归。
- [x] 输出 `STAGE_C_SEALED` 并进入 Stage D。
- [x] 本地原子 commit `84797bd` 与 post-commit verification。
