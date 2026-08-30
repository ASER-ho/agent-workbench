#!/usr/bin/env node
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// scripts/aw-cli.mts
var import_node_fs8 = require("node:fs");
var import_node_path9 = require("node:path");

// src/engine/controlled-verification-manager.ts
var import_node_child_process4 = require("node:child_process");
var import_node_crypto5 = require("node:crypto");
var import_node_path7 = require("node:path");

// src/shared/evaluation-policy-v1.ts
var EVALUATION_POLICY_VERSION = "r2b1-v1";
var EVAL_RULES = {
  DISABLED: "EVAL_V1_DISABLED",
  UNSUPPORTED: "EVAL_V1_UNSUPPORTED",
  ANY_FAIL: "EVAL_V1_ANY_FAIL",
  PASS_WITHOUT_FAIL: "EVAL_V1_PASS_WITHOUT_FAIL",
  NO_VALID_EVIDENCE: "EVAL_V1_NO_VALID_EVIDENCE"
};
function evaluateByPolicyV1(params) {
  if (!params.enabled) {
    return { verdict: "NOT_EVALUATED", ruleId: EVAL_RULES.DISABLED, passCount: 0, failCount: 0, unknownCount: 0 };
  }
  if (!params.supported) {
    return { verdict: "NOT_EVALUATED", ruleId: EVAL_RULES.UNSUPPORTED, passCount: 0, failCount: 0, unknownCount: 0 };
  }
  const passCount = params.statuses.filter((s) => s === "PASS").length;
  const failCount = params.statuses.filter((s) => s === "FAIL").length;
  const unknownCount = params.statuses.filter((s) => s === "UNKNOWN").length;
  if (failCount > 0) {
    return { verdict: "FAILED", ruleId: EVAL_RULES.ANY_FAIL, passCount, failCount, unknownCount };
  }
  if (passCount > 0) {
    return { verdict: "VERIFIED", ruleId: EVAL_RULES.PASS_WITHOUT_FAIL, passCount, failCount, unknownCount };
  }
  return { verdict: "INSUFFICIENT_EVIDENCE", ruleId: EVAL_RULES.NO_VALID_EVIDENCE, passCount, failCount, unknownCount };
}

// src/shared/evidence-freshness-policy-v1.ts
var EVIDENCE_FRESHNESS_POLICY_ID = "evidence-freshness-v1";
var FRESHNESS_RULES = {
  NO_EVALUATION_TIME: "EVAL_V1_NO_EVALUATION_TIME",
  NO_FRESHNESS_POLICY: "EVAL_V1_NO_FRESHNESS_POLICY"
};
function isValidIsoTimestamp(value) {
  if (typeof value !== "string" || value.length === 0) {
    return false;
  }
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) {
    return false;
  }
  return Date.parse(new Date(parsed).toISOString()) === parsed;
}
function isEvidenceFreshnessPolicy(value) {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const policy = value;
  return policy.policyId === EVIDENCE_FRESHNESS_POLICY_ID && typeof policy.maxAgeMs === "number" && Number.isFinite(policy.maxAgeMs) && policy.maxAgeMs >= 0;
}
function classifyFreshness(params) {
  const { observedAt, evaluationAsOf, maxAgeMs } = params;
  if (observedAt === void 0 || !isValidIsoTimestamp(observedAt)) {
    return "INVALID_FRESHNESS_METADATA";
  }
  if (evaluationAsOf === void 0 || !isValidIsoTimestamp(evaluationAsOf)) {
    return "INVALID_FRESHNESS_METADATA";
  }
  const observedMs = Date.parse(observedAt);
  const asOfMs = Date.parse(evaluationAsOf);
  if (observedMs > asOfMs) {
    return "FUTURE_EVIDENCE";
  }
  if (asOfMs - observedMs > maxAgeMs) {
    return "STALE_EVIDENCE";
  }
  return null;
}

// src/shared/criterion-evaluator.ts
function normalizeEvidence(criterionId, evidence, digests) {
  const retained = evidence.filter(
    (item) => item.valid === true && item.criterionId === criterionId && item.policyDigest !== void 0 && item.policyDigest === digests.policyDigest && item.subjectDigest !== void 0 && item.subjectDigest === digests.subjectDigest
  ).slice().sort((a, b) => a.evidenceId < b.evidenceId ? -1 : a.evidenceId > b.evidenceId ? 1 : 0);
  return { retained, excluded: evidence.length - retained.length };
}
function hasCompleteBinding(request) {
  return request.policyDigest !== void 0 && request.subjectDigest !== void 0;
}
function buildDecisionTrace(params) {
  const f = params.freshnessExclusions ?? { invalid: 0, future: 0, stale: 0 };
  return [
    `policy:${EVALUATION_POLICY_VERSION}`,
    `criterion:${params.criterionId}`,
    `valid-evidence:pass=${params.passCount},fail=${params.failCount},unknown=${params.unknownCount}`,
    `excluded:${params.excluded}`,
    `freshness-excluded:invalid=${f.invalid},future=${f.future},stale=${f.stale}`,
    `rule:${params.ruleId}`,
    `verdict:${params.verdict}`
  ];
}
function notEvaluatedResult(request, ruleId) {
  return {
    criterionId: request.criterionId,
    verdict: "NOT_EVALUATED",
    policyVersion: "r2b1-v1",
    ruleId,
    decisionTrace: buildDecisionTrace({
      criterionId: request.criterionId,
      ruleId,
      verdict: "NOT_EVALUATED",
      passCount: 0,
      failCount: 0,
      unknownCount: 0,
      excluded: 0
    })
  };
}
function insufficientResult(request, ruleId, excluded) {
  return {
    criterionId: request.criterionId,
    verdict: "INSUFFICIENT_EVIDENCE",
    policyVersion: "r2b1-v1",
    ruleId,
    decisionTrace: buildDecisionTrace({
      criterionId: request.criterionId,
      ruleId,
      verdict: "INSUFFICIENT_EVIDENCE",
      passCount: 0,
      failCount: 0,
      unknownCount: 0,
      excluded
    })
  };
}
function filterByFreshness(evidence, evaluationAsOf, maxAgeMs) {
  const excluded = { invalid: 0, future: 0, stale: 0 };
  const fresh = [];
  for (const item of evidence) {
    const reason = classifyFreshness({ observedAt: item.observedAt, evaluationAsOf, maxAgeMs });
    if (reason === null) {
      fresh.push(item);
    } else if (reason === "INVALID_FRESHNESS_METADATA") {
      excluded.invalid += 1;
    } else if (reason === "FUTURE_EVIDENCE") {
      excluded.future += 1;
    } else {
      excluded.stale += 1;
    }
  }
  return { fresh, excluded };
}
function evaluateCriterion(request) {
  if (!request.enabled) {
    return notEvaluatedResult(request, "EVAL_V1_DISABLED");
  }
  if (!request.supported) {
    return notEvaluatedResult(request, "EVAL_V1_UNSUPPORTED");
  }
  if (!hasCompleteBinding(request)) {
    return insufficientResult(request, "EVAL_V1_NO_VALID_EVIDENCE", request.evidence.length);
  }
  if (request.evaluationAsOf === void 0 || !isValidIsoTimestamp(request.evaluationAsOf)) {
    return insufficientResult(request, FRESHNESS_RULES.NO_EVALUATION_TIME, request.evidence.length);
  }
  if (!isEvidenceFreshnessPolicy(request.freshnessPolicy)) {
    return insufficientResult(request, FRESHNESS_RULES.NO_FRESHNESS_POLICY, request.evidence.length);
  }
  const { retained, excluded } = normalizeEvidence(request.criterionId, request.evidence, {
    policyDigest: request.policyDigest,
    subjectDigest: request.subjectDigest
  });
  const { fresh, excluded: freshnessExcluded } = filterByFreshness(
    retained,
    request.evaluationAsOf,
    request.freshnessPolicy.maxAgeMs
  );
  const statuses = fresh.map((item) => item.status);
  const policyResult = evaluateByPolicyV1({
    enabled: request.enabled,
    supported: request.supported,
    statuses
  });
  const decisionTrace = buildDecisionTrace({
    criterionId: request.criterionId,
    ruleId: policyResult.ruleId,
    verdict: policyResult.verdict,
    passCount: policyResult.passCount,
    failCount: policyResult.failCount,
    unknownCount: policyResult.unknownCount,
    excluded,
    freshnessExclusions: freshnessExcluded
  });
  return {
    criterionId: request.criterionId,
    verdict: policyResult.verdict,
    policyVersion: "r2b1-v1",
    ruleId: policyResult.ruleId,
    decisionTrace
  };
}

// src/shared/verification-recipe-types.ts
var CONTROL_RE = new RegExp(
  `[${String.fromCharCode(0)}-${String.fromCharCode(31)}${String.fromCharCode(127)}]`
);
var DRIVE_RE = /^[A-Za-z]:/;
var UNC_OR_DEVICE_RE = /^(?:\\\\|\/\/|\\[?.]\\)/;
var ALLOWED_TEST_EXTENSIONS = /* @__PURE__ */ new Set([".js", ".mjs", ".cjs"]);
var DEFAULT_TIMEOUT_MS = 3e4;
var MAX_TIMEOUT_MS = 6e4;
function isPlainRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function validateTestPath(value) {
  if (typeof value !== "string" || value.trim().length === 0) {
    return { ok: false, reason: "testPath must be a non-empty relative path" };
  }
  const input = value.trim();
  if (CONTROL_RE.test(input)) return { ok: false, reason: "testPath contains control characters" };
  if (input.startsWith("/") || input.startsWith("\\")) return { ok: false, reason: "testPath must be relative" };
  if (input.endsWith("/") || input.endsWith("\\")) return { ok: false, reason: "testPath must not end with a separator" };
  if (DRIVE_RE.test(input) || UNC_OR_DEVICE_RE.test(input)) return { ok: false, reason: "testPath must be workspace-relative" };
  const segments = input.split(/[\\/]/);
  if (segments.some((segment) => segment.length === 0 || segment === "." || segment === "..")) {
    return { ok: false, reason: "testPath contains an empty, dot, or traversal segment" };
  }
  const normalized = segments.join("/");
  const lastSegment = normalized.slice(normalized.lastIndexOf("/") + 1);
  const dot = lastSegment.lastIndexOf(".");
  const extension = dot > 0 ? lastSegment.slice(dot) : "";
  if (!ALLOWED_TEST_EXTENSIONS.has(extension.toLocaleLowerCase("en-US"))) {
    return { ok: false, reason: "testPath extension must be one of .js, .mjs, .cjs" };
  }
  return { ok: true, value: normalized };
}
function validateTimeoutMs(value) {
  if (value === void 0) return { ok: true, value: DEFAULT_TIMEOUT_MS };
  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
    return { ok: false, reason: "timeoutMs must be a positive integer" };
  }
  if (value > MAX_TIMEOUT_MS) return { ok: false, reason: "timeoutMs must be at most 60000" };
  return { ok: true, value };
}
function validateNodeTestRecipe(input) {
  if (!isPlainRecord(input)) return { ok: false, reason: "recipe must be an object" };
  if (input["recipeType"] !== "node-test-v1") return { ok: false, reason: 'recipeType must be exactly "node-test-v1"' };
  if (input["expectedWorkspaceMutation"] !== false) {
    return { ok: false, reason: "expectedWorkspaceMutation must be exactly false" };
  }
  const testPath = validateTestPath(input["testPath"]);
  if (!testPath.ok) return testPath;
  const timeoutMs = validateTimeoutMs(input["timeoutMs"]);
  if (!timeoutMs.ok) return timeoutMs;
  return {
    ok: true,
    recipe: {
      recipeType: "node-test-v1",
      testPath: testPath.value,
      timeoutMs: timeoutMs.value,
      expectedWorkspaceMutation: false
    }
  };
}

