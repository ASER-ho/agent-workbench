# API Key Migration Design

## 当前数据流

### `api:save-config`（`src/main/ipc/api.ts`）

- 接收 renderer 传来的 provider、baseUrl 和完整 key 输入。
- 当前历史设计曾把 `api_test_config` 写入 settings 文件。
- 问题：完整 key 不应以明文 JSON 字符串保存在本地设置文件中。

### `api:load-config`（`src/main/ipc/api.ts`）

- 读取 `api_test_config`。
- 问题：load 流程不应把完整 key 返回给 renderer，也不应让 renderer 长期持有完整 key state。

### `SettingsEditor.tsx`

- 历史流程包含加载配置、测试连接、保存配置和 password 输入框绑定。
- 问题：renderer 内存、IPC 通道和调试工具都可能接触完整 key。
- 目标：renderer 只短暂接收用户输入，保存或测试完成后立即清空完整 key state。

### `diagnostics.ts`

- diagnostics 不应读取或输出完整 key。
- diagnostics 只应报告是否存在旧格式、是否需要迁移、是否使用安全存储。

### `ipc-types.ts`

- 与 API 配置相关的 IPC channel 应逐步收敛到共享常量和类型定义。
- IPC 类型必须避免把完整 key 作为常规返回字段。

---

## 当前安全风险

| 风险 | 等级 | 说明 |
| --- | :---: | --- |
| settings 文件明文 key | 高 | 明文 key 存在本地文件系统会增加泄露面。 |
| Git 泄露 | 低 | settings 文件已被 `.gitignore` 排除，但仍需防止误复制。 |
| 备份泄露 | 中 | 用户手动备份或复制项目时可能带出本地设置文件。 |
| 截图 / DevTools | 中 | `type="password"` 只遮挡 UI，不阻止 React DevTools 读取 state。 |
| IPC 通道 | 中 | IPC 传递完整 key 时可能被调试工具或日志误捕获。 |
| renderer 内存 | 中 | React state 长期持有完整 key 会增加内存转储风险。 |
| 日志 / 诊断摘要 | 低 | 诊断摘要应继续只输出安全摘要，不输出敏感值。 |

---

## 迁移目标

| 目标 | 详情 |
| --- | --- |
| 不再保存明文 key | 改为保存脱敏前缀和 key 引用。 |
| loadConfig 永不返回完整 key | 只返回脱敏前缀、是否已配置、是否需要迁移。 |
| renderer 不长期保存完整 key | 保存或测试完成后立即清空完整 key state。 |
| 测试连接由 main process 完成 | renderer 传递配置引用，main process 在受控边界内读取凭据并发起请求。 |
| 编辑 key 时需要重新输入 | 已迁移配置只显示脱敏前缀，编辑时清空输入框并等待用户重新输入。 |
| 禁止显示完整 key | UI 只显示脱敏前缀，例如 `masked-prefix...last4`。 |

关键约束：

- IPC 响应中不包含完整 key。
- renderer 只持有脱敏后的 key 前缀或引用。
- 保存成功后必须清空 renderer 中的完整 key state。
- 测试连接时，凭据读取和 HTTP 请求都应由 main process 控制。

---

## 安全存储方案

| 方案 | 安全性 | 依赖 | 推荐度 |
| --- | :---: | :---: | :---: |
| AES-256-GCM 加密本地文件 | 高 | Node.js 内置 `crypto` | 首选 P2b-1 |
| Windows Credential Manager | 高 | 系统能力 | 后续增强 |
| `node-keytar` | 高 | 需要新增依赖 | 待单独评估 |
| settings 文件明文 | 低 | 无 | 不推荐 |
| 环境变量 / 注册表 | 低 | 无 | 禁止 |

### P2b-1 首选：AES-256-GCM 加密本地文件

```text
存储位置：app-managed secret store file
加密算法：AES-256-GCM
密钥派生：基于机器信息和 salt 派生
salt：保存在 app-managed 非敏感文件中
```

优点：

- 不需要新增外部依赖。
- 可跨平台扩展。
- 文件级隔离，不污染系统环境。

### Windows Credential Manager 增强方案（后续）

```text
实现方式：main process 调用系统凭据能力
条目命名：ClaudeWorkspace/Key/<key-ref>
```

优点：

- 使用系统级凭据保护。
- 凭据不落普通项目文件。

缺点：

- Windows 优先。
- 调用系统命令时需要额外审计日志和错误处理。

---

## 迁移流程

### 基本原则

- 不允许启动 app 后无提示自动迁移。
- 检测到旧明文字段后，UI 显示 WARN 并提示迁移。
- 只有用户点击“迁移到安全存储”后才执行迁移。
- 迁移前创建 settings 快照。
- 任一步失败都必须保留旧字段或回滚，避免用户配置不可用。

### 迁移步骤

