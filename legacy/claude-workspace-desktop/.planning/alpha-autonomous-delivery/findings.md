# Agent Workbench Alpha 发现与决策

## 授权与边界

- 用户已明确授权项目内读取、实现、测试、打包、临时 fixture、clean clone、本地安装验证和原子 commit。
- 禁止 remote 变更、push、tag、GitHub Release、外部上传、真实 SecretStore 读取、静默真实 Agent 启动、系统 env/registry/profile 修改。
- Obsidian 只读取了明确相关的 `Agent Workbench 项目总览.md`，未扫描无关私人内容。

## 实时仓库发现

- 仓库根目录：本地 Agent Workbench 实现仓库（公开报告不得写完整用户路径）。
- 2026-07-17 基线：`HEAD=856e4be`，分支 `master`。
- 10 个 Stage A 候选修改文件，`1046 insertions / 667 deletions`。
- staged 为空、untracked 为空、remote 为空。
- tags：`v0.1.0-p1g-stable`、`v0.1.0-p2b-secure-config`、`v0.1.0-p3-runtime-provider`。
- 当前测试入口只有 browser-only Playwright smoke；真实 Electron E2E 尚未观测到。
- `package.json` 提供 `build`、`smoke`、`pack`、`dist`；没有 unit/integration script。
- 历史文档称 pack 被 Python/MSVC 工具链阻塞，但该结论必须在 Stage D 重新验证。

## 项目背景发现

- 当前定位：本地优先、GUI-first、带 Project Capsule 的 AI Terminal Workspace；Agent Workbench 仍是过渡性公开方向，不等于已完成全仓库改名。
- 旧人工 GUI 结论不能满足本轮自动化证据门槛。
- Stage A 目标：双语、固定 API Key 掩码、basename-only、路径/secret 脱敏、诊断状态保持与防重复、Start/Retry/Launch 禁用。
- `LaunchConfirmation` 与 `ReadyCheckPanel` 的加载回调依赖 `t`；locale 改变会使回调变化并触发 effect 重跑，导致 diagnostics 重复执行。
- `DiagnosticsPanel.formatReport` 固定英文标题并直接写入原始 `item.title` / `item.fix`，copied summary 未满足双语与完整脱敏证据要求。
- `SettingsEditor.handleDiagRun` 的错误文本仍硬编码中文，英文模式存在普通中文残留风险。
- `LaunchConfirmation` 的 readiness 计数和 provider mode 含硬编码英文，中文模式需自动化验证或修复。

## Final RC review 发现（2026-07-19）

- Stage C controlled-action API 的固定输入/fixture-only 边界成立，但不能概括为整个 renderer 均不能提供任意文件目标或内容；旧通用 `fs` preload 仍接受路径/内容。
- BrowserWindow 仍为 `sandbox:false`，renderer 无 CSP，外链打开无 scheme allowlist；本地打包 renderer 可继续 human/external signoff，但公开分发前必须 hardening。
- file action 的最终 parent realpath 检查到 `writeFile(..., flag: 'wx')` 之间存在 reparse-point/junction 交换 TOCTOU。
- Session stop 两次等待超时后会清空 child handle；正常 fixture 路径测试通过，但 kill-failure 后回收为 `UNOBSERVED`。
- 后续 D12 修复已保留 stop-timeout child handle/PID/exit listener，readiness 在 child 存在时保持关闭，重试或迟到 exit 可回收；回归测试与独立复核均 PASS。更窄的 app quit + OS 持续拒绝终止路径仍为 `UNOBSERVED`。
- Node typecheck 仍被既有 rootDir 配置阻断；Web typecheck 新增 TypeScript 6 baseUrl 弃用门禁，临时忽略后仍是原四个 baseline renderer 错误。
- 独立门禁结论：Critical 0；本地 fixture-only Alpha 可在明确限制后进入 human/external signoff，不等于公开发行就绪。

## 技术决策

| 决策 | 理由 |
|---|---|
| 先审查现有 diff，再写测试 | 保护用户已有改动并确认没有越界逻辑 |
| Electron E2E 必须走真实 main/preload/renderer | browser-only smoke 不覆盖 IPC 与生命周期 |
| 新功能和 bugfix 严格 RED→GREEN→REFACTOR | 确保测试确实捕获缺口 |
| Stage A 独立审查使用全新 reviewer subagent，只读最终 diff | 隔离实现上下文，满足附件审查门禁 |
| 在任何修复前先写能复现 locale 重跑/复制摘要问题的失败测试 | 满足 TDD RED 门禁并防止回归 |

## 已知问题

### Stage D 发现（2026-07-18）

- 旧 `@homebridge/node-pty-prebuilt-multiarch@0.13.1` 在 Windows 缺少可用 `conpty.node`；真实 `pty.spawn()` 失败，不能以依赖安装成功替代运行时证据。
- Microsoft 官方 `node-pty@1.2.0-beta.12` 包含 win32-x64 prebuild；fresh npm ci 后 Electron 42.4.1 真实 PTY 探针通过。
- Electron 42 npm 包需要在 postinstall 中触发 binary hydration；只检查 `node_modules/electron` 不足以证明 `electron.exe` 存在。
- `@xterm/xterm/lib/xterm.js.map` 曾进入 ASAR；增加 `!**/*.map` 与 ASAR 内容门禁后 fresh pack 验证无 source map。
- 安装器未签名，且包含 node-pty 多平台 prebuild/源码，属于公开分发前的已知限制。
- 在线 `npm audit` 会外发依赖元数据，未获授权；不重复尝试或绕过策略。
- 真实安装/卸载会写当前用户应用目录、HKCU 和快捷方式，必须停在明确授权门。

| 问题 | 当前处理 |
|---|---|
| Python 缺失导致 Planning with Files 恢复脚本失败 | 使用实时 Git 和本地状态文件替代，不安装系统依赖 |
| 项目文档存在旧状态与旧定位 | 不在 Stage A 自动扩大文档清理范围；状态报告区分旧记录与新证据 |
| LF/CRLF 警告 | 编辑时保持最小 diff，避免无关换行重写 |
| PowerShell 不接受 Bash `\` 续行符 | 后续多文件命令使用参数数组或 PowerShell 反引号；不重复失败命令 |
| 当前执行环境 PATH 中无 `node`/`npm` | 查找 Codex 捆绑或本机已有运行时；不得因此安装系统级工具或伪造 build 结果 |
| 捆绑 `pnpm run` 会先做依赖状态检查并尝试 install | 为保持离线和避免无授权依赖变更，直接调用本地 CLI 入口 |
| Vite 能启动但 PowerShell HTTP 就绪探测失败 | 下一次使用 TCP connect 探测；不能把“Vite ready”日志当 smoke PASS |
| Codex 捆绑 Python 可运行 session-catchup | 已重跑且没有待同步输出；无需安装系统 Python |
| browser smoke attempt 2 的空 body 源于编排从仓库根启动通用 Vite | renderer 的真实入口在 `src/renderer/index.html`；05/07 对空页的 PASS 无效，需用正确 root 重跑 |
| 正确 browser smoke 为 3 passed / 4 skipped / 0 failed | skipped 的四项正是 Electron preload/UI 结构缺口；需真实 Electron harness，不得折算为 PASS |
