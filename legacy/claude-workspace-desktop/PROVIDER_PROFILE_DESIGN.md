# Provider Profile Design

## 当前架构观察

### `api.ts`

- 当前 `api_test_config` 作为 API 测试配置保存在 settings 文件中。
- 历史结构包含 provider、baseUrl、完整 key 和 savedAt。
- 安全债：完整 key 不应以明文形式保存在 JSON 文件中。
- settings 文件虽然被 `.gitignore` 排除，但这只能降低 Git 泄露风险，不能解决本地明文存储风险。

### `claude-process.ts`

- `start()` 使用 `spawn` 启动 Claude 子进程，并传入受控环境变量。
- `resolveEnv()` 读取 settings 中的 env 段。
- 当前 env 段已经清空，默认状态不注入任何 Provider 环境变量。

### `diagnostics.ts`

- 检查 settings env 段是否为空。
- 检查当前进程环境变量和 HKCU/HKLM 中 Anthropic-related 变量是否存在。
- 敏感项使用 `sensitive: true` 保护。
- summary 只能显示安全摘要，例如“存在，敏感值已隐藏”。

### `SettingsEditor.tsx`

- API Config 区域用于 Provider 选择、URL 输入、key 输入、测试和保存。
- 保存 API 测试配置不应影响 Claude runtime。
- Runtime Safe Mode 区域用于检测和恢复默认运行状态。
- 当前还没有完整 Provider Profile 管理区。

---

## P2 目标

- 将 Provider Profile 与 API 测试配置隔离。
- 默认状态始终为 Claude Code Default。
- 不写 settings 文件中的 env 字段。
- 不写系统环境变量。
- 不写 HKCU / HKLM 注册表。
- 只允许用户明确选择后，对当前 Claude 子进程临时注入 Provider 环境。
- 注入只对当前 Claude 子进程生效。
- Stop / Safe Mode 后恢复 Default。

---

## Provider Profile 类型草案

```typescript
// 存储用 Profile 类型：只保存引用，不保存明文 Key。
interface ProviderProfileStored {
  id: string
  name: string
  type: 'deepseek' | 'openai' | 'anthropic' | 'openrouter' | 'custom'
  baseUrl: string
  model: string
  keyPrefix: string
  keyRef: string
  enabled: boolean
  createdAt: string
  updatedAt: string
  lastTestResult?: 'success' | 'fail' | 'untested'
}

// 运行时选择：用于 IPC 传输选择结果。
interface RuntimeProviderChoice {
  profileId: string
  name: string
  // 不包含完整 key；主进程根据引用读取凭据。
}
```

关键约束：

- `ProviderProfileStored` 不得包含完整 key 明文字段。
- `RuntimeProviderChoice` 不得包含完整 key 字段。
- renderer 不得长期持有完整 API Key。
- IPC 只传 profile ID，主进程在受控边界内读取凭据。

---

## Secret 存储策略

| 方案 | 推荐度 | 说明 |
| --- | :---: | --- |
| Windows Credential Manager | 首选增强 | 系统级凭据保护，API Key 不落普通项目文件，不进 Git / 备份 / 日志。 |
| 加密本地 JSON 文件 | 备选 | 使用 AES-256-GCM，加密文件由 app 管理。 |
| settings 文件中的 API 测试配置 | 过渡 | 历史遗留；需要迁移，不应继续写入完整 key。 |
| settings 文件中的 env 字段 | 禁止 | P0 已清除，不可恢复。 |
| 系统环境变量 / HKCU / HKLM | 禁止 | P0 已清除，不可恢复。 |

明确不推荐：

- settings 文件 env 段：已清除，不可恢复。
- 系统环境变量：会影响所有进程。
- HKCU/HKLM 注册表：会造成持久化污染。
- `.env` 文件：容易误提交或误打包。

如果未来需要新增依赖，例如 `node-keytar` 或 Windows credential package，必须单独报计划，不得直接 `npm install`。

---

## Runtime 临时注入策略

### 默认

- `claude-process.ts` 的 `start()` 不注入任何 Provider 环境变量。
- 行为与当前一致：Claude Code Default。

### 临时注入