```text
1. 用户点击“迁移到安全存储”。
2. 创建 settings 快照。
3. 初始化安全存储。
4. 读取旧格式中的完整 key。
5. 写入安全存储，得到 key 引用。
6. 更新 api_test_config：保留 provider/baseUrl/savedAt，新增 key 前缀和 key 引用，移除明文字段。
7. 写回 settings。
8. 清空 renderer 中的完整 key state。
9. 如果任一步失败：保留旧字段，显示迁移失败提示，不继续删除安全存储条目。
```

### 兼容策略

- 如果旧明文字段存在：加载后 UI 显示 WARN 条和迁移按钮。
- 迁移后：UI 加载脱敏前缀，key 输入框保持清空。
- 迁移失败：保留旧字段，用户仍可继续使用既有测试 / 保存功能，本阶段不阻断。

---

## UI 策略

| 场景 | 行为 |
| --- | --- |
| 无旧 key，未迁移 | key 输入框为空，使用 password 类型，显示 placeholder。 |
| 已迁移 | 输入框显示脱敏前缀，使用 text 类型且 disabled。 |
| 点击“编辑” | 清空输入框，切换 password 类型，等待用户重新输入。 |
| 点击“保存” | main process 保存安全引用，renderer 立即清空完整 key state。 |
| 点击“测试连接” | renderer 只传配置引用，main process 读取凭据并发起 HTTP。 |
| 检测到旧格式 | UI 显示黄色 WARN 条和迁移按钮。 |
| 禁止行为 | 禁止显示、复制或在 DevTools 友好 state 中长期保存完整 key。 |

### 脱敏规则

```text
默认显示：前缀 + ... + 后 4 位
短 key：只显示更短的前缀和后缀
示例：masked-prefix...last4
```

---

## diagnostics / Safe Mode 联动

### 新增检测项

| ID | 标题 | 检测逻辑 | 状态 | sensitive |
| --- | --- | --- | :---: | :---: |
| `api-config-legacy` | 旧 API 配置格式 | 无明文字段为 ok；存在旧明文字段为 warn。 | ok/warn | yes |
| `credential-storage` | Key 存储方式 | 安全存储为 ok；明文 settings 为 warn。 | ok/warn | yes |

### copy summary 保护

- `sensitive: true` 的检测项不输出 detail。
- `formatReport()` 只输出 summary 和 fix。
- 新增检测项的 summary 也不能包含任何 key 值，只能写“存在 / 不存在 / 需要迁移”。

### Safe Mode 行为

| 操作 | 安全要求 |
| --- | --- |
| 清除旧明文字段 | 允许，但必须先创建快照并提示用户。 |
| 删除安全存储条目 | 不允许，除非用户明确选择删除所有凭据。 |
| 保留 key 前缀和引用 | 允许，迁移后的引用应被保留。 |

---

## 分阶段计划

| 阶段 | 目标 | 文件 | 预计行数 | 停止条件 |
| :---: | --- | :---: | :---: | --- |
| P2a-2 | 设计文档（当前） | 1 个文档 | 约 200 | 出现真实 key 时停止。 |
| P2b-1 | 安全存储抽象和 AES 加密文件 | 新增安全存储模块 | 约 80 | 需要安装依赖时停止。 |
| P2b-2 | save-config 改为保存 key 引用 | API / preload | 约 25 | IPC 继续把完整 key 传回 renderer 时停止。 |
| P2b-3 | load-config 只返回前缀和引用 | API | 约 15 | 返回完整 key 时停止。 |
| P2b-4 | SettingsEditor 脱敏 UI | SettingsEditor | 约 40 | 单文件增量过大时停止。 |
| P2b-5 | diagnostics / Safe Mode 联动 | diagnostics / API | 约 25 | diagnostics 变更过大时停止。 |

---

## 停止条件

| 条件 | 级别 | 行为 |
| --- | :---: | --- |
| 出现真实 API Key | BLOCKED | 立即停止，标记文件并报告。 |
| loadConfig 返回完整 key | BLOCKED | 回退到安全方案，不部署。 |
| renderer 长期保存完整 key | BLOCKED | 保存后必须清空。 |
| 继续把完整 key 写入 settings | BLOCKED | 兼容期只能读取旧字段，不能继续写入。 |
| 需要安装依赖但未单独报计划 | STOP | 先出计划，批准后执行。 |
| 写系统环境 / settings.env / 注册表 | BLOCKED | 不可接受。 |
| 修改文件超过 4 个 | STOP | 拆分为更多子阶段。 |

---

## 禁止事项

- 不得在 `api:load-config` 返回值中包含完整 key。
- renderer 不得在 `saveConfig` 成功后继续持有完整 key。
- 不得把 API Key 写入 `settings.json.env` 字段。
- 不得把 API Key 写入系统环境变量。
- 不得把 API Key 写入 HKCU/HKLM 注册表。
- 不得把 API Key 输出到日志、控制台或 diagnostics summary。
- 不得在未创建快照的情况下删除旧明文字段。
