# Agent Workbench 优化实施记录

> 日期：2026-08-12
> 对应计划：`<local>/.claude/plans\floating-nibbling-ladybug.md`
> 修改范围：`<repo-root>\`

---

## 已完成的优化

### P0 — 打包体积裁剪（已验证：366MB → 317MB，省 ~49MB）

**1. node-pty 预编译裁剪**
- `package.json` `build.files` 增加 6 条排除规则，仅保留 `win32-x64`。
- 验证：新打包 `dist/win-unpacked/resources/app.asar.unpacked/node_modules/node-pty/prebuilds/` 只剩 `win32-x64`。

**2. Chromium locale 裁剪**
- `package.json` 增加 `build.electronLanguages: ["zh-CN", "zh-TW", "en-US"]`。
- 验证：新打包 `dist/win-unpacked/locales/` 只剩 `en-US.pak` / `zh-CN.pak` / `zh-TW.pak`（原 55 个）。

**3. source map**
- `build.files` 已有 `!"**/*.map"`，确认保留。

### P1 — 代码质量（均通过 build + 测试）

**4. useMediaQuery 去重**
- 新建 `src/renderer/lib/useMediaQuery.ts`。
- `AppShell.tsx` 和 `Rail.tsx` 删除各自重复定义，改为 import。

**5. 图标统一为 SVG**
- 新建 `src/renderer/components/common/icons.tsx`（共享 SVG 图标集，单一来源）。
- `ContextMenu.tsx`：`icon?: string` → `icon?: ReactNode`（向后兼容 TerminalPanel 的字符图标）。
- `Sidebar.tsx`：全部 emoji（📝📁⚙️📄✏️🗑️☰↻◀）替换为 SVG 组件。
- `Rail.tsx`：本地内联 SVG 改为引用共享 icons.tsx（消除齿轮等重复）。

### P2 — SecretStore 安全升级

**7. Electron safeStorage（Windows DPAPI）作为主加密路径**
- `src/main/services/secret-store.ts` 重写：
  - **v2**：`safeStorage.encryptString` 保护整个 payload（Windows=DPAPI / macOS=Keychain / Linux=libsecret）。
  - **v1**：原 scrypt 派生保留为 fallback（无 OS keyring 或纯 Node 测试环境）与旧文件迁移。
  - 惰性 `require('electron')`，使模块在纯 Node 测试中可用。
  - 新增 5 个单元测试：round-trip、跨实例持久化、v1 格式验证、损坏文件报错、密文篡改认证失败。
- 安全边界提升：**从"静态混淆（本地进程可推导口令解密）"升级为"OS 级密钥保护"**。

### P3 — UI 一致性

**8. i18n 覆盖**
- `zh.json` / `en.json` 新增 `diag.next.title` 和 `diag.next.{node,npm,git,claude,generic}` 键。
- `AppShell.tsx` 的 `diagnosticsNextSteps` 从硬编码中英文字符串改为返回 `hintKey`，组件内用 `t(key)` 翻译。
- 清理了 `EnvironmentView` 中已无用的 `tr()`/`locale`。

**9. Sidebar 样式统一**
- Sidebar 的硬编码颜色类（`text-gray-*`、`text-red-400`、`text-indigo-*`、`bg-gray-700`、`border-indigo-500`）改为 CSS 变量（`--text-primary/secondary/tertiary`、`--bg-tertiary`、`--indigo`、`--failed`）。
- 保留了 `hover:bg-gray-800 hover:text-white`（globals.css 已对其双主题重映射）。

---

## 回滚记录（诚实披露）

### P1-6 derivePrefix —— 回滚

- **计划**：`derivePrefix` 永远返回 `'********'`，判断为"死代码"，改为常量。
- **实际**：`tests/static/stage-a-safety.test.mts:55` 断言：
  ```
  assert.match(api, /function derivePrefix[\s\S]*return '\*{8}'/)
  ```
  这是项目自身的**安全治理不变量**——命名函数使"掩码意图"显式且可被扫描。删除后 test:static 失败（23/24）。
- **结论**：我的"死代码"判断是**错误前提**。已恢复原函数，test:static 恢复 24/24。
- **教训**：该项目用静态扫描把安全模式固化为回归门槛，改此类代码前必须先看扫描测试。

---

## 验证结果

| 项目 | 结果 |
|---|---|
| `npm run build`（electron-vite 三进程） | PASS |
| 全量单元+静态测试 | **301 项全过**（原 296 + 新增 secret-store 5 项） |
| `npm run pack`（electron-builder --dir） | PASS，解包 317MB |
| node-pty 冗余 | 已消除（6 平台 → 1 平台） |
| locale 冗余 | 已消除（55 → 3） |
| SecretStore 加密 | scrypt 静态混淆 → safeStorage(DPAPI) |

## 预估 vs 实际

| 指标 | 优化前 | 计划预估 | 实际 |
|---|---|---|---|
| 解包体积 | 366 MB | ~316 MB | **317 MB** ✓ |

---

## 未执行 / 待人工决策

- **P4 架构建议**：已写成 `AW-架构方向建议-P4.md`（非代码交付）。
- **代码签名**：需 EV 证书（年费 ~$300-500），超出本次范围。
- **自动更新闭环**：`app-update.yml` 已配置，但签名验证未打通。
- **E2E（test:electron）**：本环境未实跑（需 GUI），未纳入验证。
