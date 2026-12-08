# Stage A Project Entry Closure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task. Use `superpowers:test-driven-development` for every behavior change and `superpowers:verification-before-completion` before every commit/status claim.

**Goal:** 将当前 10 文件 Stage A 候选修改转化为可由真实 Electron main/preload/renderer、locale/privacy 静态扫描和进程清理证据验收的本地原子 commit。

**Architecture:** 保留现有生产 IPC，不添加 test-only IPC 或 mock API。先增加只在 `AGENT_WORKBENCH_E2E=1` 且提供绝对 fixture root 时生效的路径隔离，使所有 workspace/settings/project/capsule 访问落到临时目录；随后 Playwright 直接启动构建后的 Electron，使用真实 preload API 验证双语、诊断状态、复制摘要、路径/secret 脱敏和启动门禁。静态扫描补充动态测试不能穷尽的文案与危险调用检查。

**Tech Stack:** Electron 42、React 19、TypeScript 6、Playwright 1.61、Node 24 内置 test runner、PowerShell。

## Global Constraints

- 不读取真实 SecretStore 内容；E2E 使用空的临时 userData 和 fixture workspace。
- 不调用 `terminal:start`，不启动真实 Agent，不进行网络 API 请求。
- 不修改系统环境变量、注册表、shell profile、VS Code 配置、remote、tag 或 release。
- 不 push、不上传任何源码、日志、安装包或测试产物。
- 所有新增行为先 RED，再最小 GREEN；任何 skipped 均如实记录。
- 测试产物只写临时 fixture 或 `test-results`，取证后清理；不得提交。
- 当前分支是用户明确授权封板的现有 `master` 候选树，不创建会丢失 10 文件未提交状态的 worktree。

---

### Task 1：建立安全 fixture 路径隔离

**Files:**

- Create: `tests/unit/fixture-paths.test.mts`
- Modify: `src/main/utils/paths.ts`
- Modify: `package.json`

**Interfaces:**

- Consumes: `AGENT_WORKBENCH_E2E=1`、`AGENT_WORKBENCH_FIXTURE_ROOT=<absolute temp dir>`。
- Produces: 现有 `getWorkspaceRoot()`、`getSettingsGlobalPath()`、`getProjectRoot()`、`getBackupDir()` 等函数在 E2E 进程中返回 fixture 派生路径，生产默认仍返回现有值。

- [x] **Step 1: 写失败的 Node 单元测试**

  测试在导入模块前设置两个进程级环境变量，断言 workspace、settings、project、backup、memory、skills、projects、local settings 均位于 fixture root 内，并断言未设置 E2E 开关时 fixture root 不生效。

- [x] **Step 2: 运行 RED**

  Run: bundled `node.exe --test tests/unit/fixture-paths.test.mts`

  Expected: 至少一项断言失败，因为当前 getters 仍返回 legacy `F:` 常量。

- [x] **Step 3: 最小实现 fixture override**

  在 `paths.ts` 内新增私有解析器：只有 `AGENT_WORKBENCH_E2E === '1'`、fixture root 为绝对路径且无 `..` traversal 时才构造覆盖；不得导出 test-only getter，不得改变生产默认。

- [x] **Step 4: 运行 GREEN 与 build**

  Run: Node unit test；随后 `electron-vite build`。

  Expected: unit tests 全 PASS，build exit 0。

- [x] **Step 5: 增加稳定脚本入口**

  `package.json` 增加 `test:unit`，只运行 `tests/unit/*.test.mts`；不安装新依赖。

---

### Task 2：建立真实 Electron E2E harness

**Files:**

- Create: `tests/electron/stage-a.e2e.spec.ts`
- Create: `playwright.electron.config.ts`
- Modify: `package.json`

**Interfaces:**

- Consumes: 已构建的 `out/main/index.js`、生产 preload、临时 fixture root/userData。
- Produces: `test:electron` 命令；每个测试启动一个真实 ElectronApplication，结束时 `electronApp.close()` 并删除测试 fixture。

- [x] **Step 1: 写 Electron 基线 E2E**

  使用 `playwright` 的 `_electron.launch` 启动项目目录，传入唯一 `--user-data-dir`、E2E fixture env 和无敏感值的 PATH。断言 `window.api` 来自 preload、主窗口可见、fixture 绝对路径不出现在 `document.body.innerText`、Launch/Start/Retry 门禁禁用。

- [x] **Step 2: 运行 RED 或基线验证**

  Run: `playwright test -c playwright.electron.config.ts`。

  Expected: 若 fixture override 正确，基线可启动；任何真实路径泄漏或按钮可用必须 FAIL。该任务不通过 mock 绕过 IPC。

- [x] **Step 3: 增加 locale/diagnostics RED 用例**

  通过侧栏 Settings 打开设置页；切换 English，扫描当前 API、Diagnostics、Share 页面普通中文残留；切回中文扫描普通英文完整句。通过 `window.api.diagnostics.getLastReport()` 记录时间戳，切换 locale 后断言不变化。运行 diagnostics 后复制摘要，断言语言匹配且无 fixture 绝对路径、用户名、token/key 样本。

