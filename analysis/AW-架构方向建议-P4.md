# Agent Workbench 架构方向建议（P4 — 非代码交付）

> 日期：2026-08-12
> 状态：建议文档，非实现计划。仅作为 `AW 产品优化候选池.md` 的补充视角。
> 基于 v0.1.2 全方面分析 + 2026-08 竞品调研。

---

## 1. 定位判断

**不建议做"又一个 Agent GUI"。** 桌面多 Agent 工作台赛道在 2026 年上半年已从 0 爆到 12+ 玩家（OpenAI Codex Desktop、GitHub Copilot App、JetBrains Air、Harnss、Mux、wmux……），"GUI 套壳"无差异化。

**建议定位：Agent 操作的治理层 + 验证回执的可信层。** 这是代码已证明最强（安全边界 + 受控验证 + 296 项对抗性测试）、市场仍有空位（CISA 指南点名 agent 身份管理、Snyk 数据显示 1/3 agent skills 有安全问题）、巨头尚未垄断的唯一方向。

---

## 2. 三个优先方向（按顺序）

### 2.1 R2 核心对象：Repository/Worktree Identity + Evidence Subject Binding

这是 `AW 产品优化候选池.md` 已充分定义的 R2 P0，且**代码里已有雏形**：

- `VerificationSubjectSnapshotService`（`src/main/services/verification-subject-snapshot.ts`）已经计算 `repositoryIdentityDigest`、`headOid`、`subjectDigest` —— 但没有暴露成稳定标识，也没绑定到证据。
- 建议：把 `WorkspaceBinding`（`workspace-foundation/workspace-types.ts`）扩展为含 `repositoryId` + `worktreeId` 的稳定标识，让每条 `EvidenceItem` 携带 `subject` 字段。
- 这是 AW 立身之本，也是竞品没有的差异化。**不要在 R2 成立前做"零契约快速路径"或命令字符串启发式**（候选池已自我否定，方向正确）。

### 2.2 跨 Agent 治理面 + ACP/MCP 中立层

- 现有 `AgentAdapter` seam（`src/main/services/agent-session.ts:29-37`）只有 `StubAgentAdapter`，是"假设性 seam"。接真实 agent 时它自然变成真 seam。
- 建议：接入 **ACP（Agent Client Protocol）** + 既有 **MCP** 生态，做"既讲 Claude Code 又讲 Codex 又讲 Gemini CLI"的中立多 Agent 单一治理面。JetBrains Air、Harnss 已验证该模式成立。
- 所有 agent 的权限策略、审查门、审计痕迹统一在一个界面 —— 这是 CISA 指南指向的方向。

### 2.3 分发基建补齐

- **代码签名**：EV Code Signing Certificate（年费 ~$300-500）。当前无签名，SmartScreen 警告，信任只能靠手动 SHA-256。这是从"玩具"到"可信分发"的门槛。
- **自动更新闭环**：`app-update.yml` 已配置 GitHub repo，但 Known Limitations 说自动更新投递未包含。需打通签名验证 + 差分更新。
- **体积裁剪**（本次 P0 已做 node-pty + locale）：后续可考虑移除 E2E 专用 fixture、按需加载。

---

## 3. 明确不做（避免的方向）

1. **不跟 Cursor/Codex 拼 Agent 数量、速度、模型质量** —— 巨头有资本优势。
2. **R2 验收核心成立前**：不做"零契约快速路径"、命令字符串外观启发式判罚、产品内 false-accept 率展示。
3. **桌面端受控执行安全未证明前**：不做 CLI 执行入口（候选池 #17 的方向正确：先只读 `aw inspect`）。
4. **不接 git hook 自动改文档**（候选池 #12 已否定：hook 可被跳过、制造额外 diff、违反未授权修改原则）。

---

## 4. 命名与合规核查

- npm 上已有 `@agent-workbench/cli`（local web workspace），与 "Agent Workbench" 同名。建议在产品成熟前：
  - 核查 GitHub/npm 名称与商标可用性；
  - 若保留名称，至少在 README/发布页声明与第三方项目无关。

---

## 5. 指标建议（替代"错误接受率"）

候选池 #9 已正确否定产品内展示 false-accept rate。补充建议：

- 开发门槛：**fixture 指标回归** —— 改动不得使带标签 fixture 上的 `False Verified` 上升（可作为 CI 门槛）。
- 用户阶段（R2G）：测用户是否理解结果、是否节省时间、是否愿意复用 —— 这些是能测的，错误接受率测不了。

---

## 6. 与现有代码的关系

| 建议 | 现有代码基础 | 改动量 |
|---|---|---|
| Repository/Worktree Identity | `verification-subject-snapshot.ts` + `workspace-foundation/workspace-types.ts` | 中 |
| Evidence Subject Binding | `controlled-verification-manager.ts` + `shared/evaluation-types.ts` | 中 |
| ACP/MCP 中立层 | `AgentAdapter` seam（agent-session.ts） | 大 |
| 代码签名 | electron-builder `win` 配置 | 小（需证书） |
| 自动更新 | `app-update.yml` 已有 | 小 |

---

*本文档为建议，非授权执行。是否实施、何时实施由项目所有者决定。*
