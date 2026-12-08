# AW 回执 vs Agent Receipts (obsigna) 兼容性评估

> 日期：2026-08-13 ｜ 依据：AW 源码 `verification-receipt-types.ts` + obsigna `sdk/ts/src/receipt/schema.ts`（实测拉取）

## 结论一句话

**不是格式替换，是"签名动作日志" vs "验证判定报告"两种不同语义——但可以互补：AW 把验证判定包装成 obsigna 的签名回执，差异保留在 `.passthrough()` 扩展字段里。**

## 两种回执的本质差异

| 维度 | AW `VerificationReceipt` | obsigna `AgentReceipt` |
|---|---|---|
| 语义 | **一次验证的判定报告**（契约→证据→判据→诚实结论） | **一条 agent 动作的签名日志**（谁、做了什么、风险、结果） |
| 签名 | SHA-256 digest（域前缀 + 规范 JSON），**无签名密钥** | **Ed25519 签名 + 可选 X25519 收件人加密**（spec v0.3.0） |
| 链式 | 无链（单条回执） | 哈希链（链式审计） |
| 主体 | contract / workspace / subject digest | issuer（agent_id/model/session_id）/ principal |
| 判定 | overallVerdict + criterionResults + decisionTrace + unresolvedItems | outcome（success/failure/pending）+ risk level |
| 证据 | evidence（result/valid/policyDigest/subjectDigest） | 无内建验证证据（是"声称"，不是"验证"） |
| 兼容 | 无 passthrough | **`.passthrough()` 保留未知字段**，为签名哈希前向兼容 |

**核心差异**：obsigna 签名的是 agent **声称**的动作；AW 验证的是**实际**发生了什么并给出诚实判定。两者不冲突，反而互补。

## 兼容方案：wrapper（把 AW 判定包装成 AgentReceipt）

```jsonc
// 用 obsigna SDK 签名的 AgentReceipt，包装 AW 的验证结果
{
  "schema": "agent-receipt/v0.3.0",
  "issuer": {
    "id": "agent-workbench",
    "type": "verification-engine",
    "name": "Agent Workbench",
    "runtime": { "agent_id": "<被验证的agent>", "agent_type": "claude-code" }
  },
  "principal": { "id": "<human>", "type": "user" },
  "action": {
    "kind": "verification",
    "target": { "system": "agent-workbench/verification", "resource": "<workspace displayId>" }
  },
  "risk": "low",                                  // 由契约推断
  "outcome": "success",                            // VERIFIED→success, FAILED→failure, INSUFFICIENT→pending
  // AW 的专有字段全部进 passthrough，签名时保留：
  "aw": {
    "receiptDigest": "<sha256>",
    "overallVerdict": "VERIFIED",
    "contractDigest": "<sha256>",
    "subjectDigest": "<sha256>",
    "criterionResults": [/* ... */],
    "decisionTrace": [/* ... */],
    "unresolvedItems": []
  }
}
```

要点：
- AW 的 `receiptDigest`（SHA-256 规范 JSON）保留为 `aw.receiptDigest`——它证明"AW 这份判定内容自洽且未被改动"。
- obsigna 的 Ed25519 签名证明"这个 issuer（Agent Workbench 验证引擎）确实产出了这份判定"。
- 两层含义分开：**AW digest = 内容完整性；obsigna 签名 = 出品方真实性**。

## 可行性评估

| 项 | 成本 | 说明 |
|---|---|---|
| 字段映射 | 低 | AW result → issuer/action/outcome，一个纯函数即可 |
| obsigna SDK 引入 | 中 | 装 `@obsigna/sdk-ts`，Ed25519 签名一次密钥管理（私钥放哪是关键问题） |
| 密钥管理 | **高（最大难点）** | obsigna 用 daemon 持有私钥、链外签名。AW 若不自建 daemon，私钥放桌面端有被提取风险——这是要做的最重决策 |
| 测试 | 中 | 单测覆盖映射 + 签名验证往返；可选接入 obsigna 的 conformance 向量 |

## 建议

1. **短期**：AW 保持原生 `VerificationReceipt`（已能导出 JSON/MD，够用），obsigna 兼容作为**可插拔输出格式**，不绑定。
2. **中期**：做 wrapper 映射层（纯函数，无签名），先把"AW 判定能表达为 AgentReceipt 字段"这件事验证——不引入私钥。
3. **长期/是否做**：签名 + daemon 是真正的投入，取决于"谁会为签名回执付钱"的市场验证。**在付费假设验证前，不值得先做签名。**
