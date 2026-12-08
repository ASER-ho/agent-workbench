# Agent Workbench Alpha 进度日志

## Session：2026-07-19 — Session stop-timeout ownership repair

- **状态：** lifecycle patch complete；human/external signoff pending。
- **RED：** 修复前两次 stop 等待超时会清空 child handle，fixture 脱离测试清理，测试运行不退出。
- **修复：** 保留 child handle/PID/exit listener；readiness 同时要求无 owned child；重试或迟到 exit 后才释放所有权。
- **验证：** production build PASS；Node 29/29；Electron E2E 16/16；test-results 删除；fixture/Electron 残留扫描 PASS。
- **审查：** 独立只读复核 Critical 0 / Important 0 / Minor 0。
- **边界：** app quit 时若 OS 持续拒绝 graceful stop 与 kill，JS 层不声明强制回收，保持 `UNOBSERVED`。

## Session：2026-07-19 — Final AI RC review

- **状态：** independent AI review complete；human/external signoff pending
- **复验：** production build PASS；Node 28/28；Electron E2E 16/16；browser 3 passed / 4 explicit skipped；test-results 与项目进程已清理。
- **审查：** Critical 0；Important 3；Minor 2；结论为 `WITH_DOCUMENTATION_FIXES_AND_EXPLICIT_LIMITATIONS`。
- **纠偏：** 缩窄 controlled-action 安全声明；将 legacy renderer/Electron hardening、stop-timeout child ownership、final reparse swap 明确列为未覆盖限制；同步 acceptance matrix 与 Stage D plan。
- **编排错误：** 复杂 PowerShell 凭证正则引号解析失败，拆分为简单正则后 PASS；首个窄 reviewer 继承不受支持模型，改用 `gpt-5.6-terra` 完成只读门禁审查；全量 reviewer 未及时收束，已中止扩展扫描。
- **下一步：** 独立人类/外部 signoff；公开分发仍需单独授权与 hardening。

## Session：2026-07-19 — Stage D 收口

- **状态：** `LOCAL_ALPHA_RC_READY_FOR_DUAL_REVIEW`
- **已执行：**
  - 确认 `master@6be30e5b8823fd675a8d94697878df9448c4a10d`，工作树干净、remote 为空、历史 tags 未变。
  - 复核 canonical installer 与 blockmap：大小分别为 105112214 / 110093 字节，SHA-256 与封板报告一致。
  - 静态 release gates 11/11 PASS；`test-results`、Stage D 临时探针目录和项目进程均不存在。
  - 将控制状态从“证据待提交”转换为“可双重复核”；未重跑无漂移的完整构建/Electron E2E 链。
- **待执行：** 独立人类/外部双重复核；公开分发必须另行授权并处理签名、依赖审计和分发信任。

## Session：2026-07-18 — Stage D

- **状态：** final verification and local commit
- **已执行：**
  - 提交 Stage D 工具链与可复现打包实现 `8683f7e`。
  - fresh clone 从空 `node_modules` 完成 npm ci、build、Node 28/28、Electron 16/16、browser 3 pass/4 explicit skip、pack、packed launch、dist。
  - 记录 installer/blockmap SHA-256 与 `NotSigned`；ASAR、installer、blockmap 隐私扫描零命中。
  - 清理残留 postinstall 进程树；确认只处理本项目 PID。
  - 生成 Stage D release/security/limitations/lifecycle/checksum 证据草稿。
  - 明确授权后完成 install、installed launch、uninstall，目录/HKCU/快捷方式/进程清理 PASS。
  - 独立 reviewer 最终结论 spec PASS、quality PASS、无 Critical/Important/Minor。
  - final build、Node 28/28、Electron 分组 7+5+4、browser 3 pass/4 skip、main repack 295-entry ASAR gate 与 isolated launch PASS。
- **待执行：** 最终证据提交与 post-commit verification。

### Stage D 错误与处理

| 错误 | 尝试 | 处理 |
| --- | ---: | --- |
| 旧 PTY 包缺少 Windows native binary | 1 | 切换官方精确 beta prebuild，并加真实 PTY 探针 |
| builder install-app-deps 强制 native rebuild，需要 MSVC | 1 | `npmRebuild=false`，postinstall 改为预构建验证 |
| fresh Electron E2E 无法启动 | 1 | 定位到 Electron binary 未 hydration；postinstall 触发并验证 |
| ASAR 含 xterm source map | 1 | 排除 `.map` 并增加 package gate |
| 在线 npm audit 被元数据外发策略拒绝 | 1 | 保持 UNOBSERVED，不绕过；记录本地替代证据 |
| 工具内 ICO 视觉预览失败 | 1 | 保留确定性生成和结构/打包证据，不伪造视觉 PASS |
| postinstall 进程树残留 | 1 | 核实 PID、父子链与命令行后定向终止 |

