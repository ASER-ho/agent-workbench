# Alpha Security and Privacy Report

> **INVALIDATED — P0 PRIVACY BLOCKER (2026-07-25):** Retained for historical audit only. The prior CLEAN claim is not current release evidence. See `P0_PRIVACY_REMEDIATION_REPORT.md`.

## Controls verified

- Stage C controlled-action renderer API 不能提供任意 executable、arguments、文件目标或文件内容。
- Controlled command 使用固定模板、`shell:false`、最小环境与有界输出；file action 仅允许 fixture workspace 内固定相对目标。
- approval 绑定 proposal fingerprint、session、workspace 和 TTL，并且只能消费一次。
- UI、handoff、Safe Share、ASAR、安装器和已安装应用检查用户名、绝对路径和常见凭证格式。
- ASAR 只包含 `out`、生产依赖和 `package.json`；`.map`、`.ai`、`.planning`、测试结果与私有控制目录被打包门禁拒绝。

## Excluded legacy renderer trust boundary

- 上述 fixed-input 保证只适用于 Stage C controlled-action API，不适用于旧通用 editor `fs` preload。旧接口仍接受 renderer 提供的路径与内容，并可执行 read/write/create/delete/rename。
- 当前 BrowserWindow 仍使用 `sandbox:false`；renderer 未配置 CSP；`setWindowOpenHandler` 未限制外链 scheme。这些是已观察的公开分发阻断项，不计为当前 fixture-only controlled-action 的 PASS。
- 启用非 fixture 写能力或公开分发前，必须把文件 IPC 收敛到授权 workspace root、验证 symlink/reparse point、加固 sandbox/CSP/navigation/external scheme，并重新执行安全审查。

## Artifact and installed-app sweep

- Canonical ASAR extraction privacy scan: zero local private-path/username hits and zero common credential-pattern hits.
- Installer printable-string and blockmap privacy scans: PASS.
- Generic absolute-path candidates were upstream node-pty build paths, a sanitizer placeholder and an upstream toolchain string; none matched the local username or private workspace roots.
- Canonical/installed ASAR gate：295 entries，PASS；installed ASAR 哈希与 canonical ASAR 完全一致。
- Installed isolated launch：未显示 fixture 绝对路径或凭证样式文本，受控 launch 入口唯一。
- tracked-source 扫描只保留受控脱敏测试 fixture；Sidebar 注释中的真实机器示例已改为通用占位符。
- 安装器未签名：`NotSigned`。这不是安全通过项，公开分发前必须解决。

- Current HEAD installer/blockmap scans returned zero private-path, username and credential-pattern hits. Installed Session lifecycle and stop-timeout ownership regression also passed. Bit-for-bit NSIS identity across separate invocations is not claimed.

## Dependency decision

- 旧 `@homebridge/node-pty-prebuilt-multiarch@0.13.1` 缺少可用 Windows `conpty.node`，真实 `pty.spawn()` 失败。
- 已切换到 Microsoft 官方 `node-pty@1.2.0-beta.12` 精确版本；fresh `npm ci` 后验证 win32-x64 prebuild，并在 Electron 42.4.1 中真实启动 PTY。
- `build.npmRebuild=false`，避免无 MSVC 主机强制源码重建；postinstall 执行确定性预构建与运行时探针。

## Remaining unobserved control

- 未向公共 npm audit 服务上传依赖元数据，因此在线漏洞审计状态为 `UNOBSERVED`。
- 本机安装测试不覆盖数字签名、多用户、管理员、企业策略或自动更新场景。