- [x] **Step 4: 增加状态与生命周期用例**

  断言 Diagnostics 切换到其他 section 再返回后结果仍存在；Run 按钮执行中 disabled；应用关闭后无该 Electron 子进程存活。

- [x] **Step 5: 记录 RED 失败清单**

  只记录真实失败，不修改断言来适配当前实现。将失败归类为 locale、duplicate-run、redaction、state、process 五类。

---

### Task 3：修复 Stage A 双语与诊断回归

**Files:**

- Modify: `src/renderer/components/editors/DiagnosticsPanel.tsx`
- Modify: `src/renderer/components/editors/LaunchConfirmation.tsx`
- Modify: `src/renderer/components/editors/ReadyCheckPanel.tsx`
- Modify: `src/renderer/components/editors/SettingsEditor.tsx`
- Modify: `src/renderer/components/layout/Sidebar.tsx`
- Modify: `src/renderer/contexts/LocaleContext.tsx`
- Test: `tests/electron/stage-a.e2e.spec.ts`

**Interfaces:**

- Consumes: `t(key)` 和生产 `DiagnosticReport`。
- Produces: locale-aware、安全的 UI/clipboard 文本；locale 切换不触发新的 diagnostics IPC；诊断状态跨 section 保留。

- [x] **Step 1: 修复 locale 切换重跑**

  将 effect 的数据加载与可变 `t` 文案分离；加载回调不得依赖 `t`。provider/workspace/readiness 原始状态保存为中性值，渲染时再翻译。

- [x] **Step 2: 修复 copied diagnostics**

  `formatReport` 接收当前 locale translator，对 header、time、status、title、summary、fix 全部本地化；任何 path-like 片段只输出 basename，任何 credential-like 值固定替换为 `********`。

- [x] **Step 3: 修复 Settings/Sidebar 残留与重复执行门禁**

  把已发现的普通中文/英文硬编码迁入 `LocaleContext`；`handleDiagRun` 使用 ref 级 in-flight guard，避免同一渲染批次双击重复调用；折叠/展开 title 也必须本地化。

- [x] **Step 4: 逐项 GREEN**

  每完成一个最小修复只运行对应 Electron 测试；全部通过后运行完整 Electron suite。

- [x] **Step 5: build + browser smoke 回归**

  Run: `test:unit`、build、browser smoke、Electron E2E。

  Expected: 0 failed；browser skipped 如实保留，但对应结构应由 Electron suite PASS 覆盖。

---

### Task 4：自动化 locale/privacy/process 扫描

**Files:**

- Create: `tests/static/stage-a-safety.test.ts`
- Modify: `package.json`
- Test: Stage A 10 个 renderer 文件、main/preload/shared 相关入口、E2E 输出。

**Interfaces:**

- Produces: `test:static`，检查硬编码普通中文/英文、绝对路径、credential-like literals、`terminal:start` 调用点和禁止的 remote/release 行为。

- [x] **Step 1: 写会对当前残留失败的静态 RED 测试**

  精确扫描可见 JSX/字符串，不把注释、i18n 字典、技术专名计为残留；至少捕获当前 `自定义`、`诊断失败`、`模型（仅用于...）`、`查看/知道了` 和 Sidebar title。

- [x] **Step 2: 修复静态残留至 GREEN**

  只修改 Stage A 可见文案与必要 locale keys，不扩大到未渲染/未触及的未来功能重构。

- [x] **Step 3: privacy 扫描**

  扫描 DOM、clipboard text、测试日志和构建输出文本；禁止 API Key/Token/Secret 值、Windows username、完整绝对路径、raw env、memory/skills/transcript 正文。

- [x] **Step 4: process leak 扫描**

  E2E 结束后按 command line 限定本仓库/fixture，确认无 Electron、Vite、Playwright、Agent 子进程残留；不得误杀用户无关进程。

---

### Task 5：Stage A 审查、原子 commit 与 post-commit review

**Files:**

- Modify: `.ai/NEXT_TASK.md`
- Create or modify: `.ai/LAST_EXECUTION_REPORT.md`
- Modify: `.ai/HANDOFF.md`
- Include: Stage A 源码、测试、配置与本计划。

**Interfaces:**

- Produces: 可审查的 Stage A commit 和不含私人路径/secret 的接力证据。

- [ ] **Step 1: fresh 全量验证**

  Run: `git diff --check`、`test:unit`、build、browser smoke、Electron E2E、static/privacy/process scans、`git status --short`。

- [ ] **Step 2: 独立 reviewer subagent**

  reviewer 只读最终 diff 与本计划，检查 scope、安全、测试真实性、漏测和回归；不得修改文件。Critical/Important 问题回到实现环修复。

- [ ] **Step 3: grill-me 对抗封板**

  依据验收矩阵挑战 PASS 证据，任何无法由 fresh command 支撑的项保持 FAIL/UNOBSERVED。

- [ ] **Step 4: 本地原子 commit**

  审查 PASS 后仅 stage Stage A 文件，检查 staged diff，无测试产物/绝对路径/secret 后 commit；不得 push/tag。

- [ ] **Step 5: post-commit verification**

  重新运行 build/tests/privacy/process，记录 HEAD/status/remote/tag；只有全部门禁证据成立才输出 `STAGE_A_SEALED` 并进入 Stage B。