| 主仓库 dist 缺少报告指定 alpha.1 产物 | 1 | 从 fresh clone 复制哈希已验证 installer/blockmap，主 dist 复核匹配 |
| PowerShell foreach 后直接接管道解析失败 | 1 | 命令执行前失败；改为先收集 rows 再格式化 |
| 整套 Electron E2E 超过工具 64 秒窗口 | 1 | 无残留进程；按同一配置分组运行 7+5+4，16/16 PASS |
## Session：2026-07-17

### Stage A：Project Entry Closure

- **状态：** in_progress
- **已执行：**
  - 读取 Superpowers、Planning with Files、Loji Perspective 运行规则。
  - 只读检索并读取明确相关的 Obsidian 项目总览。
  - 读取自治交付控制器附件，并将其视为已批准设计规格。
  - 完成 Git preflight：HEAD、branch、status、diff、staged、untracked、remote、tags、recent log。
  - 读取 `.ai` 控制规则、`package.json`、项目状态、任务板、发布标准和测试目录。
  - 审查 `DiagnosticsPanel`、`LocaleContext` 与其余 8 个 Stage A diff；确认未增加 terminal:start、SecretStore 读取或远程发布逻辑。
  - 识别 locale 切换触发重复 diagnostics、copied summary 未本地化/未完整脱敏、英文模式硬编码中文错误文本等回归风险。
  - browser smoke 正确编排后 3 passed / 4 skipped；清理 `test-results`，未发现本轮 node/electron 测试残留进程。
  - Task 1 TDD：fixture path RED 证明 legacy 路径未隔离；实现 E2E-only 绝对 fixture root 覆盖后 unit 1/1 PASS，fresh build PASS。
- **控制文件：**
  - `.planning/alpha-autonomous-delivery/task_plan.md`
  - `.planning/alpha-autonomous-delivery/findings.md`
  - `.planning/alpha-autonomous-delivery/progress.md`

## 测试结果

| 测试 | 预期 | 实际 | 状态 |
|---|---|---|---|
| Git preflight | 获得可复核基线 | HEAD 856e4be；10 modified；remote/staged/untracked 为空 | PASS |
| session-catchup | 恢复旧规划上下文 | 捆绑 Python 重跑成功；无待同步输出 | PASS |
| fresh build | main/preload/renderer 完整构建 | exit 0；66.01 kB / 7.32 kB / 1,192.64 kB | PASS |
| browser smoke attempt 1 | Playwright 执行并报告 pass/skip/fail | HTTP 就绪探测失败，测试未启动 | FAIL（编排） |
| browser smoke attempt 2 | Playwright 对真实 renderer 执行 | 2 passed / 4 skipped / 1 failed；实际访问空 body，结果不可作为产品证据 | FAIL（编排根因已定位） |
| browser smoke attempt 3 | 从 `src/renderer` 启动 Vite，固定 IPv4 baseURL 后运行原测试 | 3 passed / 4 skipped / 0 failed | PASS（skipped 如实保留） |
| fixture path unit | E2E 开关下所有 workspace/settings/project 路径进入临时 root，生产默认不变 | 1 passed / 0 failed，输出无警告 | PASS |
| Task 1 fresh build | fixture override 可编译且三端 bundle 完整 | exit 0；67.05 kB / 7.32 kB / 1,192.64 kB | PASS |
| Stage A static safety | i18n、locale reload、fixed mask、无 launch/remote mutator | 4 passed / 0 failed | PASS |
| Stage A Electron E2E | 真实 main/preload/renderer、双语、诊断、磁盘 mask、进程退出 | 4 passed / 0 failed | PASS |
| browser smoke fresh | renderer-only smoke，skipped 如实保留 | 3 passed / 4 skipped / 0 failed | PASS（范围受限） |
| process leak scan | 仓库范围 Node/Electron 命令行无残留 | 提权 Win32_Process 扫描无匹配 | PASS |
| web typecheck | Stage A 触及文件无类型错误 | 仅余 SkillViewer/AppShell/WelcomeTab 4 项既有错误 | BLOCKED_BASELINE（不冒充 PASS） |

## 错误日志

