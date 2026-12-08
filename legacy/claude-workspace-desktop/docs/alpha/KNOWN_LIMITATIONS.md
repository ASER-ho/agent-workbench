# Alpha Known Limitations

## Release boundary

- 当前版本是本地 Alpha 候选，不是公开发行版；未 push、未创建新 tag、未创建 GitHub Release。
- Windows 安装器未进行 Authenticode 签名，系统可能显示未知发布者警告。
- `package.json` 尚未填写 `author`，`electron-builder` 会输出元数据警告。
- `node-pty` 固定为官方 `1.2.0-beta.12` 预发布版本；升级时必须重新执行全链验证。
- 安装器包含 `node-pty` 的多平台预构建和源码，产物体积尚未优化。

- Bit-for-bit NSIS artifact identity is not claimed: the same commit rebuilt successfully but produced different installer/blockmap hashes and sizes.

## Product boundary

- Agent、provider 与 controlled action 仍为 fixture-only；不读取真实 SecretStore，不执行付费或联网任务，不写真实用户项目。
- browser smoke 只验证 renderer；4 个 Electron-only 用例明确跳过并由 Electron E2E 覆盖。
- Stage C file action 在最终 parent `realpath` 检查与 `writeFile(..., flag: 'wx')` 之间仍存在同权限 reparse-point/junction 交换窗口；当前仅允许固定 fixture 目标，不宣称抵抗该竞态。
- Session stop-timeout 现在保留 child handle/PID、阻止新 Session，并支持迟到 exit 或重试回收；clean-clone 与 installed-app regression 均 PASS。若 app quit 时 OS 持续拒绝终止 child，强制回收仍为 `UNOBSERVED`。
- Session stop 不主动取消已开始的固定 fixture action；应用关闭路径会等待 action 自身完成或取消门禁。
- Node/Web 全量 typecheck 的既有基线错误未在本阶段修复，也未宣称通过。

## Legacy renderer trust boundary

- Stage C controlled-action fixed-input 保证不覆盖旧通用 editor `fs` preload；后者仍接受 renderer 提供的任意路径/内容，并暴露 read/write/create/delete/rename。
- BrowserWindow 仍为 `sandbox:false`，renderer 无 CSP，外链打开缺少 scheme allowlist。当前本地 Alpha 信任打包内 renderer；公开分发或加载任何不受信任内容前必须完成 Electron/IPC hardening。

## Verification boundary

- `npm audit` 因依赖元数据外发未执行；本阶段使用锁文件、官方来源、安装后依赖树、预构建校验和真实运行时探针。
- install/launch/uninstall PASS 仅覆盖本机当前用户与隔离 F-drive 目标，不覆盖数字签名、多用户、管理员、企业策略或自动更新。
- 图标由确定性脚本生成并通过 ICO 头与打包检查；本轮未取得可靠的工具内视觉预览证据。
