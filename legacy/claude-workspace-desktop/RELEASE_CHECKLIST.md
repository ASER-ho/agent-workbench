# Release Checklist - Claude Workspace Desktop

## Release 前置状态

- **Source/build commit:** `327ab08ad83e348b20066348b08252903d5d8ea1`
- **Version:** `0.1.0-alpha.1`
- **Existing tags:** three historical milestone tags, unchanged; no new tag created.
- **Remote:** empty; no push or Release performed.
- **Working tree:** clean before rebuild and reverified after the evidence commit.

## 打包前安全检查

- [ ] `settings.json` 不在项目目录内。
- [ ] `.env` 不存在于项目目录。
- [ ] `*.jsonl`、`logs/`、`sessions/`、`telemetry/` 不存在，或已被 `.gitignore` 排除。
- [ ] Anthropic-related runtime environment variables 不包含真实值。
- [ ] `git status --short` 输出为空。
- [ ] 没有未提交的敏感文件。

## 环境诊断检查

- [ ] 打开 Settings -> 环境诊断。
- [ ] 点击“运行诊断”。
- [ ] 期望结果：`25 OK / 0 WARN / 0 ERROR / 0 INFO`，或记录实际差异。
- [ ] 当前进程 Anthropic-related runtime variables 全部不存在。
- [ ] HKCU Environment 中 Anthropic-related runtime variables 全部不存在。
- [ ] HKLM Environment 中 Anthropic-related runtime variables 全部不存在。
- [ ] settings env 为空。
- [ ] 复制诊断摘要后确认无敏感值。

## 构建前检查

- [ ] Node.js v22.14.0 或兼容版本。
- [ ] npm 10.9.2 或兼容版本。
- [ ] Claude CLI 2.1.183+。
- [ ] 可用脚本：`dev` / `build` / `preview` / `pack` / `dist`。

## 图标检查

- [ ] `resources/icon.ico` 是否存在。
- [ ] 如果缺失，release 前建议补充图标文件。
- [ ] 图标缺失不影响打包，但产品会使用默认 Electron 图标。

## 已验证的打包命令

```bash
# 1. 构建编译输出
npm run build

# 2. 测试打包到目录，不生成安装程序
npm run pack

# 3. 生成 Windows NSIS 安装包
npm run dist
```

## Release 产物检查

- [ ] `dist/` 中不包含 `settings.json`。
- [ ] `dist/` 中不包含 `.env`。
- [ ] `dist/` 中不包含 `*.jsonl`。
- [ ] `dist/` 中不包含 `logs/` / `sessions/` / `telemetry/`。
- [ ] 产物中无 API Key / token 明文。
- [ ] 安装包名称符合预期。
- [ ] 安装后图标显示正确。
- [ ] 安装后应用启动正常。
- [ ] 终端面板可用。
- [ ] 环境诊断可用。

## 禁止事项

- 不上传未审计的产物到任何公共渠道。
- 不把 `settings.json`、`.env`、`logs` 等敏感数据打进包。
- 不提交真实 API Key / token 到 Git。
- 不 push 到 remote，除非单独执行 GitHub 发布预检并获得授权。

## 当前结论

- **Current HEAD evidence:** fresh clone full chain PASS at `327ab08ad83e348b20066348b08252903d5d8ea1`.
- **Automated tests:** Node 29/29; Electron E2E 16/16; browser smoke 3 passed / 4 explicitly skipped.
- **Pack/dist:** PASS; canonical installer hash is recorded in `docs/alpha/ARTIFACT_CHECKSUMS.md`.
- **Install lifecycle:** isolated install/launch/Session/stop-timeout/uninstall and preservation checks PASS.
- **Release boundary:** unsigned local fixture-only Alpha; remote empty; no push, new tag or Release.