```typescript
// 仅在用户明确选择临时 Provider 时调用。
start(runtimeChoice?: RuntimeProviderChoice): void {
  const baseEnv = { ...process.env, ...resolveEnv() }
  if (runtimeChoice) {
    const keyValue = credentialStore.read(runtimeChoice.profileId)
    baseEnv['ANTHROPIC_BASE_URL'] = getProfileUrl(runtimeChoice.profileId)
    baseEnv['ANTHROPIC_AUTH_TOKEN'] = keyValue
    // 不设置 ANTHROPIC_MODEL，让 Claude CLI 自行处理。
  }
  this.pty = spawn(claudeExe, [], { env: baseEnv })
}
```

### 生命周期

```text
用户选择 Profile -> 点击“应用 Provider”
  -> setStatus('starting')
  -> claudeProcessManager.start(runtimeProfile)
    -> spawn 子进程并注入 Provider 环境
    -> 子进程运行期间使用外部 Provider
  -> 用户点击 Stop / Safe Mode
    -> stop() kill 子进程
    -> 清除 runtimeProfile 引用
    -> 下次 start() 使用 Default
```

### 安全边界

- 注入只作用于 `spawn` 的 Claude 子进程 env。
- 不影响 Electron 主进程的 `process.env`。
- 不写 settings 文件 env 段。
- 不写系统环境变量。
- 不写注册表。
- Safe Mode 一键清除 runtime 选择，并让下一次启动回到 Default。

---

## diagnostics / Safe Mode 联动

### diagnostics 新增检测项

| ID | 标题 | 状态逻辑 | sensitive |
| --- | --- | --- | :---: |
| `runtime-provider` | Claude Runtime 当前 Provider | Default 为 ok；临时 Profile 为 info。 | yes |
| `profile-count` | Provider Profile 数量 | 0 为 ok；大于 0 为 info。 | yes |
| `credential-storage` | API Key 存储方式 | 安全存储为 ok；明文文件为 warn。 | yes |

### Safe Mode 增强

- 当前：清除 settings.env 中的 Anthropic-related 配置、`api_provider` 和 `model`。
- 未来：如果 `runtimeProfile` 存在，清除它，并让下一次终端启动回到 Default。

### diagnostics 保护（现有机制）

- 所有敏感项使用 `sensitive: true`。
- summary 固定为安全摘要，例如“存在，敏感值已隐藏”。
- `formatReport()` 只输出 summary 和 fix，不输出 detail。
- UI 仅在非敏感项上展示 detail。
- 当前不需要新增额外敏感值展示逻辑。

---

## 分阶段计划

| 阶段 | 目标 | 预计文件 | 预计行数 | 停止条件 |
| :---: | --- | :---: | :---: | --- |
| P2a-1 | 设计文档（当前） | 1 个文档 | 约 200 | 出现真实 API Key 时停止。 |
| P2a-2 | 明文 key 迁移方案设计 | 设计文档 | 约 0 | 需要迁移但无方案时停止。 |
| P2b | 类型和存储骨架 | IPC / process / credential module | 约 115 | 超过 4 个文件或出现完整 key 明文赋值时停止。 |
| P2c | UI Profile 管理 | SettingsEditor / ProfileManager | 约 180 | SettingsEditor 增量过大时停止。 |
| P2d | runtime 临时注入 | process / terminal / preload | 约 35 | start() 写入 settings env 时停止。 |
| P2e | diagnostics / Safe Mode 联动 | diagnostics / API | 约 35 | diagnostics 变更过大时停止。 |

通用停止条件：

- 修改文件超过 4 个时停止。
- 任何文件出现完整 key 明文赋值时停止。
- 写入 settings env 字段时停止。
- 写入系统环境变量或注册表时停止。
- 需要 `npm install` 但未单独报计划时停止。
- 当前阶段未批准即进入下一阶段时停止。

---

## 禁止事项

- 不得在 `ProviderProfileStored` 中包含完整 key 明文字段。
- 不得在 `RuntimeProviderChoice` 中包含完整 key。
- renderer 不得长期持有完整 API Key。
- 不得写入 settings 文件 env 字段。
- 不得写入系统环境变量。
- 不得写入 HKCU / HKLM 注册表。
- 不得在没有安全审计的情况下使用第三方 credential store 库。
- 不得把 API Key 输出到日志、控制台或诊断摘要。
