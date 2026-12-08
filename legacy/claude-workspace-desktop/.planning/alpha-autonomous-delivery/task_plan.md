# Agent Workbench Alpha 自治交付计划

## 目标

在不修改 remote、不 push、不创建 tag/Release、不外传项目内容的边界内，以可复验证据推进到 `LOCAL_ALPHA_RC_READY_FOR_DUAL_REVIEW`。遇到必须修改宿主系统、安装管理员级工具链或处理真实用户数据时停止并请求授权。

## 当前阶段

Stage D — Alpha Release Hardening（AI review and stop-timeout ownership repair complete; human/external signoff pending）

## 阶段状态

- [x] Stage A — Project Entry Closure；commit `f52c6b5`
- [x] Stage B — AI Terminal Workspace Shell；commit `3364e31`
- [x] Stage C — Controlled Action + Evidence；commit `84797bd`
- [x] Stage D — toolchain、fresh clone、pack/dist、artifact sweep、checksums、install/launch/uninstall 与 stop-timeout ownership 修复已完成；evidence commit `6be30e5` 的 post-commit verification PASS

## 当前证据

| 控制项 | 状态 | 证据 |
| --- | --- | --- |
| Stage A/B regression | PASS | 全量 Node 与 Electron 回归保持通过 |
| Action proposal / preview | PASS | command/file 固定模板，proposal hash + session/workspace/TTL 绑定 |
| Approve / reject / cancel | PASS | 单次消费；拒绝、取消、过期与替换均留下真实回执 |
| Controlled execution | PASS | fixture-only；direct spawn `shell:false`；固定相对文件目标 |
| Evidence / receipt / handoff | PASS | result、diff、receipt、Markdown handoff、Safe Share |
| Lifecycle cleanup | PASS（observed paths） | normal close、stop-timeout handle/PID retention、relaunch block、retry/late-exit recovery、进程残留与测试产物清理通过；app quit 时 OS 持续拒绝终止为 UNOBSERVED |
| Production build | PASS | main 22 / preload 2 / renderer 56 modules |
| Node tests | PASS | 29 passed / 0 failed |
| Electron E2E | PASS | 16 passed / 0 failed |
| Browser smoke | PASS | 3 passed / 4 explicitly skipped / 0 failed；不能替代 Electron E2E |
| Stage C independent review | PASS | 无 Critical / Important；批准 Stage C 封板 |
| Final AI RC review | WITH LIMITATIONS | Critical 0；stop-timeout ownership patch review 0/0/0；legacy renderer、app-quit unkillable child、final reparse swap 明确排除在完整安全闭环声明外 |
| pack / dist / fresh clone | PASS | source/build commit `327ab08`；fresh full chain exit 0；new installer mapped and lifecycle-verified |
| installer / uninstall | PASS | 明确授权后隔离安装、首次启动和卸载清理均通过 |

## 关键边界

- 不启动真实 Agent，不读取真实 SecretStore，不发起网络或付费 API 请求。
- Stage C controlled-action renderer API 不得提供 executable、arguments、文件目标或文件内容；该约束不适用于旧通用 `fs` IPC，后者作为明确 signoff / 分发限制。
- 测试只写临时 fixture；不接触真实项目数据、私人记忆或私有 skills。
- 不静默安装系统级 Python、MSVC、Windows SDK，不修改 PATH、注册表或系统配置。
- 不创建 tag，不 push，不创建 GitHub Release，不修改 remote。

## Stage D 已完成闭环

1. 冻结 Alpha 范围并生成 release/security/limitations 草稿。
2. 只读检查 Node、npm、Electron、builder、native module、icon、锁文件与架构配置。
3. 运行项目级 postinstall、build、tests、smoke、Electron E2E、pack、dist。
4. 在新的本地 clone 中重做 npm ci、build、tests、pack、dist 与未打包启动验证。
5. 做源码、包体、日志、报告和安装器内容隐私扫描，生成 SHA-256。
6. 安装/首次启动/卸载若会写当前用户应用目录或注册信息，先到边界再申请明确授权。

## 停止条件

- 成功：`LOCAL_ALPHA_RC_READY_FOR_DUAL_REVIEW`
- 阻塞：`HOST_TOOLCHAIN_BLOCKER` / `CREDENTIAL_REQUIRED` / `IRREVERSIBLE_DATA_RISK` / `UNCONTROLLABLE_CORE_BLOCKER`