// src/shared/verification-validation.ts
var CONTROL_RE2 = /[\u0000-\u001f\u007f]/;
var DRIVE_RE2 = /^[A-Za-z]:/;
var DEVICE_OR_UNC_RE = /^(?:\\\\|\/\/|\\[?.]\\)/;
var SECRET_SHAPE_RE = /\b(?:sk-[A-Za-z0-9_-]{8,}|ghp_[A-Za-z0-9_-]{8,}|github_pat_[A-Za-z0-9_-]{8,}|xox[baprs]-[A-Za-z0-9_-]{8,}|Bearer\s+[A-Za-z0-9._~+/-]{8,})\b/i;
function objectRecord(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`${label} must be an object`);
  return value;
}
function onlyKeys(record, keys, label) {
  const allowed = new Set(keys);
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) throw new Error(`${label} contains forbidden field: ${key}`);
  }
}
function boundedText(value, label, max) {
  if (typeof value !== "string") throw new Error(`${label} must be a string`);
  const text = value.trim();
  if (!text || text.length > max || CONTROL_RE2.test(text)) throw new Error(`${label} is invalid`);
  if (SECRET_SHAPE_RE.test(text)) throw new Error(`${label} contains credential-shaped content`);
  return text;
}
function normalizeVerificationPath(value) {
  if (typeof value !== "string") throw new Error("verification path must be a string");
  const input = value.trim();
  if (!input || input.startsWith("/") || input.endsWith("/") || input.endsWith("\\") || DRIVE_RE2.test(input) || DEVICE_OR_UNC_RE.test(input)) {
    throw new Error("verification path must be workspace-relative");
  }
  const parts = input.split(/[\\/]/);
  if (parts.some((part) => !part || part === "." || part === ".." || CONTROL_RE2.test(part))) {
    throw new Error("verification path contains an empty, dot, traversal, or control segment");
  }
  const normalized = parts.join("/");
  if (normalized.length > 240) throw new Error("verification path is too long");
  return normalized;
}
function pathList(value, label, allowEmpty) {
  if (!Array.isArray(value) || !allowEmpty && value.length === 0 || value.length > 64) {
    throw new Error(`${label} must contain ${allowEmpty ? "0-64" : "1-64"} paths`);
  }
  const normalized = value.map(normalizeVerificationPath);
  const seen = /* @__PURE__ */ new Set();
  for (const path of normalized) {
    const folded = path.toLocaleLowerCase("en-US");
    if (seen.has(folded)) throw new Error(`${label} contains duplicate Windows paths`);
    seen.add(folded);
  }
  return normalized;
}
function textList(value, label) {
  if (!Array.isArray(value) || value.length === 0 || value.length > 32) throw new Error(`${label} must contain 1-32 items`);
  return value.map((item, index) => boundedText(item, `${label}[${index}]`, 500));
}
function validateVerificationContract(value) {
  const record = objectRecord(value, "verification contract");
  onlyKeys(record, ["title", "goal", "allowedPaths", "forbiddenPaths", "acceptanceCriteria", "knownRisks"], "verification contract");
  return {
    title: boundedText(record.title, "title", 120),
    goal: boundedText(record.goal, "goal", 2e3),
    allowedPaths: pathList(record.allowedPaths, "allowedPaths", false),
    forbiddenPaths: pathList(record.forbiddenPaths, "forbiddenPaths", true),
    acceptanceCriteria: textList(record.acceptanceCriteria, "acceptanceCriteria"),
    knownRisks: textList(record.knownRisks, "knownRisks")
  };
}
function pathRuleMatches(path, rule) {
  const candidate = path.toLocaleLowerCase("en-US");
  const boundary = rule.toLocaleLowerCase("en-US");
  return candidate === boundary || candidate.startsWith(`${boundary}/`);
}
function classifyVerificationPath(path, contract) {
  const normalized = normalizeVerificationPath(path);
  if (contract.forbiddenPaths.some((rule) => pathRuleMatches(normalized, rule))) return "forbidden";
  if (contract.allowedPaths.some((rule) => pathRuleMatches(normalized, rule))) return "allowed";
  return "outsideScope";
}
function buildPlainLanguageReceipt(input) {
  const scopeProblem = input.forbiddenCount > 0 || input.outsideScopeCount > 0;
  const confirmed = input.gitRead ? `\u5DF2\u8BFB\u53D6 Git \u4FEE\u6539\u72B6\u6001\u5E76\u68C0\u67E5 ${input.changedCount} \u4E2A\u4FEE\u6539\u8DEF\u5F84\u3002${input.scopeCompliant ? "\u5F53\u524D\u4FEE\u6539\u8303\u56F4\u7B26\u5408\u5951\u7EA6\u3002" : `\u53D1\u73B0 ${input.forbiddenCount} \u4E2A\u7981\u6B62\u8303\u56F4\u8DEF\u5F84\u548C ${input.outsideScopeCount} \u4E2A\u8303\u56F4\u5916\u8DEF\u5F84\u3002`}${input.truncated ? " Diff \u6458\u8981\u5DF2\u622A\u65AD\uFF0C\u53EA\u4EE3\u8868\u88AB\u4FDD\u7559\u7684\u524D\u7F00\uFF0C\u4E0D\u4EE3\u8868\u5B8C\u6574\u4ED3\u5E93 Diff\u3002" : ""}` : "Git \u4FEE\u6539\u5C1A\u672A\u6210\u529F\u8BFB\u53D6\u3002";
  return {
    functionalVerificationPerformed: false,
    sections: [
      { id: "result", title: "\u7ED3\u679C", content: "\u8FD8\u4E0D\u80FD\u786E\u8BA4\u4EFB\u52A1\u5DF2\u7ECF\u5B8C\u6210" },
      {
        id: "handoff",
        title: "\u73B0\u5728\u80FD\u4E0D\u80FD\u4EA4\u63A5",
        content: scopeProblem ? "\u4E0D\u80FD\u4F5C\u4E3A\u5DF2\u5B8C\u6210\u7ED3\u679C\u4EA4\u63A5\uFF1B\u9700\u8981\u5148\u5904\u7406\u7981\u6B62\u8303\u56F4\u6216\u8303\u56F4\u5916\u4FEE\u6539\u3002" : "\u53EF\u4EE5\u4EA4\u7ED9\u9A8C\u8BC1\u4EBA\u5458\u7EE7\u7EED\u68C0\u67E5\uFF0C\u4F46\u4E0D\u80FD\u4F5C\u4E3A\u5DF2\u5B8C\u6210\u7ED3\u679C\u4EA4\u4ED8\u3002"
      },
      {
        id: "why",
        title: "\u4E3A\u4EC0\u4E48",
        content: input.gitRead ? `${input.scopeCompliant ? "\u6587\u4EF6\u4FEE\u6539\u8303\u56F4\u5DF2\u7ECF\u68C0\u67E5\u3002" : "\u6587\u4EF6\u4FEE\u6539\u8303\u56F4\u5B58\u5728\u95EE\u9898\u3002"}\u5C1A\u672A\u8FD0\u884C\u529F\u80FD\u9A8C\u8BC1\u547D\u4EE4\u3002` : "Git \u4FEE\u6539\u672A\u80FD\u8BFB\u53D6\uFF0C\u800C\u4E14\u5C1A\u672A\u8FD0\u884C\u529F\u80FD\u9A8C\u8BC1\u547D\u4EE4\u3002"
      },
      { id: "confirmed", title: "\u5DF2\u7ECF\u786E\u8BA4\u4E86\u4EC0\u4E48", content: confirmed },
      { id: "unconfirmed", title: "\u8FD8\u6709\u4EC0\u4E48\u6CA1\u786E\u8BA4", content: "\u4EE3\u7801\u529F\u80FD\u662F\u5426\u6B63\u786E\u3001\u9A8C\u6536\u6807\u51C6\u662F\u5426\u6EE1\u8DB3\u3001\u6D4B\u8BD5\u662F\u5426\u901A\u8FC7\uFF0C\u5747\u672A\u786E\u8BA4\u3002" },
      { id: "next", title: "\u4E0B\u4E00\u6B65\u505A\u4EC0\u4E48", content: scopeProblem ? "\u5148\u5BA1\u67E5\u5E76\u5904\u7406\u8303\u56F4\u95EE\u9898\uFF0C\u518D\u51C6\u5907\u53D7\u63A7\u9A8C\u8BC1\u547D\u4EE4\u3002" : "\u5BA1\u67E5\u5F53\u524D\u4FEE\u6539\uFF0C\u518D\u51C6\u5907\u5E76\u8FD0\u884C\u4E00\u6761\u53D7\u63A7\u9A8C\u8BC1\u547D\u4EE4\u3002" }
    ]
  };
}

// src/shared/controlled-verification-execution-types.ts
var CONTROLLED_VERIFICATION_CONFIRMATION_TTL_MS = 5 * 60 * 1e3;
var CONTROLLED_VERIFICATION_DEFAULT_TIMEOUT_MS = 3e4;
var CONTROLLED_VERIFICATION_FRESHNESS_MAX_AGE_MS = 5 * 60 * 1e3;
var CONTROLLED_VERIFICATION_ENV_PROFILE = "allowlist-v1";
var CONTROLLED_VERIFICATION_CRITERION_ID = "C-FUNCTIONAL-VERIFIED";
var CONTROLLED_VERIFICATION_ISOLATION_LEVELS = [
  "PROCESS_BOUNDARY_ONLY",
  "NO_FILESYSTEM_SANDBOX",
  "NETWORK_NOT_ENFORCED",
  "ALLOWLISTED_ENVIRONMENT",
  "WORKSPACE_FIXED_CWD"
];

