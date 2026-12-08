# P0 Privacy Remediation Report

Date: 2026-07-25

Status: `P0_PRIVACY_REMEDIATION_CODE_READY_AWAITING_HISTORY_AND_BRAND_DECISION`

Publication status: `GITHUB_PUBLICATION_NOT_READY`

## Scope and stop boundary

This report supersedes prior “current release candidate” status claims. All previously generated installers, ASAR files, blockmaps, hashes, installation reports, and dual-review readiness records are retained as historical evidence but are INVALIDATED and must not be uploaded or cited as current release candidates.

This phase changed local product code and tests only to remediate private path defaults. It did not rewrite Git history, migrate the product brand, generate a canonical installer, create or move tags, add a remote, push, create a repository or Release, or upload artifacts.

## Verified facts

### Baseline

- Pre-action HEAD: `9830fd3b6aff991466c1f54d06957e874f0dfacb`.
- Pre-action staged state: only `docs/alpha/ARTIFACT_CHECKSUMS.md` was staged.
- The staged diff changed the R4-F1 blockmap byte count from `109846` to `110000` and added a correction note.
- The R4-F1 change was unstaged without being discarded or committed.
- Post-remediation code HEAD: `94bd277046c847462c8afa02ca66b76720bd770d`.
- Remote output remained empty.
- Existing tags remained unchanged:
  - `v0.1.0-p1g-stable`
  - `v0.1.0-p2b-secure-config`
  - `v0.1.0-p3-runtime-provider`

### Root cause

- The earliest reachable introduction is root commit `220a834fdd1e7c8e450506bd3a1ee1c9c8356f2e`.
- That root commit already contained production private paths. Commit `1c4ec99d814e0a73fcf9755535d55d319cd07b72` later centralized them in `src/main/utils/paths.ts`; it was not the first introduction.
- Before remediation, `src/main/utils/paths.ts` embedded three JavaScript-escaped developer-machine paths and used them whenever no override was active.
- The defaults propagated into `out/main/index.js` and the invalidated `app.asar`.
- Production consumers included workspace refresh, FS IPC authorization, capsule/project storage, settings and API operations, diagnostics, maintenance, share packaging, and the legacy Claude process cwd/settings path.
- The defect was not string-only. On other machines it could reject the real workspace, fail process launch and settings operations, report false diagnostics, create wrong directories, or operate on an unintended same-named path.
- The Electron FS E2E used the wrong environment variable name and T1/T8/T9 directly depended on the developer workspace. T9 created and deleted a file in that real tree.

### Reachable and unreachable Git history

- Pre-remediation baseline reachable commits: 77.
- Pre-remediation merge commits: 0.
- Baseline commits containing an escaped private path: 77/77.
- Baseline commits containing a raw private prefix: 42/77.
- Current pre-remediation HEAD tracked-tree count:
  - raw private prefix: 0
  - JavaScript-escaped private prefix: 4
- All branch/tag tips were affected.
- Unique reachable blobs: 354; affected blobs: 23; raw occurrences: 4; escaped occurrences: 31.
- Commit-snapshot cumulative count: raw 118; escaped 372.
- Unreachable objects reported by `git fsck --unreachable --no-reflogs --full`:
  - commits: 6
  - trees: 28
  - blobs: 75
- Each unreachable commit tree referenced the affected path blob. The unreachable blobs themselves had zero raw/escaped prefix matches because the commits reused a still-reachable blob.
- Unreachable objects are recorded separately and are not automatically treated as a remote-publication blocker.

### Invalidated artifact mapping

- The physical installer/blockmap/ASAR still present in `dist/` match the historical `58635c4` hash set in `ARTIFACT_CHECKSUMS.md`.
- Several `.ai` and Alpha documents describe a different `327ab08` artifact set.
- These conflicting historical sets are all invalidated. No one is a current release candidate.

## Changes made

### `fix: remove private local path defaults`

Commit: `131d0fb`

- Removed all developer-machine default constants.
- Added validated main-process runtime path configuration.
- Enforced explicit errors for missing or relative configuration.
- Configured app-managed workspace/settings/backups from Electron `app.getPath(...)`.
- Configured package source from `app.getAppPath()` and share output from `app.getPath('downloads')`.
- Kept the test-only environment override gated by `AGENT_WORKBENCH_E2E=1`.
- Bound user-selected workspace paths inside the main process without returning the full path to the renderer.
- Replaced fixed Windows temp fallback with `os.tmpdir()` and separated package source from export output.

