# Next Task

## Decision gate

Current state:

`P0_PRIVACY_REMEDIATION_CODE_READY_AWAITING_HISTORY_AND_BRAND_DECISION`

Before any canonical rebuild or GitHub publication work:

1. Select history handling:
   - Option A: rewrite all affected reachable history and reconstruct/retire the three tags.
   - Option B: create a clean orphan/squashed public history while retaining the full original repository and bundle offline.
2. Select brand handling:
   - keep Claude Workspace Desktop for this Alpha with a non-official disclaimer;
   - or migrate to Agent Workbench after choosing a publisher-controlled appId namespace and userData policy.
3. Only after both decisions:
   - execute the authorized history operation;
   - implement the authorized brand changes;
   - rerun full tests and generate new canonical artifacts from the final approved source.

Do not upload or cite any existing `dist/` installer, ASAR, or blockmap as a release candidate.

Still prohibited: history rewrite without approval, remote mutation, push, tag creation/move, GitHub repository/Release creation, and artifact upload.