// src/utils/evidence-digest.ts
var import_node_crypto = require("node:crypto");
function canonicalStringify(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(",")}]`;
  }
  const record = value;
  const keys = Object.keys(record).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalStringify(record[key])}`).join(",")}}`;
}
function sha256Utf8(text) {
  return (0, import_node_crypto.createHash)("sha256").update(text, "utf8").digest("hex");
}
var POLICY_DIGEST_PREFIX = "aw-policy-digest-v1\0";
function digestPolicyDescriptor(policy) {
  const content = { policyVersion: policy.policyVersion, evaluatorRuleSet: policy.evaluatorRuleSet };
  return sha256Utf8(POLICY_DIGEST_PREFIX + canonicalStringify(content));
}

// src/engine/verification-safe-path.ts
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var DRIVE_RE3 = /^[A-Za-z]:/;
var UNC_OR_DEVICE_RE2 = /^(?:\\\\|\/\/|\\[?.]\\)/;
function fold(value) {
  return process.platform === "win32" ? value.toLocaleLowerCase("en-US") : value;
}
function isWithinRoot(canonical, root) {
  const rel = (0, import_node_path.relative)(fold(root), fold(canonical));
  return rel === "" || !rel.startsWith("..") && !(0, import_node_path.isAbsolute)(rel);
}
function resolveSafeTestTarget(workspaceRoot, relativeTarget) {
  const root = safeCanonicalDirectory(workspaceRoot);
  if (!root) return { ok: false, reason: "workspace root is unavailable" };
  if (!relativeTarget || (0, import_node_path.isAbsolute)(relativeTarget) || DRIVE_RE3.test(relativeTarget) || UNC_OR_DEVICE_RE2.test(relativeTarget)) {
    return { ok: false, reason: "test path must be workspace-relative" };
  }
  const parts = relativeTarget.split(/[\\/]/);
  if (parts.some((part) => !part || part === "." || part === "..")) {
    return { ok: false, reason: "test path contains an empty, dot, or traversal segment" };
  }
  let current2 = root;
  for (let index = 0; index < parts.length; index += 1) {
    current2 = (0, import_node_path.join)(current2, parts[index]);
    let stats;
    try {
      stats = (0, import_node_fs.lstatSync)(current2);
    } catch {
      return { ok: false, reason: "test path does not resolve" };
    }
    if (stats.isSymbolicLink()) return { ok: false, reason: "test path traverses a symlink or reparse point" };
    if (index === parts.length - 1) {
      if (!stats.isFile()) return { ok: false, reason: "test target is not a regular file" };
      let canonical;
      try {
        canonical = import_node_fs.realpathSync.native(current2);
      } catch {
        return { ok: false, reason: "test target realpath is unavailable" };
      }
      if (!isWithinRoot(canonical, root)) return { ok: false, reason: "test target escapes the workspace root" };
      if (!isPlainFile(canonical)) return { ok: false, reason: "test target is not a regular file" };
      return { ok: true, canonical };
    }
  }
  return { ok: false, reason: "test target could not be resolved" };
}
function safeCanonicalDirectory(value) {
  if (!value || !(0, import_node_path.isAbsolute)(value) || UNC_OR_DEVICE_RE2.test(value)) return null;
  try {
    return import_node_fs.realpathSync.native((0, import_node_path.resolve)(value));
  } catch {
    return null;
  }
}
function isPlainFile(canonical) {
  try {
    return (0, import_node_fs.lstatSync)(canonical).isFile();
  } catch {
    return false;
  }
}

// src/engine/controlled-action.ts
function sanitizeForShare(input) {
  let value = String(input ?? "");
  const redactions = /* @__PURE__ */ new Set();
  const replace = (pattern, replacement, category) => {
    if (pattern.test(value)) {
      redactions.add(category);
      pattern.lastIndex = 0;
      value = value.replace(pattern, replacement);
    }
  };
  replace(/\b(?:SecretStore|ANTHROPIC_[A-Z_]+|sk-[A-Za-z0-9_-]{16,}|(?:api[_-]?key|token|secret|authorization)\s*[:=]\s*\S+)/gi, "[REDACTED_SECRET]", "secret");
  replace(/\b(?:USERNAME|USERPROFILE|USER|COMPUTERNAME)\s*=\s*[^\s]+/gi, "[REDACTED_USER]", "username");
  replace(/[A-Za-z]:[\\/][^\s]+/g, "[REDACTED_PATH]", "absolute_path");
  replace(/\\\\[^\\\s]+\\[^\s]*/g, "[REDACTED_PATH]", "absolute_path");
  replace(/(^|[\s("'])\/(?:[^/\s]+\/)*[^/\s]+/gm, "$1[REDACTED_PATH]", "absolute_path");
  return { value, redactions: [...redactions] };
}

// src/engine/git-verification.ts
var import_node_child_process = require("node:child_process");
var import_node_crypto2 = require("node:crypto");
var import_node_fs2 = require("node:fs");
var import_node_path2 = require("node:path");
var CONTROL_RE3 = /[\u0000-\u001f\u007f]/g;
var SECRET_RE = /\b(?:sk-[A-Za-z0-9_-]{8,}|ghp_[A-Za-z0-9_-]{8,}|github_pat_[A-Za-z0-9_-]{8,}|xox[baprs]-[A-Za-z0-9_-]{8,}|(?:api[_-]?key|token|secret|authorization)\s*[:=]\s*\S+)/gi;
var ABSOLUTE_RE = /(?:[A-Za-z]:[\\/][^\s]+|\\\\[^\\\s]+\\[^\s]*)/g;
var COMMON_ARGS = [
  "--no-pager",
  "-c",
  "color.ui=false",
  "-c",
  "core.quotepath=false",
  "-c",
  "core.pager=false",
  "-c",
  "core.fsmonitor=false",
  "-c",
  "core.hooksPath=NUL",
  "-c",
  "core.attributesFile=NUL",
  "-c",
  "core.excludesFile=NUL",
  "-c",
  "diff.external=",
  "-c",
  "interactive.diffFilter="
];
function sanitizeGitError(input) {
  return String(input ?? "").replace(SECRET_RE, "[REDACTED_SECRET]").replace(ABSOLUTE_RE, "[REDACTED_PATH]").replace(CONTROL_RE3, " ").trim().slice(0, 1e3) || "Git operation failed";
}
function trustedLocalExecutable(candidate) {
  const raw = String(candidate ?? "").trim().replace(/^|$/g, "");
  if (!(0, import_node_path2.isAbsolute)(raw) || !/^[A-Za-z]:[\\/]/.test(raw) || /^(?:\\\\|\\[?.]\\)/.test(raw)) return null;
  if ((0, import_node_path2.basename)(raw).toLocaleLowerCase("en-US") !== "git.exe") return null;
  try {
    const canonical = import_node_fs2.realpathSync.native((0, import_node_path2.resolve)(raw));
    if (!(0, import_node_fs2.existsSync)(canonical) || !(0, import_node_fs2.statSync)(canonical).isFile()) return null;
    if (!/^[A-Za-z]:[\\/]/.test(canonical) || /^(?:\\\\|\\[?.]\\)/.test(canonical)) return null;
    return canonical;
  } catch {
    return null;
  }
}
function resolveTrustedGitExecutable(candidates) {
  for (const candidate of candidates) {
    const trusted = trustedLocalExecutable(candidate);
    if (trusted) return trusted;
  }
  throw new Error("Trusted absolute git.exe is unavailable");
}
function strictDecoder(label) {
  try {
    return new TextDecoder(label, { fatal: true });
  } catch {
    return null;
  }
}
function decodeWhereOutputCandidates(buffer) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const attempts = [];
  const gbk = strictDecoder("gbk");
  if (gbk) {
    try {
      attempts.push(gbk.decode(buffer));
    } catch {
    }
  }
  const utf8 = strictDecoder("utf-8");
  if (utf8) {
    try {
      attempts.push(utf8.decode(buffer));
    } catch {
    }
  }
  for (const text of attempts) {
    for (const line of text.split(/\r?\n/)) {
      const t = line.trim();
      if (!t || seen.has(t)) continue;
      seen.add(t);
      out.push(t);
    }
  }
  return out;
}
function resolveWhereGitExecutable() {
  const systemRoot = process.env["SystemRoot"] ?? process.env["WINDIR"] ?? "C:\\Windows";
  const wherePath = (0, import_node_path2.join)(systemRoot, "System32", "where.exe");
  if (!(0, import_node_fs2.existsSync)(wherePath)) return null;
  const located = (0, import_node_child_process.spawnSync)(wherePath, ["git.exe"], {
    shell: false,
    windowsHide: true,
    encoding: "buffer",
    timeout: 3e3,
    maxBuffer: 32 * 1024,
    env: { SystemRoot: systemRoot, WINDIR: systemRoot, PATH: process.env["PATH"] }
  });
  if (located.status !== 0) return null;
  for (const candidate of decodeWhereOutputCandidates(located.stdout)) {
    const trusted = trustedLocalExecutable(candidate);
    if (trusted) return trusted;
  }
  return null;
}
function discoverTrustedGitExecutable() {
  const candidates = [];
  if (process.env["AGENT_WORKBENCH_E2E"] === "1" && process.env["AGENT_WORKBENCH_E2E_GIT_EXECUTABLE"]) {
    candidates.push(process.env["AGENT_WORKBENCH_E2E_GIT_EXECUTABLE"]);
  }
  const programFiles = process.env["ProgramFiles"];
  const localAppData = process.env["LOCALAPPDATA"];
  if (programFiles) candidates.push((0, import_node_path2.join)(programFiles, "Git", "cmd", "git.exe"), (0, import_node_path2.join)(programFiles, "Git", "bin", "git.exe"));
  if (localAppData) candidates.push((0, import_node_path2.join)(localAppData, "Programs", "Git", "cmd", "git.exe"));
  const viaWhere = resolveWhereGitExecutable();
  if (viaWhere) candidates.push(viaWhere);
  return resolveTrustedGitExecutable(candidates);
}
function safeGitEnv() {
  const systemRoot = process.env["SystemRoot"] ?? process.env["WINDIR"] ?? "C:\\Windows";
  return {
    SystemRoot: systemRoot,
    WINDIR: systemRoot,
    TEMP: process.env["TEMP"],
    TMP: process.env["TMP"],
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: "NUL",
    GIT_CONFIG_COUNT: "0",
    GIT_OPTIONAL_LOCKS: "0",
    GIT_TERMINAL_PROMPT: "0",
    GIT_PAGER: "cat",
    PAGER: "cat",
    LC_ALL: "C",
    LANG: "C"
  };
}
function runGit(executable, cwd, args, limitBytes, timeoutMs) {
  return new Promise((resolveRun, rejectRun) => {
    const child = (0, import_node_child_process.spawn)(executable, [...COMMON_ARGS, ...args], {
      cwd,
      shell: false,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
      env: safeGitEnv()
    });
    const stdout = [];
    const stderr = [];
    let stdoutBytes = 0;
    let stderrBytes = 0;
    let truncated = false;
    let timedOut = false;
    const append = (target, chunk, isStdout) => {
      const current2 = isStdout ? stdoutBytes : stderrBytes;
      const limit = isStdout ? limitBytes : 16 * 1024;
      const room = Math.max(0, limit - current2);
      if (room) target.push(chunk.subarray(0, room));
      if (isStdout) stdoutBytes += Math.min(chunk.length, room);
      else stderrBytes += Math.min(chunk.length, room);
      if (chunk.length > room) truncated = true;
    };
    child.stdout.on("data", (chunk) => append(stdout, Buffer.from(chunk), true));
    child.stderr.on("data", (chunk) => append(stderr, Buffer.from(chunk), false));
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill();
      } catch {
      }
    }, timeoutMs);
    child.once("error", (error) => {
      clearTimeout(timer);
      rejectRun(new Error(sanitizeGitError(error.message)));
    });
    child.once("exit", (code) => {
      clearTimeout(timer);
      const result = { stdout: Buffer.concat(stdout), stderr: Buffer.concat(stderr), truncated, exitCode: code ?? -1 };
      if (timedOut) rejectRun(new Error("Git operation timed out"));
      else resolveRun(result);
    });
  });
}
function parsePorcelainV1Z(raw) {
  const fields = raw.split("\0");
  const result = [];
  for (let i = 0; i < fields.length; i += 1) {
    const field = fields[i];
    if (!field) continue;
    if (field.length < 4) throw new Error("Git status output is malformed");
    const index = field[0];
    const worktree = field[1];
    const path = field.slice(3);
    if ((index === "R" || index === "C") && i + 1 < fields.length) {
      result.push({ index, worktree, path, oldPath: fields[++i] });
    } else {
      result.push({ index, worktree, path });
    }
  }
  return result;
}
function changeType(entry) {
  const code = entry.index === "?" ? entry.worktree : `${entry.index}${entry.worktree}`;
  if (entry.index === "R" || entry.worktree === "R") return "renamed";
  if (entry.index === "C" || entry.worktree === "C") return "copied";
  if (code.includes("D")) return "deleted";
  if (code.includes("A") || entry.index === "?") return "added";
  if (code.includes("M")) return "modified";
  if (/[U]/.test(code) || code === "AA" || code === "DD") return "unmerged";
  return "unknown";
}
function changeStates(entry) {
  if (entry.index === "?" && entry.worktree === "?") return ["untracked"];
  const states = [];
  if (entry.index !== " " && entry.index !== "?") states.push("staged");
  if (entry.worktree !== " " && entry.worktree !== "?") states.push("unstaged");
  return states;
}
function aggregateClassification(classes) {
  if (classes.includes("forbidden")) return "forbidden";
  if (classes.includes("outsideScope")) return "outsideScope";
  return "allowed";
}
function safeRelativePath(value) {
  const normalized = normalizeVerificationPath(value.replace(CONTROL_RE3, "_"));
  return normalized.replace(SECRET_RE, "[REDACTED_SECRET]");
}
function displayLabel(value) {
  return value.replace(SECRET_RE, "[REDACTED_SECRET]").replace(CONTROL_RE3, "").trim().slice(0, 64) || "repository";
}
var GitVerificationService = class {
  gitExecutable;
  diffLimitBytes;
  timeoutMs;
  constructor(options = {}) {
    this.gitExecutable = options.gitExecutable ? resolveTrustedGitExecutable([options.gitExecutable]) : discoverTrustedGitExecutable();
    this.diffLimitBytes = Math.max(64, Math.min(4 * 1024 * 1024, options.diffLimitBytes ?? 512 * 1024));
    this.timeoutMs = Math.max(1e3, Math.min(3e4, options.timeoutMs ?? 1e4));
  }
  async inspect(workspaceRoot, input) {
    const contract = validateVerificationContract(input);
    const selectedRoot = this.canonicalDirectory(workspaceRoot);
    const rootResult = await runGit(this.gitExecutable, selectedRoot, ["rev-parse", "--show-toplevel"], 16 * 1024, this.timeoutMs);
    if (rootResult.exitCode !== 0 || rootResult.truncated) throw new Error("Selected directory is not a Git repository");
    const reportedRoot = rootResult.stdout.toString("utf8").trim();
    let canonicalReported;
    try {
      canonicalReported = import_node_fs2.realpathSync.native((0, import_node_path2.resolve)(reportedRoot));
    } catch {
      throw new Error("Git repository root is unavailable");
    }
    const fold3 = (value) => process.platform === "win32" ? value.toLocaleLowerCase("en-US") : value;
    if (fold3(canonicalReported) !== fold3(selectedRoot)) throw new Error("Selected directory must be the Git repository root");
    const [status, unstagedDiff, stagedDiff, branchResult, headResult] = await Promise.all([
      runGit(this.gitExecutable, selectedRoot, ["status", "--porcelain=v1", "-z", "--untracked-files=all"], 4 * 1024 * 1024, this.timeoutMs),
      runGit(this.gitExecutable, selectedRoot, ["diff", "--no-ext-diff", "--no-textconv", "--binary", "--no-color", "--"], this.diffLimitBytes, this.timeoutMs),
      runGit(this.gitExecutable, selectedRoot, ["diff", "--cached", "--no-ext-diff", "--no-textconv", "--binary", "--no-color", "--"], this.diffLimitBytes, this.timeoutMs),
      runGit(this.gitExecutable, selectedRoot, ["rev-parse", "--abbrev-ref", "HEAD"], 4 * 1024, this.timeoutMs),
      runGit(this.gitExecutable, selectedRoot, ["rev-parse", "--verify", "HEAD"], 4 * 1024, this.timeoutMs)
    ]);
    for (const result of [status, unstagedDiff, stagedDiff, branchResult, headResult]) {
      if (result.exitCode !== 0) throw new Error(sanitizeGitError(result.stderr.toString("utf8")));
    }
    if (status.truncated) throw new Error("Git status output exceeded the safe limit");
    const parsed = parsePorcelainV1Z(status.stdout.toString("utf8"));
    const changes = parsed.map((entry) => {
      const rawPaths = entry.oldPath ? [entry.oldPath, entry.path] : [entry.path];
      const normalized = rawPaths.map(normalizeVerificationPath);
      const classification = aggregateClassification(normalized.map((path2) => classifyVerificationPath(path2, contract)));
      const path = safeRelativePath(entry.path);
      const oldPath = entry.oldPath ? safeRelativePath(entry.oldPath) : void 0;
      const type = changeType(entry);
      return {
        path,
        ...oldPath ? { oldPath, newPath: path } : {},
        changeType: type,
        states: changeStates(entry),
        classification
      };
    });
    const allowedCount = changes.filter((change) => change.classification === "allowed").length;
    const forbiddenCount = changes.filter((change) => change.classification === "forbidden").length;
    const outsideScopeCount = changes.filter((change) => change.classification === "outsideScope").length;
    const truncated = unstagedDiff.truncated || stagedDiff.truncated;
    const digest = (0, import_node_crypto2.createHash)("sha256").update(status.stdout).update("\0").update(unstagedDiff.stdout).update("\0").update(stagedDiff.stdout).digest("hex").toUpperCase();
    const displayName = displayLabel((0, import_node_path2.basename)(selectedRoot));
    const identityHash = (0, import_node_crypto2.createHash)("sha256").update(fold3(selectedRoot)).digest("hex").slice(0, 8);
    const branch = displayLabel(branchResult.stdout.toString("utf8"));
    const head = headResult.stdout.toString("utf8").trim().replace(/[^a-fA-F0-9]/g, "").slice(0, 12);
    const scopeCompliant = forbiddenCount === 0 && outsideScopeCount === 0;
    const receipt = buildPlainLanguageReceipt({
      gitRead: true,
      scopeCompliant,
      changedCount: changes.length,
      forbiddenCount,
      outsideScopeCount,
      truncated
    });
    return {
      repository: { displayName, displayId: `${displayName} #${identityHash}`, branch, head },
      gitRead: true,
      changes,
      changedCount: changes.length,
      allowedCount,
      forbiddenCount,
      outsideScopeCount,
      unexpectedCount: forbiddenCount + outsideScopeCount,
      scopeCompliant,
      sanitizedSummary: `Changed ${changes.length}; allowed ${allowedCount}; forbidden ${forbiddenCount}; outside scope ${outsideScopeCount}; diff truncated ${truncated ? "yes" : "no"}.`,
      truncated,
      diffDigest: digest,
      diffDigestCoverage: truncated ? "truncated-prefix" : "complete",
      functionalVerificationPerformed: false,
      receipt
    };
  }
  canonicalDirectory(value) {
    if (!value || !(0, import_node_path2.isAbsolute)(value) || /^(?:\\\\|\\[?.]\\)/.test(value)) throw new Error("Selected workspace is unavailable");
    try {
      const canonical = import_node_fs2.realpathSync.native((0, import_node_path2.resolve)(value));
      if (!(0, import_node_fs2.statSync)(canonical).isDirectory()) throw new Error("not a directory");
      return canonical;
    } catch {
      throw new Error("Selected workspace is unavailable");
    }
  }
};