| 时间 | 错误 | 尝试 | 处理 |
|---|---|---:|---|
| 2026-07-17 | Python command not found，Planning with Files catchup 未执行 | 1 | 不安装系统依赖；从 Git 和控制文档重建状态 |
| 2026-07-17 | PowerShell 解析 Bash `\` 续行符失败，第二组 diff 未执行 | 1 | 改用 PowerShell 参数数组 |
| 2026-07-17 | `node` / `npm` 不在当前 PowerShell PATH，baseline build 未执行 | 1 | 查找已配置的本地运行时，显式调用，不改系统 PATH |
| 2026-07-17 | `pnpm run build` 自动尝试 install 并因 EPERM 失败；build 未启动 | 1 | 改为捆绑 Node 直接调用项目 CLI，不下载依赖 |
| 2026-07-17 | Vite 日志显示已监听，但 `Invoke-WebRequest` 就绪探测失败，browser smoke 未执行 | 1 | 已清理 Vite 进程；改用 TCP 端口探测 |
| 2026-07-17 | 状态补丁上下文不匹配，补丁未应用 | 1 | 读取精确上下文后应用最小补丁 |
| 2026-07-17 | renderer main 入口路径多写一层 `src`，文件读取失败 | 1 | 使用实际路径 `src/renderer/main.tsx` |
| 2026-07-17 | browser smoke 从仓库根启动通用 Vite，导致空 body 与假阳性安全扫描 | 2 | 定位 renderer root 后改从 `src/renderer` 启动并固定 baseURL |
| 2026-07-17 | Electron 主体断言完成，但 teardown 在 close 后读取失效 Playwright 对象 | 1 | close 前捕获 ChildProcess 并等待该句柄 |
| 2026-07-17 | Stage A 扩展 E2E：欢迎页发现 `Current Workspace` 等普通英文残留；设置页两项用例被严格 `button[name=设置]` 定位器阻断 | 1 | 保留产品红灯；根据可访问性树将入口定位改为匹配带图标的按钮名称，再重跑以取得诊断与掩码产品证据 |
| 2026-07-17 | 设置入口修正后：API Key 用例确认 UI 暴露 `sk-e2e...1234`；诊断分区按钮同样带图标，严格名称定位仍阻断 | 2 | 固定掩码列为真实产品红灯；统一分区按钮使用可访问名称后缀匹配，单独重跑诊断用例 |
| 2026-07-17 | 诊断已成功运行并产生持久报告，但语言选择按钮的可访问名称含国旗图标，严格 `English` 再次阻断 | 3 | 依据快照改为 `/English$/`；此后同类图标按钮统一采用后缀匹配，不再重复试错 |
| 2026-07-17 | 产品修复后 Electron E2E 3/4 PASS；英文内容与诊断导出均已本地化，唯一残留为设置 tab 缓存打开时的中文标题 | 1 | TabBar 对 `__settings__` 系统标签按当前 locale 动态派生标题 |
| 2026-07-17 | fresh browser smoke 使用 `tests\\smoke.spec.ts` 过滤时，因配置已有 `testDir=./tests` 导致 No tests found；Vite 已在 finally 停止 | 1 | 稳定脚本与命令改用相对 testDir 的 `smoke.spec.ts`，保留原测试断言后重跑 |
| 2026-07-17 | 最小 PATH fixture 下 diagnostics 返回过快，E2E 无法观察 Run 按钮 disabled，断言超时 | 1 | 保留 ref 并发锁，并设置 200ms 最短 loading 可见窗口；慢诊断不增加额外等待 |

## 5 问重启检查

| 问题 | 答案 |
|---|---|
| 当前在哪？ | Stage A diff 审查与自动化验收设计 |
| 要去哪里？ | A 封板后依序推进 B、C、D |
| 目标是什么？ | `LOCAL_ALPHA_RC_READY_FOR_DUAL_REVIEW` |
| 学到了什么？ | 见 `findings.md` |
| 已做了什么？ | 见本文件 Stage A 日志 |

- Final correction: removed credential-shaped renderer placeholder, added Stage D static gate, and updated E2E semantic locators; commit `c2b8248`.
- Final fresh chain: npm ci 375, build PASS, Node 28/28, Electron 16/16, browser 3 pass/4 explicit skip, pack/ASAR launch/dist PASS.
- Canonical install lifecycle: install/installed launch/uninstall PASS; exact temporary targets removed.
- Distribution boundary: canonical and fresh NSIS artifacts differ byte-for-byte; functional rebuild PASS, bit-for-bit identity not claimed.
