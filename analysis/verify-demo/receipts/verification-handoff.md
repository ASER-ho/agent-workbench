# Agent Workbench Verification Handoff

## 1. Verification Summary

Overall Verification Verdict: VERIFIED
Receipt Schema: aw-verification-receipt-v1
Verification rule: EVAL\_V1\_PASS\_WITHOUT\_FAIL

## 2. Contract and Criteria

Contract ID: Demo verify
Contract Digest: 207717ef86b155fe9830c1fc2d2c259ebd7bc6579c400928b14e465c58151dc1
- C-FUNCTIONAL-VERIFIED: Demo verify

## 3. Verified Code Subject

Subject Digest: 9213b318104f72a0701fefab8cffb93fcf07db01a170dabf1dc1b8b05967d4d2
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

Receipt Digest: 5e0c0b4ed2617993bc289e6bf66d38bd91bf29cefd51fb7d86a2ce39ddadc5f2
Policy Digest: a8d6744b10acd78f5eebb86e210f53735348fd0478da52d020f1b9439ce76d0f
Policy Version: r2b1-v1
Freshness Policy: evidence-freshness-v1