// src/engine/trusted-tool-resolver.ts
var import_node_child_process2 = require("node:child_process");
var import_node_fs3 = require("node:fs");
var import_node_path3 = require("node:path");
var UNC_OR_DEVICE_RE3 = /^(?:\\\\|\\[?.]\\)/;
var EXPECTED_BASENAME = {
  node: ["node.exe"],
  claude: ["claude.exe"],
  npm: ["npm.cmd", "npm-cli.js"]
};
function isTrustedLocalPath(value) {
  return /^[A-Za-z]:[\\/]/.test(value) && !UNC_OR_DEVICE_RE3.test(value);
}
function trustedExecutableCandidate(candidate, kind) {
  if (typeof candidate !== "string") return null;
  const raw = candidate.trim();
  if (!raw || !(0, import_node_path3.isAbsolute)(raw) || !isTrustedLocalPath(raw)) return null;
  const expected = EXPECTED_BASENAME[kind].map((b) => b.toLowerCase());
  if (!expected.includes((0, import_node_path3.basename)(raw).toLowerCase())) return null;
  try {
    const canonical = import_node_fs3.realpathSync.native((0, import_node_path3.resolve)(raw));
    if (!isTrustedLocalPath(canonical)) return null;
    if (!expected.includes((0, import_node_path3.basename)(canonical).toLowerCase())) return null;
    if (!(0, import_node_fs3.existsSync)(canonical) || !(0, import_node_fs3.statSync)(canonical).isFile()) return null;
    return canonical;
  } catch {
    return null;
  }
}
function readVersion(executable, args, timeout = 5e3) {
  try {
    const out = (0, import_node_child_process2.spawnSync)(executable, args, { shell: false, windowsHide: true, encoding: "utf8", timeout, maxBuffer: 64 * 1024 });
    if (out.status !== 0) return null;
    const v = (out.stdout || "").trim().split(/\r?\n/)[0];
    return v || null;
  } catch {
    return null;
  }
}
function whereExecutable(name) {
  const systemRoot = process.env["SystemRoot"] ?? process.env["WINDIR"] ?? "C:\\Windows";
  const wherePath = (0, import_node_path3.join)(systemRoot, "System32", "where.exe");
  if (!(0, import_node_fs3.existsSync)(wherePath)) return [];
  const located = (0, import_node_child_process2.spawnSync)(wherePath, [name], {
    shell: false,
    windowsHide: true,
    encoding: "buffer",
    timeout: 3e3,
    maxBuffer: 32 * 1024,
    env: { SystemRoot: systemRoot, WINDIR: systemRoot, PATH: process.env["PATH"] }
  });
  if (located.status !== 0) return [];
  return decodeWhereOutputCandidates(located.stdout);
}
var userDataDir;
function getUserDataDir() {
  if (userDataDir === void 0) {
    try {
      const electron = require("electron");
      userDataDir = electron.app.getPath("userData");
    } catch {
      userDataDir = null;
    }
  }
  return userDataDir;
}
function overrideFilePath() {
  const base = getUserDataDir();
  return base ? (0, import_node_path3.join)(base, "tool-overrides.json") : null;
}
function loadToolOverrides() {
  const path = overrideFilePath();
  if (!path || !(0, import_node_fs3.existsSync)(path)) return {};
  try {
    const parsed = JSON.parse((0, import_node_fs3.readFileSync)(path, "utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const rec = parsed;
    const result = {};
    if (typeof rec["node"] === "string") result.node = rec["node"];
    if (typeof rec["claude"] === "string") result.claude = rec["claude"];
    return result;
  } catch {
    return {};
  }
}
function resolveNode() {
  const overrides = loadToolOverrides();
  const envNode = process.env["AGENT_WORKBENCH_NODE_EXECUTABLE"];
  if (envNode) {
    const c = trustedExecutableCandidate(envNode, "node");
    if (c) return { kind: "node", found: true, executable: c, version: readVersion(c, ["--version"]), source: "environment" };
  }
  if (overrides.node) {
    const c = trustedExecutableCandidate(overrides.node, "node");
    if (c) return { kind: "node", found: true, executable: c, version: readVersion(c, ["--version"]), source: "override" };
  }
  const programFiles = process.env["ProgramFiles"];
  const localAppData = process.env["LOCALAPPDATA"];
  for (const dir of [
    programFiles ? (0, import_node_path3.join)(programFiles, "nodejs", "node.exe") : null,
    localAppData ? (0, import_node_path3.join)(localAppData, "Programs", "nodejs", "node.exe") : null
  ]) {
    if (!dir) continue;
    const c = trustedExecutableCandidate(dir, "node");
    if (c) return { kind: "node", found: true, executable: c, version: readVersion(c, ["--version"]), source: "standard-location" };
  }
  for (const candidate of whereExecutable("node.exe")) {
    const c = trustedExecutableCandidate(candidate, "node");
    if (c) return { kind: "node", found: true, executable: c, version: readVersion(c, ["--version"]), source: "path" };
  }
  return { kind: "node", found: false, executable: null, version: null, source: "not-found", reason: "No trusted node.exe found via environment, override, standard install locations, or PATH" };
}

// src/engine/trusted-node-executable.ts
var NODE_IDENTITY_DIGEST_PREFIX = "aw-node-identity-v1\0";
function nodeIdentityDigest(canonicalExecutable) {
  return sha256Utf8(NODE_IDENTITY_DIGEST_PREFIX + canonicalStringify({ executable: canonicalExecutable }));
}
function resolveTrustedNodeExecutable() {
  const resolution = resolveNode();
  if (resolution.found && resolution.executable) {
    return { trusted: true, executable: resolution.executable, identityDigest: nodeIdentityDigest(resolution.executable) };
  }
  return { trusted: false, reason: resolution.reason ?? "No trusted external node.exe found" };
}

// src/engine/verification-subject-snapshot.ts
var import_node_child_process3 = require("node:child_process");
var import_node_crypto3 = require("node:crypto");
var import_node_fs4 = require("node:fs");
var import_promises = require("node:fs/promises");
var import_node_path4 = require("node:path");
var CONTROL_RE4 = /[\u0000-\u001f\u007f]/;
var DRIVE_RE4 = /^[A-Za-z]:/;
var UNC_OR_DEVICE_RE4 = /^(?:\\\\|\/\/|\\[?.]\\)/;
var SUBJECT_SEPARATOR = "|";
var DEFAULT_DIFF_LIMIT_BYTES = 512 * 1024;
var DEFAULT_UNTRACKED_FILE_LIMIT = 500;
var DEFAULT_UNTRACKED_BYTES_LIMIT = 10 * 1024 * 1024;
var DEFAULT_TIMEOUT_MS2 = 1e4;
var COMMON_ARGS2 = [
  "--no-pager",
  "-c",
  "color.ui=false",
  "-c",
  "core.quotepath=false",
  "-c",
  "core.pager=false",
  "-c",
  "core.fsmonitor=false",
  "-c",
  "core.hooksPath=NUL",
  "-c",
  "core.attributesFile=NUL",
  "-c",
  "core.excludesFile=NUL",
  "-c",
  "diff.external=",
  "-c",
  "interactive.diffFilter="
];
function safeGitEnv2() {
  const systemRoot = process.env["SystemRoot"] ?? process.env["WINDIR"] ?? "C:\\Windows";
  return {
    SystemRoot: systemRoot,
    WINDIR: systemRoot,
    TEMP: process.env["TEMP"],
    TMP: process.env["TMP"],
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: "NUL",
    GIT_CONFIG_COUNT: "0",
    GIT_OPTIONAL_LOCKS: "0",
    GIT_TERMINAL_PROMPT: "0",
    GIT_PAGER: "cat",
    PAGER: "cat",
    LC_ALL: "C",
    LANG: "C"
  };
}
function clampInt(value, min, max) {
  return Math.max(min, Math.min(max, Math.floor(value)));
}
function fold2(value) {
  return process.platform === "win32" ? value.toLocaleLowerCase("en-US") : value;
}
function isWithinRoot2(canonical, root) {
  const separator = process.platform === "win32" ? "\\" : "/";
  return canonical === root || canonical.startsWith(`${root}${separator}`);
}
function sha256Hex(data) {
  return (0, import_node_crypto3.createHash)("sha256").update(data).digest("hex");
}
function isUnsafeGitPath(value) {
  if (typeof value !== "string" || !value) return true;
  if (value.includes("\\") || (0, import_node_path4.isAbsolute)(value) || DRIVE_RE4.test(value) || UNC_OR_DEVICE_RE4.test(value)) return true;
  if (CONTROL_RE4.test(value)) return true;
  const parts = value.split("/");
  if (parts.some((part) => !part || part === "." || part === "..")) return true;
  return false;
}
function validateStatusPaths(entries) {
  for (const entry of entries) {
    if (isUnsafeGitPath(entry.path)) return "PATH_ESCAPE";
    if (entry.oldPath !== void 0 && isUnsafeGitPath(entry.oldPath)) return "PATH_ESCAPE";
  }
  return null;
}
function runGit2(executable, cwd, args, limitBytes, timeoutMs) {
  return new Promise((resolveRun, rejectRun) => {
    const child = (0, import_node_child_process3.spawn)(executable, [...COMMON_ARGS2, ...args], {
      cwd,
      shell: false,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
      env: safeGitEnv2()
    });
    const stdout = [];
    const stderr = [];
    let stdoutBytes = 0;
    let stderrBytes = 0;
    let truncated = false;
    let timedOut = false;
    const append = (target, chunk, isStdout) => {
      const current2 = isStdout ? stdoutBytes : stderrBytes;
      const limit = isStdout ? limitBytes : 16 * 1024;
      const room = Math.max(0, limit - current2);
      if (room) target.push(chunk.subarray(0, room));
      if (isStdout) stdoutBytes += Math.min(chunk.length, room);
      else stderrBytes += Math.min(chunk.length, room);
      if (chunk.length > room) truncated = true;
    };
    child.stdout.on("data", (chunk) => append(stdout, Buffer.from(chunk), true));
    child.stderr.on("data", (chunk) => append(stderr, Buffer.from(chunk), false));
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill();
      } catch {
      }
    }, timeoutMs);
    child.once("error", (error) => {
      clearTimeout(timer);
      rejectRun(error);
    });
    child.once("exit", (code) => {
      clearTimeout(timer);
      const result = { stdout: Buffer.concat(stdout), stderr: Buffer.concat(stderr), truncated, exitCode: code ?? -1 };
      if (timedOut) rejectRun(new Error("Git operation timed out"));
      else resolveRun(result);
    });
  });
}
var DIFF_ARGS = ["--no-ext-diff", "--no-textconv", "--binary", "--no-color", "--"];
var STATUS_ARGS = ["status", "--porcelain=v1", "-z", "--untracked-files=all"];
var DIFF_CACHED_ARGS = ["diff", "--cached", ...DIFF_ARGS];
var DIFF_WORKTREE_ARGS = ["diff", ...DIFF_ARGS];
var VerificationSubjectSnapshotService = class {
  gitExecutable;
  diffLimitBytes;
  untrackedFileLimit;
  untrackedBytesLimit;
  timeoutMs;
  statusOverride;
  beforeRecheck;
  constructor(options = {}) {
    this.diffLimitBytes = clampInt(options.diffLimitBytes ?? DEFAULT_DIFF_LIMIT_BYTES, 64, 4 * 1024 * 1024);
    this.untrackedFileLimit = clampInt(options.untrackedFileLimit ?? DEFAULT_UNTRACKED_FILE_LIMIT, 1, 1e6);
    this.untrackedBytesLimit = clampInt(options.untrackedBytesLimit ?? DEFAULT_UNTRACKED_BYTES_LIMIT, 1, 1e9);
    this.timeoutMs = clampInt(options.timeoutMs ?? DEFAULT_TIMEOUT_MS2, 1e3, 3e4);
    this.statusOverride = options.statusOverride;
    this.beforeRecheck = options.beforeRecheck;
    try {
      if (options.gitExecutable) {
        this.gitExecutable = resolveTrustedGitExecutable([options.gitExecutable]);
      } else {
        const viaWhere = resolveWhereGitExecutable();
        this.gitExecutable = viaWhere ? resolveTrustedGitExecutable([viaWhere]) : null;
      }
    } catch {
      this.gitExecutable = null;
    }
  }
  async capture(workspaceRoot) {
    const fail = (exclusion) => ({
      repositoryIdentityDigest: "",
      headOid: null,
      stagedDiffDigest: "",
      unstagedDiffDigest: "",
      untrackedContentDigest: "",
      subjectDigest: "",
      complete: false,
      exclusion
    });
    try {
      const git = this.gitExecutable;
      if (!git) return fail("SNAPSHOT_INCOMPLETE");
      const root = this.canonicalDirectory(workspaceRoot);
      const toplevelResult = await runGit2(git, root, ["rev-parse", "--show-toplevel"], 16 * 1024, this.timeoutMs);
      if (toplevelResult.exitCode !== 0 || toplevelResult.truncated) return fail("SNAPSHOT_INCOMPLETE");
      let canonicalToplevel;
      try {
        canonicalToplevel = import_node_fs4.realpathSync.native((0, import_node_path4.resolve)(toplevelResult.stdout.toString("utf8").trim()));
      } catch {
        return fail("SNAPSHOT_INCOMPLETE");
      }
      if (fold2(canonicalToplevel) !== fold2(root)) return fail("SNAPSHOT_INCOMPLETE");
      const originResult = await runGit2(git, root, ["config", "--get", "remote.origin.url"], 4 * 1024, this.timeoutMs);
      const origin = originResult.exitCode === 0 && !originResult.truncated ? originResult.stdout.toString("utf8").trim() || null : null;
      const headResult = await runGit2(git, root, ["rev-parse", "--verify", "--quiet", "HEAD"], 4 * 1024, this.timeoutMs);
      let headOid;
      if (headResult.exitCode === 0) {
        const oid = headResult.stdout.toString("utf8").trim();
        if (!/^[0-9a-fA-F]{40,64}$/.test(oid)) return fail("SNAPSHOT_INCOMPLETE");
        headOid = oid;
      } else {
        const symref = await runGit2(git, root, ["symbolic-ref", "-q", "HEAD"], 4 * 1024, this.timeoutMs);
        if (symref.exitCode === 0) headOid = null;
        else return fail("SNAPSHOT_INCOMPLETE");
      }
      const stagedResult = await runGit2(git, root, DIFF_CACHED_ARGS, this.diffLimitBytes, this.timeoutMs);
      const unstagedResult = await runGit2(git, root, DIFF_WORKTREE_ARGS, this.diffLimitBytes, this.timeoutMs);
      if (stagedResult.exitCode !== 0 || unstagedResult.exitCode !== 0) return fail("SNAPSHOT_INCOMPLETE");
      if (stagedResult.truncated || unstagedResult.truncated) return fail("DIFF_LIMIT_EXCEEDED");
      const statusBuffer = this.statusOverride ?? await this.readStatus(git, root);
      let entries;
      try {
        entries = parsePorcelainV1Z(statusBuffer.toString("utf8"));
      } catch {
        return fail("SNAPSHOT_INCOMPLETE");
      }
      const pathExclusion = validateStatusPaths(entries);
      if (pathExclusion) return fail(pathExclusion);
      const untrackedPaths = entries.filter((entry) => entry.index === "?" && entry.worktree === "?").map((entry) => entry.path).sort();
      if (untrackedPaths.length > this.untrackedFileLimit) return fail("UNTRACKED_LIMIT_EXCEEDED");
      const fileDigests = [];
      let totalBytes = 0;
      for (const path of untrackedPaths) {
        const abs = (0, import_node_path4.join)(root, path);
        const stats = this.safePathStats(root, path);
        if (!stats) return fail("UNSAFE_SYMLINK_OR_REPARSE");
        if (stats.size > this.untrackedBytesLimit - totalBytes) return fail("UNTRACKED_LIMIT_EXCEEDED");
        let buffer;
        try {
          buffer = await (0, import_promises.readFile)(abs);
        } catch {
          return fail("FILE_CHANGED_DURING_CAPTURE");
        }
        totalBytes += buffer.byteLength;
        if (totalBytes > this.untrackedBytesLimit) return fail("UNTRACKED_LIMIT_EXCEEDED");
        fileDigests.push({ path, contentDigest: sha256Hex(buffer) });
      }
      if (this.beforeRecheck) await this.beforeRecheck();
      const headAgain = await runGit2(git, root, ["rev-parse", "--verify", "--quiet", "HEAD"], 4 * 1024, this.timeoutMs);
      const headAgainOid = headAgain.exitCode === 0 ? headAgain.stdout.toString("utf8").trim() || null : null;
      if (headAgainOid !== headOid) return fail("FILE_CHANGED_DURING_CAPTURE");
      const stagedAgain = await runGit2(git, root, DIFF_CACHED_ARGS, this.diffLimitBytes, this.timeoutMs);
      const unstagedAgain = await runGit2(git, root, DIFF_WORKTREE_ARGS, this.diffLimitBytes, this.timeoutMs);
      if (stagedAgain.exitCode !== 0 || unstagedAgain.exitCode !== 0) return fail("SNAPSHOT_INCOMPLETE");
      if (stagedAgain.truncated || unstagedAgain.truncated) return fail("FILE_CHANGED_DURING_CAPTURE");
      if (!stagedAgain.stdout.equals(stagedResult.stdout)) return fail("FILE_CHANGED_DURING_CAPTURE");
      if (!unstagedAgain.stdout.equals(unstagedResult.stdout)) return fail("FILE_CHANGED_DURING_CAPTURE");
      const statusAgainBuffer = this.statusOverride ?? await this.readStatus(git, root);
      let entriesAgain;
      try {
        entriesAgain = parsePorcelainV1Z(statusAgainBuffer.toString("utf8"));
      } catch {
        return fail("SNAPSHOT_INCOMPLETE");
      }
      const untrackedAgain = entriesAgain.filter((entry) => entry.index === "?" && entry.worktree === "?").map((entry) => entry.path).sort();
      if (untrackedAgain.length !== untrackedPaths.length || untrackedAgain.some((path, index) => path !== untrackedPaths[index])) {
        return fail("FILE_CHANGED_DURING_CAPTURE");
      }
      const digestByPath = new Map(fileDigests.map((entry) => [entry.path, entry.contentDigest]));
      for (const path of untrackedPaths) {
        let buffer;
        try {
          buffer = await (0, import_promises.readFile)((0, import_node_path4.join)(root, path));
        } catch {
          return fail("FILE_CHANGED_DURING_CAPTURE");
        }
        if (sha256Hex(buffer) !== digestByPath.get(path)) return fail("FILE_CHANGED_DURING_CAPTURE");
      }
      const repositoryIdentityDigest = sha256Utf8(canonicalStringify({ toplevel: fold2(canonicalToplevel), origin }));
      const stagedDiffDigest = sha256Utf8(canonicalStringify({ field: "stagedDiff", content: stagedResult.stdout.toString("utf8") }));
      const unstagedDiffDigest = sha256Utf8(canonicalStringify({ field: "unstagedDiff", content: unstagedResult.stdout.toString("utf8") }));
      const untrackedContentDigest = sha256Utf8(canonicalStringify(fileDigests.map((entry) => ({ path: entry.path, contentDigest: entry.contentDigest }))));
      const subjectDigest = sha256Utf8([
        repositoryIdentityDigest,
        headOid === null ? "" : headOid,
        stagedDiffDigest,
        unstagedDiffDigest,
        untrackedContentDigest
      ].join(SUBJECT_SEPARATOR));
      return {
        repositoryIdentityDigest,
        headOid,
        stagedDiffDigest,
        unstagedDiffDigest,
        untrackedContentDigest,
        subjectDigest,
        complete: true
      };
    } catch {
      return fail("SNAPSHOT_INCOMPLETE");
    }
  }
  async readStatus(git, root) {
    const result = await runGit2(git, root, STATUS_ARGS, 4 * 1024 * 1024, this.timeoutMs);
    if (result.exitCode !== 0 || result.truncated) throw new Error("Git status failed");
    return result.stdout;
  }
  /**
   * Walks every path component below the repository root, rejecting symlinks,
   * junctions/reparse points, and any final path whose native realpath escapes
   * the root. Returns the final component's lstat on success, or `null` when
   * the path cannot be safely judged.
   */
  safePathStats(root, relative2) {
    const parts = relative2.split("/");
    let current2 = root;
    for (let index = 0; index < parts.length; index += 1) {
      current2 = (0, import_node_path4.join)(current2, parts[index]);
      let stats;
      try {
        stats = (0, import_node_fs4.lstatSync)(current2);
      } catch {
        return null;
      }
      if (stats.isSymbolicLink()) return null;
      if (index === parts.length - 1) {
        try {
          const canonical = import_node_fs4.realpathSync.native(current2);
          if (!isWithinRoot2(fold2(canonical), fold2(root))) return null;
        } catch {
          return null;
        }
        return stats;
      }
    }
    return null;
  }
  canonicalDirectory(value) {
    if (!value || !(0, import_node_path4.isAbsolute)(value) || /^(?:\\\\|\\[?.]\\)/.test(value)) throw new Error("Selected workspace is unavailable");
    try {
      const canonical = import_node_fs4.realpathSync.native((0, import_node_path4.resolve)(value));
      if (!(0, import_node_fs4.statSync)(canonical).isDirectory()) throw new Error("not a directory");
      return canonical;
    } catch {
      throw new Error("Selected workspace is unavailable");
    }
  }
};

