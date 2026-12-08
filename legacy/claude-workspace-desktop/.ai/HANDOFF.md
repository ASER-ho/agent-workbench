# Handoff

## Current state

`P0_PRIVACY_REMEDIATION_CODE_READY_AWAITING_HISTORY_AND_BRAND_DECISION`

`GITHUB_PUBLICATION_NOT_READY`

Current code HEAD: `94bd277046c847462c8afa02ca66b76720bd770d`.

## Completed

- Removed developer-machine path defaults from production code.
- Replaced real-directory tests with temporary fixtures.
- Added raw, forward and JavaScript-escaped private path scanning.
- Verified production build, Node/static 45/45, Electron 25/25 and FS IPC 9/9.
- Verified current production output and a non-canonical temporary ASAR contain zero old private prefixes and zero local username/credential-shaped values.
- Preserved and invalidated old Alpha evidence.

## Intentional local state

- `docs/alpha/ARTIFACT_CHECKSUMS.md` retains the uncommitted R4-F1 correction and an INVALIDATED marker.
- Old `dist/` artifacts remain on disk for historical audit only and must not be uploaded or cited as release candidates.

## Required human decisions

1. History:
   - rewrite the polluted root and every descendant, then reconstruct/retire three tags; or
   - create a clean orphan/squashed public history and retain the original repository/bundle offline.
2. Brand:
   - keep Claude Workspace Desktop for this Alpha with explicit non-official positioning; or
   - migrate to Agent Workbench after deciding appId namespace and userData policy.

Do not proceed to canonical artifact generation or any GitHub write until both decisions are explicit.
