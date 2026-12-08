# Agent Workbench 0.1.0-alpha.1 Release Notes (Draft)

> **INVALIDATED — P0 PRIVACY BLOCKER (2026-07-25):** Retained for historical audit only. Do not use this draft for publication until history and brand decisions are complete. See `P0_PRIVACY_REMEDIATION_REPORT.md`.

## Scope

本地优先的 Windows Alpha 候选，覆盖 Project Entry、受控 Session、fixture-only Controlled Action 以及可复现的本地打包链路。

## Included

- 双语项目入口、固定掩码与路径/凭证脱敏。
- 结构化 readiness、短时单次 launch confirmation 和可清理的 Session 生命周期。
- 固定 command/file proposal、审批绑定、受控执行、receipt、diff、Markdown handoff 与 Safe Share。
- 官方 `node-pty@1.2.0-beta.12` win32-x64 预构建验证与真实 PTY 探针。
- 确定性 Windows ICO、禁止 source map 进入 ASAR、打包应用内容门禁与隔离启动验证。

## Local verification snapshot

- Build: main 22 / preload 2 / renderer 56 modules。
- Node tests: 29/29。
- Electron E2E: 16/16。
- Browser smoke: 3 passed / 4 explicitly skipped / 0 failed。
- Fresh clone: `npm ci -> build -> Node -> Electron -> browser smoke -> pack -> packed launch -> dist` 全链退出码 0。
- Source/build commit: `327ab08ad83e348b20066348b08252903d5d8ea1`。
- Installer SHA-256: `A3A90F104469DB46D0D33BF586526B46F735FAEC871BBFE9885014061594E3CE`。

## Not yet release-ready

- 安装器未签名。
- 本机当前用户隔离安装、首次启动与卸载已验证；未覆盖数字签名、多用户、管理员、企业策略或自动更新。
- 本文是草稿；没有 push、tag 或 Release 行为。