// src/engine/workspace-foundation/session-workspace.ts
var import_node_crypto4 = require("node:crypto");
var import_node_path6 = require("node:path");
var import_node_fs6 = require("node:fs");

// src/utils/paths.ts
var import_path = require("path");
var configuredRuntimePaths;
var selectedWorkspaceExplicitly = false;
function normalizeAbsolutePath(value, label) {
  const candidate = value?.trim();
  if (!candidate) throw new Error(`Workspace path configuration missing: ${label}`);
  if (!(0, import_path.isAbsolute)(candidate)) throw new Error(`Workspace path configuration must be absolute: ${label}`);
  if (candidate.split(/[\\/]+/).includes("..")) {
    throw new Error(`Workspace path configuration contains traversal: ${label}`);
  }
  return (0, import_path.resolve)(candidate);
}
function normalizePathConfiguration(overrides) {
  return {
    workspaceRoot: normalizeAbsolutePath(overrides.workspaceRoot, "workspaceRoot"),
    settingsGlobalPath: normalizeAbsolutePath(overrides.settingsGlobalPath, "settingsGlobalPath"),
    projectRoot: normalizeAbsolutePath(overrides.projectRoot, "projectRoot"),
    backupDir: normalizeAbsolutePath(overrides.backupDir, "backupDir"),
    shareOutputDir: normalizeAbsolutePath(overrides.shareOutputDir, "shareOutputDir")
  };
}
function hasExplicitWorkspaceSelection() {
  return selectedWorkspaceExplicitly || process.env["AGENT_WORKBENCH_E2E"] === "1";
}
function getE2EPathOverrides() {
  if (process.env["AGENT_WORKBENCH_E2E"] !== "1") return void 0;
  const fixtureRoot = process.env["AGENT_WORKBENCH_FIXTURE_ROOT"]?.trim();
  if (!fixtureRoot || !(0, import_path.isAbsolute)(fixtureRoot)) return void 0;
  if (fixtureRoot.split(/[\\/]+/).includes("..")) return void 0;
  const root = (0, import_path.resolve)(fixtureRoot);
  return {
    workspaceRoot: (0, import_path.join)(root, "workspace"),
    settingsGlobalPath: (0, import_path.join)(root, "settings", "settings.json"),
    projectRoot: (0, import_path.join)(root, "project"),
    backupDir: (0, import_path.join)(root, "backups"),
    shareOutputDir: (0, import_path.join)(root, "exports")
  };
}
function activeOverrides(overrides) {
  const base = getE2EPathOverrides() ?? configuredRuntimePaths;
  if (overrides) return normalizePathConfiguration({ ...base, ...overrides });
  if (base) return base;
  throw new Error("Workspace paths are not configured");
}
function getWorkspaceRoot() {
  return activeOverrides().workspaceRoot;
}

// src/engine/workspace-foundation/workspace-selection.ts
var import_node_fs5 = require("node:fs");
var import_node_path5 = require("node:path");

// src/engine/workspace-foundation/path-validation.ts
function isUncOrDevicePath(value) {
  const s = value.trim();
  if (s.startsWith("\\\\") && !s.startsWith("\\\\?\\")) return true;
  if (/^\\\\\?\\UNC\\/i.test(s)) return true;
  if (/^\\\\\?\\[A-Za-z]:/i.test(s)) return true;
  if (/^\\\\\.\\/i.test(s)) return true;
  return false;
}

// src/engine/workspace-foundation/workspace-selection.ts
var current = null;
var listeners = /* @__PURE__ */ new Set();
function notifyWorkspaceChanged() {
  for (const listener of listeners) listener();
}
function verifyWorkspacePath(candidate) {
  const value = String(candidate ?? "").trim();
  if (!value || !(0, import_node_path5.isAbsolute)(value)) return null;
  if (isUncOrDevicePath(value)) return null;
  if (!/^[A-Za-z]:[\\/]/i.test(value)) return null;
  try {
    const canonical = import_node_fs5.realpathSync.native((0, import_node_path5.resolve)(value));
    if (isUncOrDevicePath(canonical)) return null;
    if (!(0, import_node_fs5.existsSync)(canonical)) return null;
    const st = (0, import_node_fs5.statSync)(canonical);
    if (!st.isDirectory()) return null;
    return canonical;
  } catch {
    return null;
  }
}
function getWorkspacePath() {
  if (!current) return null;
  const verified = verifyWorkspacePath(current.canonicalPath);
  if (!verified) {
    current = null;
    notifyWorkspaceChanged();
    return null;
  }
  return verified;
}

// src/engine/workspace-foundation/session-workspace.ts
function safeLabel(value) {
  const cleaned = value.replace(/[ -]/g, "").trim().slice(0, 64);
  return cleaned || "workspace";
}
function createWorkspaceBinding(root) {
  const candidate = (0, import_node_path6.resolve)(root);
  if (!(0, import_node_fs6.existsSync)(candidate) || !(0, import_node_fs6.statSync)(candidate).isDirectory()) throw new Error("Selected workspace is unavailable");
  const canonical = import_node_fs6.realpathSync.native(candidate);
  const normalizedForIdentity = process.platform === "win32" ? canonical.toLocaleLowerCase("en-US") : canonical;
  const digest = (0, import_node_crypto4.createHash)("sha256").update(normalizedForIdentity).digest("hex");
  return {
    workspaceId: `ws_${digest.slice(0, 16)}`,
    workspaceDisplayId: `${safeLabel((0, import_node_path6.basename)(canonical))} #${digest.slice(0, 8)}`,
    cwd: canonical
  };
}
function getSelectedWorkspaceBinding() {
  const userPath = getWorkspacePath();
  if (userPath) {
    try {
      return createWorkspaceBinding(userPath);
    } catch {
      return null;
    }
  }
  if (hasExplicitWorkspaceSelection()) {
    try {
      return createWorkspaceBinding(getWorkspaceRoot());
    } catch {
    }
  }
  return null;
}

