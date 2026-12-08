# Agent Workbench Verification Handoff

## 1. Verification Summary

Overall Verification Verdict: VERIFIED
Receipt Schema: aw-verification-receipt-v1
Verification rule: EVAL\_V1\_PASS\_WITHOUT\_FAIL

## 2. Contract and Criteria

Contract ID: AW production build intact
Contract Digest: 943f9cc801d7b5449eda096c040bd677bc456b46c6a9362366a4ceec68be5221
- C-FUNCTIONAL-VERIFIED: AW production build intact

## 3. Verified Code Subject

Subject Digest: 667ff179a1614dca1b8c25806eeac25ebe01c1ba6ed0c052092c1edccafa1eaf
HEAD: null
Snapshot Complete: yes

## 4. Verification Command

Recipe: node-test-v1
Command: 
Execution Status: PASS
Exit Code: 0
Isolation: PROCESS\_BOUNDARY\_ONLY
Output Truncated: no

## 5. Criterion Results

- C-FUNCTIONAL-VERIFIED: VERIFIED (rule EVAL\_V1\_PASS\_WITHOUT\_FAIL)

## 6. Evidence Exclusions

No evidence exclusions recorded.

## 7. Unresolved Items

No unresolved items recorded.

## 8. Acceptance Decision

Acceptance Decision: NOT_RECORDED

A VERIFIED verification verdict is not an ACCEPT, SHARE, or RELEASE decision.

## 9. Isolation and Safety Limitations

Isolation Level: PROCESS\_BOUNDARY\_ONLY
- PROCESS_BOUNDARY_ONLY
- NO_FILESYSTEM_SANDBOX
- NETWORK_NOT_ENFORCED
- ALLOWLISTED_ENVIRONMENT
- WORKSPACE_FIXED_CWD

This is not a sandboxed execution. Network, filesystem, and credentials are not isolated by an OS sandbox.

## 10. Receipt Identity

Receipt Digest: f16c2844baec35cbbf448e0b480048347de3c84badaf9868edc2ed4f04956339
Policy Digest: a8d6744b10acd78f5eebb86e210f53735348fd0478da52d020f1b9439ce76d0f
Policy Version: r2b1-v1
Freshness Policy: evidence-freshness-v1