### `test: replace machine-specific paths with temporary fixtures`

Commit: `71d3af0`

- Replaced real workspace dependencies with `mkdtempSync(tmpdir())` fixtures.
- Corrected Electron E2E to use `AGENT_WORKBENCH_FIXTURE_ROOT`.
- Added explicit no-configuration, absolute/relative, selected-workspace, Windows separator, case, traversal, sibling, and prefix-collision coverage.
- Converted the FS boundary unit file to the Node test runner and added `test:fs`.
- Removed machine-specific sanitizer fixture paths.

### `test: detect raw and escaped private paths`

Commit: `94bd277`

- Added `scripts/private-path-scan.mjs`.
- Added static tests for raw, forward-slash, JavaScript-escaped, case-insensitive, system-root, temporary-file, and configured-username detection.
- Added `test:privacy` and integrated the scanner tests into `test:static`.

## Test and scan evidence

- Production build: PASS; main 22 modules, preload 2 modules, renderer 56 modules.
- Node unit/static tests: 45 passed, 0 failed, 0 skipped.
  - fixture paths: 4/4
  - FS boundary: 9/9
  - stub session: 6/6
  - controlled action: 11/11
  - static suite: 15/15
- Electron E2E: 25 passed, 0 failed, 0 skipped.
- Existing FS IPC Electron safety tests: 9/9.
- Temporary unpacked pack from current HEAD: PASS.
- Temporary ASAR:
  - path: local C-drive verification directory only
  - bytes: `4120994`
  - SHA-256: `1D5C29E5325ADD8289AF926CE45914A3CF1247CC78F3AE32D8D5FABEDCD3184B`
  - release status: non-canonical verification artifact
- Temporary pack generated no installer and no blockmap.
- Packed ASAR structure gate: PASS, 295 entries.
- Packed application isolated-fixture launch: PASS.
- Current exact private-prefix counts:
  - source: raw 0, escaped 0, forward 0
  - tests: raw 0, escaped 0, forward 0
  - production output: raw 0, escaped 0, forward 0
  - temporary ASAR: raw 0, escaped 0, forward 0
  - extracted temporary ASAR tree: raw 0, escaped 0, forward 0
- Credential-shaped production output/ASAR counts:
  - `sk-` token: 0
  - GitHub token: 0
  - Slack token: 0
  - Bearer value: 0
  - local username: 0

## Inferences

- Because the original root commit is affected and the history is linear, a reachable-history rewrite will change all 77 commit IDs even if only affected blobs are rewritten.
- A clean public history is operationally simpler than rewriting all existing local history because no remote, public tag, or Release exists. It is not automatically more transparent; the squash/import decision must be disclosed.
- The long-term public brand should preferably avoid an official Anthropic product impression, but the replacement appId namespace cannot be selected safely until the publisher identity and migration policy are decided.

## Unknown or unverified items

- Which history strategy will be authorized.
- Which public brand will be authorized.
- The publisher-controlled reverse-DNS namespace for a future appId.
- Whether an Agent Workbench rename should migrate or intentionally reset existing Alpha user data.
- Installed upgrade behavior after any future appId/productName change.
- Share-package behavior from an installed ASAR source was not exercised in this P0 pass.
- `MODEL_ROLLBACK` accepts a renderer-provided snapshot path without constraining it to the backup directory; this is a separate IPC security item and was not mixed into the three P0 commits.

## Remaining risks

- The 77-commit pre-remediation baseline and all three existing tag targets remain reachable and contain private paths.
- Six unreachable commits still reference the affected blob locally.
- Old installer/ASAR/blockmap files remain on disk as invalidated historical artifacts.
- The public brand and appId decision is unresolved.
- Existing R4-F1 blockmap-size correction remains intentionally unstaged and uncommitted.
- No canonical artifact exists for the remediated source.

## History handling alternatives

### Option A: rewrite affected reachable history

- Scope: the polluted root, every current descendant, and all three existing tags. The audited pre-remediation baseline contained 77 commits; later remediation/status commits are descendants.
- Effect: every current reachable commit ID changes because the root commit is rewritten, including descendants whose own snapshots are already clean.
- Tooling: use a fresh safety clone and `git filter-repo` with an explicit byte-replacement/blob callback; do not run directly on the only working repository.
- Backup/rollback:
  - create an offline `git bundle` containing all original refs;
  - record original branch/tag object IDs;
  - retain the untouched source repository until verification completes;
  - rollback by discarding the rewritten clone and restoring refs from the bundle.