// src/engine/controlled-verification-manager.ts
var POLICY_DESCRIPTOR = {
  policyVersion: EVALUATION_POLICY_VERSION,
  evaluatorRuleSet: [
    EVAL_RULES.DISABLED,
    EVAL_RULES.UNSUPPORTED,
    EVAL_RULES.ANY_FAIL,
    EVAL_RULES.PASS_WITHOUT_FAIL,
    EVAL_RULES.NO_VALID_EVIDENCE
  ],
  policyDigest: ""
};
var OUTPUT_LIMIT_BYTES = 64 * 1024;
var FORBIDDEN_ENV_PART_RE = /TOKEN|SECRET|PASSWORD|API_KEY|AUTH|COOKIE|CREDENTIAL/i;
var ENV_ALLOWLIST_KEYS = [
  "SystemRoot",
  "WINDIR",
  "ComSpec",
  "TEMP",
  "TMP",
  "SystemDrive",
  "ProgramFiles",
  "LOCALAPPDATA"
];
function parseConfirmationId(raw) {
  if (typeof raw === "string") return raw;
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const confirmationId = raw["confirmationId"];
    if (typeof confirmationId === "string") return confirmationId;
  }
  throw new Error("confirmationId is required");
}
function validatePreviewRequest(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("preview request must be an object");
  const record = raw;
  if (typeof record["testPath"] !== "string" || record["testPath"].trim().length === 0) {
    throw new Error("testPath must be a non-empty string");
  }
  return { testPath: record["testPath"], contract: record["contract"] };
}
function buildAllowlistedEnv(processEnv) {
  const systemRoot = processEnv["SystemRoot"] ?? processEnv["WINDIR"] ?? "C:\\Windows";
  const raw = {
    SystemRoot: systemRoot,
    WINDIR: systemRoot,
    ComSpec: processEnv["ComSpec"] ?? (0, import_node_path7.join)(systemRoot, "System32", "cmd.exe"),
    TEMP: processEnv["TEMP"] ?? processEnv["TMP"],
    TMP: processEnv["TMP"] ?? processEnv["TEMP"],
    SystemDrive: processEnv["SystemDrive"],
    ProgramFiles: processEnv["ProgramFiles"],
    LOCALAPPDATA: processEnv["LOCALAPPDATA"]
  };
  const env = {};
  for (const key of ENV_ALLOWLIST_KEYS) {
    const value = raw[key];
    if (value !== void 0 && !FORBIDDEN_ENV_PART_RE.test(key)) env[key] = value;
  }
  return env;
}
function sanitizeOutput(text) {
  return sanitizeForShare(text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ")).value;
}
var ControlledVerificationManager = class {
  workspaceProvider;
  nodeResolver;
  now;
  confirmationTtlMs;
  recipeTimeoutMs;
  snapshotService;
  gitInspection = null;
  pending = null;
  activeExecution = null;
  completedVerification = null;
  /**
   * The single atomic completed-verification record, or null when no execution
   * has fully finished for the current preview/contract binding. A new preview
   * clears it so an export can never mix a new contract with an old execution.
   */
  getCompletedVerification() {
    return this.completedVerification;
  }
  constructor(options = {}) {
    this.workspaceProvider = options.workspaceProvider ?? getSelectedWorkspaceBinding;
    this.nodeResolver = options.nodeResolver ?? resolveTrustedNodeExecutable;
    this.now = options.now ?? (() => Date.now());
    this.confirmationTtlMs = options.confirmationTtlMs ?? CONTROLLED_VERIFICATION_CONFIRMATION_TTL_MS;
    this.recipeTimeoutMs = options.recipeTimeoutMs ?? CONTROLLED_VERIFICATION_DEFAULT_TIMEOUT_MS;
    this.snapshotService = options.snapshotService ?? new VerificationSubjectSnapshotService({
      gitExecutable: options.gitExecutable
    });
  }
  isExecuting() {
    return this.activeExecution !== null;
  }
  /** True while a confirmation is pending review. */
  hasPendingConfirmation() {
    return this.pending !== null;
  }
  async createPreview(raw) {
    const request = validatePreviewRequest(raw);
    const recipeResult = validateNodeTestRecipe({
      recipeType: "node-test-v1",
      testPath: request.testPath,
      timeoutMs: this.recipeTimeoutMs,
      expectedWorkspaceMutation: false
    });
    if (!recipeResult.ok) throw new Error(recipeResult.reason);
    const recipe = recipeResult.recipe;
    const contract = validateVerificationContract(request.contract);
    this.completedVerification = null;
    const node = this.nodeResolver();
    if (!node.trusted) throw new Error(node.reason);
    const workspace = this.workspaceProvider();
    if (!workspace) throw new Error("Select a workspace before generating a verification preview");
    const safeTarget = resolveSafeTestTarget(workspace.cwd, recipe.testPath);
    if (!safeTarget.ok) throw new Error(safeTarget.reason);
    const targetDigest = sha256Utf8(canonicalStringify({ target: safeTarget.canonical }));
    const snapshot = await this.snapshotService.capture(workspace.cwd);
    if (!snapshot.complete) {
      throw new Error(`Subject snapshot is incomplete: ${snapshot.exclusion ?? "unknown"}`);
    }
    const repositoryIdentity = await this.getRepositoryIdentity(workspace.cwd, contract);
    const contractDigest = sha256Utf8(canonicalStringify(contract));
    const policyDigest = digestPolicyDescriptor(POLICY_DESCRIPTOR);
    const confirmationId = (0, import_node_crypto5.randomUUID)();
    const createdAt = this.now();
    const expiration = createdAt + this.confirmationTtlMs;
    const args = ["--test", recipe.testPath];
    const isolationLevels = [...CONTROLLED_VERIFICATION_ISOLATION_LEVELS];
    const previewWithoutHash = {
      workspaceDisplayId: workspace.workspaceDisplayId,
      repositoryIdentity,
      contractDigest,
      policyDigest,
      subjectDigest: snapshot.subjectDigest,
      recipeType: "node-test-v1",
      testPath: recipe.testPath,
      targetDigest,
      nodeIdentityDigest: node.identityDigest,
      args,
      timeoutMs: recipe.timeoutMs,
      environmentProfile: CONTROLLED_VERIFICATION_ENV_PROFILE,
      expiration: new Date(expiration).toISOString(),
      confirmationId,
      commandPreview: `node --test ${recipe.testPath}`,
      isolationLevels
    };
    const preview = {
      ...previewWithoutHash,
      previewHash: sha256Utf8(canonicalStringify(previewWithoutHash))
    };
    this.pending = {
      confirmationId,
      previewHash: preview.previewHash,
      contract,
      preview,
      workspaceDisplayId: workspace.workspaceDisplayId,
      cwd: workspace.cwd,
      contractDigest,
      policyDigest,
      subjectDigest: snapshot.subjectDigest,
      recipe,
      canonicalTarget: safeTarget.canonical,
      targetDigest,
      args,
      node,
      expiration,
      used: false
    };
    return preview;
  }
  async confirmAndExecute(raw) {
    const confirmationId = parseConfirmationId(raw);
    const reject = (reason) => ({
      state: "rejected",
      confirmationId,
      reason
    });
    const pending = this.pending;
    if (!pending || pending.confirmationId !== confirmationId) return reject("CONFIRMATION_NOT_FOUND");
    if (pending.used) return reject("CONFIRMATION_CONSUMED");
    if (this.now() > pending.expiration) {
      pending.used = true;
      return reject("CONFIRMATION_EXPIRED");
    }
    pending.used = true;
    const workspace = this.workspaceProvider();
    if (!workspace || workspace.workspaceDisplayId !== pending.workspaceDisplayId || workspace.cwd !== pending.cwd) {
      return reject("CONFIRMATION_STALE");
    }
    const safeTarget = resolveSafeTestTarget(workspace.cwd, pending.recipe.testPath);
    if (!safeTarget.ok || sha256Utf8(canonicalStringify({ target: safeTarget.canonical })) !== pending.targetDigest) {
      return reject("CONFIRMATION_STALE");
    }
    pending.canonicalTarget = safeTarget.canonical;
    const snapshotBefore = await this.snapshotService.capture(workspace.cwd);
    if (!snapshotBefore.complete) return reject("SUBJECT_SNAPSHOT_INCOMPLETE");
    if (snapshotBefore.subjectDigest !== pending.subjectDigest) return reject("CONFIRMATION_STALE");
    const startedAt = /* @__PURE__ */ new Date();
    const run = await this.runNodeTest(confirmationId, pending);
    const endedAt = /* @__PURE__ */ new Date();
    const observedAt = endedAt.toISOString();
    let snapshotAfter = null;
    try {
      snapshotAfter = await this.snapshotService.capture(workspace.cwd);
    } catch {
      snapshotAfter = null;
    }
    const subjectStable = Boolean(
      snapshotAfter && snapshotAfter.complete && snapshotAfter.subjectDigest === snapshotBefore.subjectDigest
    );
    const evaluationAsOf = (/* @__PURE__ */ new Date()).toISOString();
    let commandStatus;
    if (run.cancelled) commandStatus = "CANCELLED";
    else if (run.timedOut) commandStatus = "TIMEOUT";
    else if (run.spawnError) commandStatus = "ERROR";
    else commandStatus = run.exitCode === 0 ? "PASS" : "FAIL";
    const evidenceStatus = commandStatus === "PASS" ? "PASS" : commandStatus === "FAIL" ? "FAIL" : "UNKNOWN";
    const evidenceItem = {
      evidenceId: `ev-${confirmationId}`,
      criterionId: CONTROLLED_VERIFICATION_CRITERION_ID,
      status: evidenceStatus,
      valid: subjectStable,
      policyDigest: pending.policyDigest,
      subjectDigest: snapshotBefore.subjectDigest,
      observedAt
    };
    const fresh = classifyFreshness({
      observedAt,
      evaluationAsOf,
      maxAgeMs: CONTROLLED_VERIFICATION_FRESHNESS_MAX_AGE_MS
    }) === null;
    const criterionResult = evaluateCriterion({
      criterionId: CONTROLLED_VERIFICATION_CRITERION_ID,
      enabled: true,
      supported: true,
      policyDigest: pending.policyDigest,
      subjectDigest: snapshotBefore.subjectDigest,
      evaluationAsOf,
      freshnessPolicy: { policyId: "evidence-freshness-v1", maxAgeMs: CONTROLLED_VERIFICATION_FRESHNESS_MAX_AGE_MS },
      evidence: [evidenceItem]
    });
    const executedResult = {
      state: "executed",
      confirmationId,
      commandPreview: pending.commandPreview,
      testPath: pending.recipe.testPath,
      timeoutMs: pending.recipe.timeoutMs,
      isolationLevels: [...CONTROLLED_VERIFICATION_ISOLATION_LEVELS],
      commandStatus,
      exitCode: run.spawnError ? null : run.exitCode,
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      observedAt,
      evaluationAsOf,
      stdout: sanitizeOutput(run.stdout),
      stderr: sanitizeOutput(run.stderr),
      stdoutTruncated: run.stdoutTruncated,
      stderrTruncated: run.stderrTruncated,
      subjectBeforeDigest: snapshotBefore.subjectDigest,
      subjectAfterDigest: snapshotAfter?.complete ? snapshotAfter.subjectDigest : "",
      subjectStable,
      subjectChangedDuringVerification: !subjectStable,
      evidence: {
        evidenceId: evidenceItem.evidenceId,
        criterionId: evidenceItem.criterionId,
        status: evidenceStatus,
        valid: subjectStable,
        fresh,
        policyDigest: pending.policyDigest,
        subjectDigest: snapshotBefore.subjectDigest,
        observedAt
      },
      criterion: {
        verdict: criterionResult.verdict,
        policyVersion: criterionResult.policyVersion,
        ruleId: criterionResult.ruleId,
        decisionTrace: criterionResult.decisionTrace
      }
    };
    this.completedVerification = {
      confirmationId,
      previewHash: pending.previewHash,
      contract: pending.contract,
      preview: pending.preview,
      execution: executedResult
    };
    return executedResult;
  }
  cancel(raw) {
    const confirmationId = parseConfirmationId(raw);
    const active = this.activeExecution;
    if (active && active.confirmationId === confirmationId) {
      active.cancelRequested = true;
      this.killProcessTree(active.child);
      return { cancelled: true };
    }
    if (this.pending?.confirmationId === confirmationId) {
      this.pending = null;
      return { cancelled: true };
    }
    return { cancelled: false };
  }
  /** Kills the active child process (and its descendants) on app exit. */
  dispose() {
    const active = this.activeExecution;
    if (active) {
      active.cancelRequested = true;
      this.killProcessTree(active.child);
    }
    this.pending = null;
  }
  runNodeTest(confirmationId, pending) {
    return new Promise((resolveRun) => {
      const executable = pending.node.executable;
      const args = ["--test", pending.canonicalTarget];
      const cwd = pending.cwd;
      const env = buildAllowlistedEnv(process.env);
      const timeoutMs = pending.recipe.timeoutMs;
      let child;
      try {
        child = (0, import_node_child_process4.spawn)(executable, args, { cwd, shell: false, windowsHide: true, stdio: ["ignore", "pipe", "pipe"], env });
      } catch (error) {
        resolveRun({
          exitCode: null,
          stdout: "",
          stderr: `Failed to start node.exe: ${error instanceof Error ? error.message : String(error)}`,
          stdoutTruncated: false,
          stderrTruncated: true,
          timedOut: false,
          cancelled: false,
          spawnError: true
        });
        return;
      }
      const execution = { confirmationId, child, cancelRequested: false };
      this.activeExecution = execution;
      const stdoutChunks = [];
      const stderrChunks = [];
      let stdoutBytes = 0;
      let stderrBytes = 0;
      let stdoutTruncated = false;
      let stderrTruncated = false;
      let timedOut = false;
      let settled = false;
      const append = (chunks, current2, chunk, limit) => {
        const room = Math.max(0, limit - current2);
        if (room) chunks.push(Buffer.from(chunk).subarray(0, room));
        const next = current2 + Math.min(chunk.length, room);
        return { current: next, truncated: chunk.length > room };
      };
      child.stdout.on("data", (chunk) => {
        const result = append(stdoutChunks, stdoutBytes, chunk, OUTPUT_LIMIT_BYTES);
        stdoutBytes = result.current;
        stdoutTruncated = stdoutTruncated || result.truncated;
      });
      child.stderr.on("data", (chunk) => {
        const result = append(stderrChunks, stderrBytes, chunk, OUTPUT_LIMIT_BYTES);
        stderrBytes = result.current;
        stderrTruncated = stderrTruncated || result.truncated;
      });
      const timer = setTimeout(() => {
        timedOut = true;
        this.killProcessTree(child);
      }, timeoutMs);
      child.once("error", (error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (this.activeExecution?.confirmationId === confirmationId) this.activeExecution = null;
        resolveRun({
          exitCode: null,
          stdout: Buffer.concat(stdoutChunks).toString("utf8"),
          stderr: `Failed to start node.exe: ${error.message}`,
          stdoutTruncated,
          stderrTruncated: true,
          timedOut: false,
          cancelled: false,
          spawnError: true
        });
      });
      child.once("exit", (code) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (this.activeExecution?.confirmationId === confirmationId) this.activeExecution = null;
        resolveRun({
          exitCode: code ?? -1,
          stdout: Buffer.concat(stdoutChunks).toString("utf8"),
          stderr: Buffer.concat(stderrChunks).toString("utf8"),
          stdoutTruncated,
          stderrTruncated,
          timedOut,
          cancelled: execution.cancelRequested,
          spawnError: false
        });
      });
    });
  }
  async getRepositoryIdentity(cwd, contract) {
    this.gitInspection ??= new GitVerificationService();
    const inspection = await this.gitInspection.inspect(cwd, contract);
    return inspection.repository;
  }
  killProcessTree(child) {
    const pid = child.pid;
    if (pid === void 0) {
      try {
        child.kill();
      } catch {
      }
      return;
    }
    if (process.platform === "win32") {
      const systemRoot = process.env["SystemRoot"] ?? process.env["WINDIR"] ?? "C:\\Windows";
      const taskkill = (0, import_node_path7.join)(systemRoot, "System32", "taskkill.exe");
      try {
        (0, import_node_child_process4.spawn)(taskkill, ["/pid", String(pid), "/T", "/F"], {
          shell: false,
          windowsHide: true,
          stdio: "ignore",
          env: { SystemRoot: systemRoot, WINDIR: systemRoot }
        });
      } catch {
        try {
          child.kill();
        } catch {
        }
      }
    } else {
      try {
        child.kill("SIGTERM");
      } catch {
      }
    }
  }
};

