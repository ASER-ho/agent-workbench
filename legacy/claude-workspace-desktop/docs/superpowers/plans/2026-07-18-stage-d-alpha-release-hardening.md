# Stage D — Alpha Release Hardening Plan

## Objective

在不修改 remote、不 push、不创建 tag/Release、不读取真实凭证、不运行真实 Agent 的边界内，建立 Windows 本地 Alpha 的可复现构建、测试、打包、隐私扫描与安装生命周期证据。

## Task 1 — Toolchain and packaging

- [x] 将版本设为 `0.1.0-alpha.1`，不创建 Git tag。
- [x] 切换到官方 `node-pty@1.2.0-beta.12` 精确版本。
- [x] 使用 postinstall 验证 Electron binary、平台预构建和真实 PTY。
- [x] 禁用 builder native rebuild，避免无 MSVC 主机强制源码编译。
- [x] 生成确定性 ICO，并禁止 source map 与控制目录进入 ASAR。

## Task 2 — Fresh reproducibility

- [x] 从构建提交创建无 hardlink 本地 fresh clone。
- [x] 从空 `node_modules` 执行 `npm ci`。
- [x] 执行 build、Node、Electron E2E、browser smoke、pack、packed launch、dist。
- [x] 扫描 ASAR、安装器和 blockmap 的隐私与凭证模式。
- [x] 记录产物大小、SHA-256、构建时间、架构与签名状态。

## Task 3 — Release evidence

- [x] 生成 release notes、known limitations、security/privacy、local alpha、checksum 报告。
- [x] 未授权前对 installation/uninstall 使用真实 `UNOBSERVED` 状态。
- [x] 独立 reviewer、grill-me、Loji 阶段末审查。
- [x] 本地原子提交与 post-commit verification；evidence commit `6be30e5`，状态提交 `a12293e`。

## Task 4 — Explicit authorization boundary

- [x] 经明确授权运行哈希已校验的 NSIS 安装器。
- [x] 验证已安装应用首次启动和隔离 fixture。
- [x] 执行卸载并验证目录、HKCU、快捷方式与进程清理。
- [x] 满足本地 fixture-only 门禁后输出 `LOCAL_ALPHA_RC_READY_FOR_DUAL_REVIEW`；公开分发限制与 human/external signoff 继续保留。