- Tag handling: recreate annotated tags on rewritten commits, or retire the three historical tags as invalidated local-only tags.
- Verification:
  - enumerate `git rev-list --all`;
  - scan every reachable tree with `git grep`;
  - scan unique reachable blobs with `git cat-file --batch`;
  - verify all branch/tag tips;
  - separately report `git fsck --unreachable --no-reflogs --full`;
  - only if full local object erasure is required, perform explicitly authorized reflog expiry and garbage collection after the rewritten repository is accepted.
- Risk: semantic builds of old commits may no longer be reproducible if byte replacements redact code literals without reconstructing the runtime logic at every historical point.

### Option B: create a clean public history

- Create an orphan public branch or a new repository from the approved current tree after the brand decision.
- Use one audited root commit or a small set of deliberately reconstructed commits.
- Preserve locally:
  - the complete original repository;
  - an offline bundle of all original branches and tags;
  - this P0 report and the original-to-public commit mapping.
- Do not publish the three current tags; recreate only approved public tags after a canonical rebuild.
- Preserved publicly: current source state, current tests, public documentation, and an explicit provenance statement.
- Lost publicly: the original 77-commit development narrative, original commit IDs, and direct ancestry.
- Transparency risk: a squash can look like history concealment. Mitigation requires an explicit statement that the public history was rebuilt to remove local private paths, while the original audit history is retained privately.

### Recommendation

Recommend Option B for the first public repository because the repository is small, linear, has no remote publication, and every reachable commit is affected. Preserve the full original history offline and publish a concise provenance disclosure. Option A is preferable only if preserving the exact development narrative outweighs its larger verification and tag-reconstruction cost.

No history operation was executed.

## Brand handling alternatives

### Option 1: keep Claude Workspace Desktop for this Alpha

- Keep package name `claude-workspace-desktop`.
- Keep productName `Claude Workspace`.
- Keep appId and AppUserModelId `com.claude.workspace-desktop`.
- Keep installer naming derived as `Claude Workspace Setup 0.1.0-alpha.1.exe`.
- Unify mixed UI/docs to the current brand and add a prominent non-official, non-Anthropic affiliation disclaimer.
- Advantages: smallest engineering change; best chance of preserving current Alpha upgrade and userData continuity.
- Risks: highest trademark and official-product confusion risk; a disclaimer reduces but does not eliminate that risk.
- Retest required: build, full Electron E2E, installer install/upgrade/uninstall, shortcuts, registry, userData, pack/dist, and all privacy scans.

### Option 2: migrate this rebuild to Agent Workbench

- Candidate package name: `agent-workbench-desktop`.
- Candidate productName: `Agent Workbench`.
- Candidate installer: `Agent Workbench Setup 0.1.0-alpha.1.exe`.
- Do not choose a new appId until the publisher supplies a controlled reverse-DNS namespace.
- Update package metadata, lockfile identity, window/HTML titles, AppUserModelId, locales, UI copy, capsule defaults, share-package text, documentation, assertions, and installer verification.
- Decide which internal compatibility keys remain (`localStorage`, IPC event names, fallback directories) instead of performing a blind global replacement.
- Advantages: lower official Anthropic confusion risk and lower external migration cost before the first valid public release.
- Risks: changing appId/productName can create side-by-side installs, break upgrades, change shortcuts/registry identity, and move Electron userData. Secrets, config, and Chromium storage require an explicit migration or an explicit Alpha reset policy.
- Retest required: all P0 tests plus install, upgrade/side-by-side, userData migration, SecretStore, registry, shortcuts, uninstall, pack/dist, and privacy scans.

### Recommendation

Keep brand changes out of the P0 commits. For long-term public distribution, prefer Agent Workbench before the first valid public artifact, but only after the publisher namespace and userData migration/reset policy are explicitly selected.

No brand or appId change was executed.

## Git and publication invariants

- Remote modified: NO
- Push performed: NO
- New tag created: NO
- Release created: NO
- Artifacts uploaded externally: NO
- Git history rewritten: NO
- Brand migrated: NO
- Canonical artifacts generated: NO