// src/engine/verification-export-service.ts
var import_node_crypto6 = require("node:crypto");
var import_node_fs7 = require("node:fs");
var import_node_path8 = require("node:path");

// src/shared/display-sanitize.ts
var SECRET_SHAPE_RE2 = /\b(?:sk-[A-Za-z0-9_-]{8,}|ghp_[A-Za-z0-9_-]{8,}|github_pat_[A-Za-z0-9_-]{8,}|xox[baprs]-[A-Za-z0-9_-]{8,}|(?:api[_-]?key|token|secret|authorization)\s*[:=]\s*\S+)/gi;
var CREDENTIAL_VAR_RE = /\b(?:USERNAME|USERPROFILE|USER|COMPUTERNAME)\s*=\s*[^\s]+/gi;
var WINDOWS_PATH_RE = /[A-Za-z]:[\\/][^\s]+/g;
var UNC_PATH_RE = /\\\\[^\\\s]+\\[^\s]*/g;
var POSIX_PATH_RE = /(^|[\s("'])\/(?:[^/\s]+\/)*[^/\s]+/gm;
function sanitizeHandoffText(input) {
  return String(input ?? "").replace(SECRET_SHAPE_RE2, "[REDACTED_SECRET]").replace(CREDENTIAL_VAR_RE, "[REDACTED_CREDENTIAL]").replace(WINDOWS_PATH_RE, "[REDACTED_PATH]").replace(UNC_PATH_RE, "[REDACTED_PATH]").replace(POSIX_PATH_RE, "$1[REDACTED_PATH]");
}
function escapeMarkdownInline(input) {
  return String(input ?? "").replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\*/g, "\\*").replace(/_/g, "\\_").replace(/\[/g, "\\[").replace(/\]/g, "\\]").replace(/\(/g, "\\(").replace(/\)/g, "\\)").replace(/#/g, "\\#").replace(/!/g, "\\!").replace(/\|/g, "\\|").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function makeDisplaySafe(value) {
  return escapeMarkdownInline(sanitizeHandoffText(value));
}

// src/shared/handoff-markdown.ts
var ISOLATION_LIMITATIONS = [
  "PROCESS_BOUNDARY_ONLY",
  "NO_FILESYSTEM_SANDBOX",
  "NETWORK_NOT_ENFORCED",
  "ALLOWLISTED_ENVIRONMENT",
  "WORKSPACE_FIXED_CWD"
];
function renderHandoffMarkdown(receipt) {
  const lines = [];
  lines.push("# Agent Workbench Verification Handoff");
  lines.push("");
  lines.push("## 1. Verification Summary");
  lines.push("");
  lines.push(`Overall Verification Verdict: ${receipt.overallVerdict}`);
  lines.push(`Receipt Schema: ${receipt.schemaVersion}`);
  lines.push(`Verification rule: ${receipt.criterionResults.map((c) => makeDisplaySafe(c.ruleId)).join(", ") || "none"}`);
  lines.push("");
  lines.push("## 2. Contract and Criteria");
  lines.push("");
  lines.push(`Contract ID: ${makeDisplaySafe(receipt.contract.contractId)}`);
  lines.push(`Contract Digest: ${makeDisplaySafe(receipt.contract.contractDigest)}`);
  for (const criterion of receipt.contract.criteria) {
    lines.push(`- ${makeDisplaySafe(criterion.criterionId)}: ${makeDisplaySafe(criterion.title)}`);
  }
  lines.push("");
  lines.push("## 3. Verified Code Subject");
  lines.push("");
  lines.push(`Subject Digest: ${makeDisplaySafe(receipt.subject.subjectDigest)}`);
  lines.push(`HEAD: ${receipt.subject.headOid === null ? "null" : makeDisplaySafe(receipt.subject.headOid)}`);
  lines.push(`Snapshot Complete: ${receipt.subject.complete ? "yes" : "no"}`);
  lines.push("");
  lines.push("## 4. Verification Command");
  lines.push("");
  lines.push(`Recipe: ${makeDisplaySafe(receipt.verification.recipeType)}`);
  lines.push(`Command: ${makeDisplaySafe(receipt.verification.displaySafeCommand)}`);
  lines.push(`Execution Status: ${makeDisplaySafe(receipt.verification.executionStatus)}`);
  lines.push(`Exit Code: ${receipt.verification.exitCode === null ? "n/a" : receipt.verification.exitCode}`);
  lines.push(`Isolation: ${makeDisplaySafe(receipt.verification.isolationLevel)}`);
  lines.push(`Output Truncated: ${receipt.verification.outputTruncated ? "yes" : "no"}`);
  lines.push("");
  lines.push("## 5. Criterion Results");
  lines.push("");
  if (receipt.criterionResults.length === 0) {
    lines.push("No criteria evaluated.");
  } else {
    for (const criterion of receipt.criterionResults) {
      lines.push(`- ${makeDisplaySafe(criterion.criterionId)}: ${criterion.verdict} (rule ${makeDisplaySafe(criterion.ruleId)})`);
    }
  }
  lines.push("");
  lines.push("## 6. Evidence Exclusions");
  lines.push("");
  const exclusions = receipt.evidence.filter((e) => e.exclusionReason !== null);
  if (exclusions.length === 0) {
    lines.push("No evidence exclusions recorded.");
  } else {
    for (const evidence of exclusions) {
      lines.push(`- ${makeDisplaySafe(evidence.evidenceId)}: ${makeDisplaySafe(evidence.exclusionReason ?? "")}`);
    }
  }
  lines.push("");
  lines.push("## 7. Unresolved Items");
  lines.push("");
  if (receipt.unresolvedItems.length === 0) {
    lines.push("No unresolved items recorded.");
  } else {
    for (const item of receipt.unresolvedItems) {
      lines.push(`- ${makeDisplaySafe(item)}`);
    }
  }
  lines.push("");
  lines.push("## 8. Acceptance Decision");
  lines.push("");
  lines.push(`Acceptance Decision: ${receipt.acceptanceDecision}`);
  lines.push("");
  lines.push("A VERIFIED verification verdict is not an ACCEPT, SHARE, or RELEASE decision.");
  lines.push("");
  lines.push("## 9. Isolation and Safety Limitations");
  lines.push("");
  lines.push(`Isolation Level: ${makeDisplaySafe(receipt.verification.isolationLevel)}`);
  for (const limitation of ISOLATION_LIMITATIONS) {
    lines.push(`- ${limitation}`);
  }
  lines.push("");
  lines.push("This is not a sandboxed execution. Network, filesystem, and credentials are not isolated by an OS sandbox.");
  lines.push("");
  lines.push("## 10. Receipt Identity");
  lines.push("");
  lines.push(`Receipt Digest: ${makeDisplaySafe(receipt.receiptDigest)}`);
  lines.push(`Policy Digest: ${makeDisplaySafe(receipt.policy.policyDigest)}`);
  lines.push(`Policy Version: ${makeDisplaySafe(receipt.policy.policyVersion)}`);
  lines.push(`Freshness Policy: ${makeDisplaySafe(receipt.policy.freshnessPolicyId)}`);
  return lines.join("\n");
}

// src/engine/verification-export-service.ts
var ALLOWED_EXTENSIONS = /* @__PURE__ */ new Set([".json", ".md"]);
var UNC_OR_DEVICE_RE5 = /^(?:\\\\|\/\/|\\[?.]\\)/;
function e2eExportDirOverride(env, isPackaged, defaultName) {
  if (isPackaged) return null;
  if (env["AGENT_WORKBENCH_E2E"] !== "1") return null;
  const dir = env["AGENT_WORKBENCH_E2E_EXPORT_DIR"];
  if (!dir) return null;
  return (0, import_node_path8.join)(dir, defaultName);
}
var VerificationExportService = class {
  resolveSavePath;
  isPackaged;
  constructor(options = {}) {
    this.resolveSavePath = options.resolveSavePath ?? this.promptForSavePath;
    this.isPackaged = options.isPackaged ?? (() => true);
  }
  async export(request) {
    const { kind, receipt } = request;
    if (kind === "json" || kind === "both") {
      const jsonPath = request.jsonPath ?? await this.pickPath("verification-receipt.json");
      if (!jsonPath) return { ok: false, error: "save cancelled" };
      const jsonError = this.validatePath(jsonPath);
      if (jsonError) return { ok: false, error: jsonError };
      const jsonContent = JSON.stringify(receipt, null, 2);
      this.writeAtomic(jsonPath, jsonContent);
    }
    if (kind === "md" || kind === "both") {
      const mdPath = request.mdPath ?? await this.pickPath("verification-handoff.md");
      if (!mdPath) return { ok: false, error: "save cancelled" };
      const mdError = this.validatePath(mdPath);
      if (mdError) return { ok: false, error: mdError };
      const mdContent = renderHandoffMarkdown(receipt);
      this.writeAtomic(mdPath, mdContent);
    }
    return { ok: true, ...request.jsonPath ? { jsonPath: request.jsonPath } : {}, ...request.mdPath ? { mdPath: request.mdPath } : {} };
  }
  validatePath(path) {
    if (!path || UNC_OR_DEVICE_RE5.test(path)) return "output path must be a local drive path";
    const ext = (0, import_node_path8.extname)(path).toLocaleLowerCase("en-US");
    if (!ALLOWED_EXTENSIONS.has(ext)) return "output extension must be .json or .md";
    return null;
  }
  writeAtomic(path, content) {
    const dir = (0, import_node_path8.dirname)(path);
    const tmp = (0, import_node_path8.join)(dir, `.aw-export-${(0, import_node_crypto6.randomUUID)()}.tmp`);
    (0, import_node_fs7.writeFileSync)(tmp, content, "utf8");
    (0, import_node_fs7.renameSync)(tmp, path);
  }
  async pickPath(defaultName) {
    const override = e2eExportDirOverride(process.env, this.isPackaged(), defaultName);
    if (override) return override;
    return this.resolveSavePath(defaultName);
  }
  async promptForSavePath(defaultName) {
    const { dialog, BrowserWindow } = await import("electron");
    const win = BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0] ?? null;
    const options = {
      title: "Export Verification",
      defaultPath: defaultName,
      filters: [
        { name: "Verification artifacts", extensions: ["json", "md"] },
        { name: "All files", extensions: ["*"] }
      ]
    };
    const result = win ? await dialog.showSaveDialog(win, options) : await dialog.showSaveDialog(options);
    return result.canceled || result.filePath.length === 0 ? null : result.filePath;
  }
};

// src/shared/verification-receipt-builder.ts
var import_node_crypto7 = require("node:crypto");

// src/shared/verification-receipt-types.ts
var VERIFICATION_RECEIPT_SCHEMA = "aw-verification-receipt-v1";
var VERIFICATION_RECEIPT_DIGEST_PREFIX = "aw-verification-receipt-v1\0";

// src/shared/verification-receipt-builder.ts
function canonicalReceiptStringify(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalReceiptStringify(item)).join(",")}]`;
  }
  const record = value;
  const keys = Object.keys(record).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalReceiptStringify(record[key])}`).join(",")}}`;
}
function stableSort(items, key) {
  return items.slice().sort((a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
}
function assertUnique(ids, label, errorCode) {
  const seen = /* @__PURE__ */ new Set();
  for (const id of ids) {
    if (seen.has(id)) throw new Error(`${errorCode}: ${label} contains duplicate id`);
    seen.add(id);
  }
}
function buildVerificationReceipt(input) {
  assertUnique(input.criterionResults.map((c) => c.criterionId), "criterionResults", "DUPLICATE_CRITERION_ID");
  assertUnique(input.evidence.map((e) => e.evidenceId), "evidence", "DUPLICATE_EVIDENCE_ID");
  assertUnique(input.contract.criteria.map((c) => c.criterionId), "contract criteria", "DUPLICATE_CRITERION_ID");
  const contract = {
    ...input.contract,
    contractId: sanitizeHandoffText(input.contract.contractId),
    criteria: input.contract.criteria.map((c) => ({ criterionId: sanitizeHandoffText(c.criterionId), title: sanitizeHandoffText(c.title) }))
  };
  const workspace = {
    displayId: sanitizeHandoffText(input.workspace.displayId),
    repositoryIdentityDigest: sanitizeHandoffText(input.workspace.repositoryIdentityDigest)
  };
  const verification = {
    ...input.verification,
    recipeType: sanitizeHandoffText(input.verification.recipeType),
    displaySafeCommand: sanitizeHandoffText(input.verification.displaySafeCommand),
    executionStatus: sanitizeHandoffText(input.verification.executionStatus),
    isolationLevel: sanitizeHandoffText(input.verification.isolationLevel)
  };
  const policy = {
    ...input.policy,
    policyVersion: sanitizeHandoffText(input.policy.policyVersion),
    policyDigest: sanitizeHandoffText(input.policy.policyDigest),
    freshnessPolicyId: sanitizeHandoffText(input.policy.freshnessPolicyId)
  };
  const evidence = stableSort(input.evidence, (e) => e.evidenceId).map((e) => ({
    ...e,
    criterionId: sanitizeHandoffText(e.criterionId),
    policyDigest: sanitizeHandoffText(e.policyDigest),
    subjectDigest: sanitizeHandoffText(e.subjectDigest),
    observedAt: sanitizeHandoffText(e.observedAt),
    exclusionReason: e.exclusionReason === null ? null : sanitizeHandoffText(e.exclusionReason)
  }));
  const criterionResults = stableSort(input.criterionResults, (c) => c.criterionId).map((c) => ({
    ...c,
    criterionId: sanitizeHandoffText(c.criterionId),
    ruleId: sanitizeHandoffText(c.ruleId),
    decisionTrace: c.decisionTrace.map((line) => sanitizeHandoffText(line))
  }));
  const unresolvedItems = input.unresolvedItems.slice().sort().map((item) => sanitizeHandoffText(item));
  const digestPayload = {
    schemaVersion: VERIFICATION_RECEIPT_SCHEMA,
    contract,
    workspace,
    subject: input.subject,
    policy,
    verification,
    evidence,
    criterionResults,
    overallVerdict: input.overallVerdict,
    unresolvedItems,
    acceptanceDecision: input.acceptanceDecision
  };
  const receiptDigest = (0, import_node_crypto7.createHash)("sha256").update(VERIFICATION_RECEIPT_DIGEST_PREFIX + canonicalReceiptStringify(digestPayload), "utf8").digest("hex");
  return {
    schemaVersion: VERIFICATION_RECEIPT_SCHEMA,
    receiptDigest,
    contract,
    workspace,
    subject: input.subject,
    policy,
    verification,
    evidence,
    criterionResults,
    overallVerdict: input.overallVerdict,
    unresolvedItems,
    acceptanceDecision: input.acceptanceDecision
  };
}
function buildVerificationReceiptFromExecution(input) {
  const { contract, preview, execution } = input;
  const evidenceResult = execution.evidence;
  const unresolvedItems = [];
  if (execution.subjectChangedDuringVerification) unresolvedItems.push("SUBJECT_CHANGED_DURING_VERIFICATION");
  if (execution.commandStatus === "TIMEOUT") unresolvedItems.push("EXECUTION_TIMEOUT");
  if (execution.commandStatus === "CANCELLED") unresolvedItems.push("EXECUTION_CANCELLED");
  if (execution.commandStatus === "ERROR") unresolvedItems.push("EXECUTION_ERROR");
  if (!evidenceResult?.fresh) unresolvedItems.push("STALE_EVIDENCE");
  const criterion = execution.criterion;
  return buildVerificationReceipt({
    contract: {
      contractId: contract.title && contract.title.length > 0 ? contract.title : "contract-untitled",
      contractDigest: preview.contractDigest,
      criteria: [{ criterionId: CONTROLLED_VERIFICATION_CRITERION_ID, title: contract.title }]
    },
    workspace: { displayId: preview.workspaceDisplayId, repositoryIdentityDigest: preview.repositoryIdentity.displayId },
    subject: { subjectDigest: execution.subjectBeforeDigest, headOid: null, complete: execution.subjectStable },
    policy: { policyVersion: "r2b1-v1", policyDigest: preview.policyDigest, freshnessPolicyId: "evidence-freshness-v1" },
    verification: {
      recipeType: "node-test-v1",
      displaySafeCommand: execution.commandPreview,
      executionStatus: execution.commandStatus,
      exitCode: execution.exitCode,
      isolationLevel: execution.isolationLevels[0] ?? "PROCESS_BOUNDARY_ONLY",
      outputTruncated: execution.stdoutTruncated || execution.stderrTruncated
    },
    evidence: evidenceResult ? [{
      evidenceId: evidenceResult.evidenceId,
      criterionId: evidenceResult.criterionId,
      result: evidenceResult.status,
      valid: evidenceResult.valid,
      policyDigest: evidenceResult.policyDigest,
      subjectDigest: evidenceResult.subjectDigest,
      observedAt: evidenceResult.observedAt,
      exclusionReason: evidenceResult.valid ? null : "SUBJECT_CHANGED_DURING_VERIFICATION"
    }] : [],
    criterionResults: [{
      criterionId: CONTROLLED_VERIFICATION_CRITERION_ID,
      verdict: criterion.verdict,
      ruleId: criterion.ruleId,
      decisionTrace: criterion.decisionTrace
    }],
    overallVerdict: criterion.verdict,
    unresolvedItems,
    acceptanceDecision: "NOT_RECORDED"
  });
}

// scripts/aw-cli.mts
var VERSION = "0.1.0";
var EXIT = { OK: 0, NOT_VERIFIED: 1, ERROR: 2 };
function parseBase(argv) {
  const positional = [];
  const args = { cwd: "" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--git") args.git = argv[++i];
    else if (!a.startsWith("-")) positional.push(a);
  }
  args.cwd = positional[0] ?? "";
  return args;
}
function help() {
  return `aw \u2014 Agent Workbench verification CLI

USAGE
  aw <command> [options]

COMMANDS
  verify <cwd> --contract <file> [--test <rel>] [--git <exe>] [--out <dir>]
      Run controlled verification of <cwd> using the recipe at <rel> (default
      test/verify.test.mjs) against the contract in <file>. Writes an immutable
      JSON + Markdown receipt to --out (default <cwd>/receipts).
      Exit 0 = VERIFIED, 1 = FAILED / INSUFFICIENT_EVIDENCE, 2 = usage error.

  inspect <cwd> [--git <exe>]
      Read-only report: workspace identity, git state, trusted node.exe. Does
      NOT execute any recipe.

  init [<dir>]
      Scaffold contract.json and test/verify.test.mjs into <dir> (default '.').
      Does not touch git.

  --help, -h          Show this help.
  --version, -v       Print version.

ENVIRONMENT
  AGENT_WORKBENCH_NODE_EXECUTABLE   Trusted node.exe for the verify subprocess
                                    (needed when node.exe is not on PATH).
`;
}
function parseVerify(argv) {
  const positional = [];
  const args = { cwd: "", contract: "", test: "test/verify.test.mjs", out: "" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--contract") args.contract = argv[++i] ?? "";
    else if (a === "--test") args.test = argv[++i] ?? args.test;
    else if (a === "--git") args.git = argv[++i];
    else if (a === "--out") args.out = argv[++i] ?? "";
    else if (!a.startsWith("-")) positional.push(a);
  }
  args.cwd = positional[0] ?? "";
  return args;
}
function buildReceipt(record) {
  if (record.execution.state !== "executed") return null;
  return buildVerificationReceiptFromExecution({
    contract: record.contract,
    preview: record.preview,
    execution: record.execution
  });
}
async function cmdVerify(argv) {
  const args = parseVerify(argv);
  if (!args.cwd || !args.contract) {
    console.error("error: verify requires <cwd> and --contract <file>\n");
    console.error("  aw verify <cwd> --contract <contract.json> [--test <rel>] [--git <exe>] [--out <dir>]");
    return EXIT.ERROR;
  }
  const cwd = (0, import_node_path9.resolve)(args.cwd);
  let contract;
  try {
    contract = JSON.parse((0, import_node_fs8.readFileSync)(args.contract, "utf-8"));
  } catch (err) {
    console.error(`error: cannot read contract ${args.contract}: ${err instanceof Error ? err.message : String(err)}`);
    return EXIT.ERROR;
  }
  const mgr = new ControlledVerificationManager({
    workspaceProvider: () => createWorkspaceBinding(cwd),
    gitExecutable: args.git ?? void 0
  });
  const preview = await mgr.createPreview({ testPath: args.test, contract });
  console.log("preview: ok");
  console.log(`  workspace   ${preview.workspaceDisplayId}`);
  console.log(`  repository  ${preview.repositoryIdentity.displayName} @ ${preview.repositoryIdentity.head}`);
  console.log(`  command     ${preview.commandPreview}`);
  console.log(`  contract    ${preview.contractDigest.slice(0, 16)}\u2026`);
  const result = await mgr.confirmAndExecute(preview.confirmationId);
  if (result.state !== "executed") {
    console.log(`verdict: ${result.state}`);
    console.log(`  reason  ${"reason" in result ? result.reason : "unknown"}`);
    return EXIT.NOT_VERIFIED;
  }
  console.log(`verdict: ${result.criterion.verdict}`);
  console.log(`  status      ${result.commandStatus} (exit ${result.exitCode})`);
  console.log(`  subject     ${result.subjectStable ? "stable" : "CHANGED DURING VERIFICATION"}`);
  console.log(`  evidence    ${result.evidence.status} valid=${result.evidence.valid}`);
  console.log(`  rule        ${result.criterion.ruleId}`);
  const outDir = (0, import_node_path9.resolve)(args.out || (0, import_node_path9.join)(cwd, "receipts"));
  const record = mgr.getCompletedVerification();
  const receipt = record ? buildReceipt(record) : null;
  if (!receipt) {
    console.error("error: execution did not produce a receipt");
    return EXIT.ERROR;
  }
  (0, import_node_fs8.mkdirSync)(outDir, { recursive: true });
  const jsonPath = (0, import_node_path9.join)(outDir, "verification-receipt.json");
  const mdPath = (0, import_node_path9.join)(outDir, "verification-handoff.md");
  const exporter = new VerificationExportService({
    isPackaged: () => false,
    resolveSavePath: async (name) => (0, import_node_path9.join)(outDir, name)
  });
  const exp = await exporter.export({ kind: "both", receipt, jsonPath, mdPath });
  if (!exp.ok) {
    console.error(`error: receipt export failed: ${exp.error ?? ""}`);
    return EXIT.ERROR;
  }
  console.log(`receipt`);
  console.log(`  json        ${exp.jsonPath ?? ""}`);
  console.log(`  md          ${exp.mdPath ?? ""}`);
  console.log(`  digest      ${receipt.receiptDigest.slice(0, 16)}\u2026`);
  return result.criterion.verdict === "VERIFIED" ? EXIT.OK : EXIT.NOT_VERIFIED;
}
var INSPECT_CONTRACT = {
  title: "read-only inspection",
  goal: "report workspace identity and git state without executing anything",
  allowedPaths: ["*"],
  forbiddenPaths: [],
  acceptanceCriteria: ["workspace is readable"],
  knownRisks: ["read-only inspection; no recipe executed"]
};
async function cmdInspect(argv) {
  const args = parseBase(argv);
  if (!args.cwd) {
    console.error("error: inspect requires <cwd>\n\n  aw inspect <cwd> [--git <exe>]");
    return EXIT.ERROR;
  }
  const cwd = (0, import_node_path9.resolve)(args.cwd);
  let binding;
  try {
    binding = createWorkspaceBinding(cwd);
  } catch (err) {
    console.error(`error: ${err instanceof Error ? err.message : String(err)}`);
    return EXIT.ERROR;
  }
  console.log(`workspace   ${binding.workspaceDisplayId}`);
  const git = new GitVerificationService({ gitExecutable: args.git });
  const inspection = await git.inspect(cwd, INSPECT_CONTRACT);
  console.log(`git         ${inspection.repository.displayName} branch=${inspection.repository.branch} head=${inspection.repository.head}`);
  console.log(`  changed     ${inspection.changedCount}`);
  console.log(`  diffDigest  ${inspection.diffDigest.slice(0, 16)}\u2026${inspection.truncated ? " (truncated)" : ""}`);
  if (inspection.changes.length > 0) {
    console.log("  changes     (no contract scope; read-only)");
    for (const change of inspection.changes.slice(0, 20)) {
      console.log(`    ${change.changeType.padEnd(8)} ${change.path}`);
    }
    if (inspection.changes.length > 20) console.log(`    \u2026 and ${inspection.changes.length - 20} more`);
  }
  const node = resolveNode();
  console.log(`node        ${node.found ? `${node.version} @ ${node.executable}` : `NOT FOUND (${node.reason ?? ""})`}`);
  console.log("\ninspect is read-only; nothing was executed. Run `aw verify <cwd> --contract contract.json` to verify.");
  return EXIT.OK;
}
var CONTRACT_TEMPLATE = `{
  "title": "workspace verification",
  "goal": "Describe what this verification should establish about the workspace",
  "allowedPaths": ["src", "test"],
  "forbiddenPaths": [".git", "node_modules"],
  "acceptanceCriteria": ["State the acceptance criterion the recipe must prove"],
  "knownRisks": ["Describe what the recipe does not prove"]
}
`;
var TEST_TEMPLATE = `import test from 'node:test'
import assert from 'node:assert/strict'

test('workspace is verifiable', () => {
  assert.ok(true)
})
`;
async function cmdInit(argv) {
  const args = parseBase(argv);
  const dir = (0, import_node_path9.resolve)(args.cwd || ".");
  (0, import_node_fs8.mkdirSync)(dir, { recursive: true });
  const contractPath = (0, import_node_path9.join)(dir, "contract.json");
  const testPath = (0, import_node_path9.join)(dir, "test", "verify.test.mjs");
  if ((0, import_node_fs8.existsSync)(contractPath) || (0, import_node_fs8.existsSync)(testPath)) {
    console.error("error: contract.json or test/verify.test.mjs already exists; refusing to overwrite");
    return EXIT.ERROR;
  }
  (0, import_node_fs8.mkdirSync)((0, import_node_path9.join)(dir, "test"), { recursive: true });
  (0, import_node_fs8.writeFileSync)(contractPath, CONTRACT_TEMPLATE, "utf8");
  (0, import_node_fs8.writeFileSync)(testPath, TEST_TEMPLATE, "utf8");
  console.log(`created ${contractPath}`);
  console.log(`created ${testPath}`);
  console.log("\nnext:");
  console.log("  1. edit contract.json (allowedPaths / acceptanceCriteria)");
  console.log("  2. ensure this directory is a git repository root");
  console.log(`  3. run:  aw verify . --contract contract.json`);
  return EXIT.OK;
}
async function main() {
  const argv = process.argv.slice(2);
  const sub = argv[0];
  const rest = argv.slice(1);
  if (sub === "--help" || sub === "-h" || sub === "help") {
    console.log(help());
    return;
  }
  if (sub === "--version" || sub === "-v" || sub === "version") {
    console.log(`aw ${VERSION}`);
    return;
  }
  let code;
  if (sub === "verify") code = await cmdVerify(rest);
  else if (sub === "inspect") code = await cmdInspect(rest);
  else if (sub === "init") code = await cmdInit(rest);
  else if (sub !== void 0 && sub.startsWith("-")) {
    console.error(help());
    code = EXIT.ERROR;
  } else code = await cmdVerify(argv);
  process.exit(code);
}
main().catch((err) => {
  console.error("error:", err instanceof Error ? err.message : String(err));
  process.exit(EXIT.ERROR);
});
