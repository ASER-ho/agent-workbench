# P0 Privacy Remediation Plan

## Goal

Remove developer-machine absolute path defaults from product code and tests, add raw/escaped privacy regression coverage, verify current build and a temporary ASAR, then stop before history rewriting, brand migration, or publication.

## Current Phase

Complete

## Phases

### Phase 1: Baseline recovery
- [x] Capture staged diff and Git state before action.
- [x] Unstage the R4-F1 evidence correction without discarding it.
- [x] Capture Git state after action.
- [x] Choose preservation strategy for invalidated Alpha evidence.
- **Status:** complete

### Phase 2: Root-cause and reachability audit
- [x] Audit `src/main/utils/paths.ts` and all production call sites.
- [x] Audit tests, package/build configuration, build output, ASAR, commits, branches, tags, and unreachable objects.
- [x] Count raw and JavaScript-escaped private path occurrences.
- [x] Identify the earliest introducing commit.
- **Status:** complete

### Phase 3: Minimal remediation design
- [x] Publish the design and affected-file list before code edits.
- [x] Confirm runtime, user-selection, test-only environment, and missing-path behavior.
- **Status:** complete

### Phase 4: Implementation and atomic commits
- [x] `fix: remove private local path defaults`
- [x] `test: replace machine-specific paths with temporary fixtures`
- [x] `test: detect raw and escaped private paths`
- **Status:** complete

### Phase 5: Verification
- [x] Run focused unit and Electron FS IPC tests.
- [x] Run the full local test/build suites required by the changed surface.
- [x] Build a non-canonical temporary packaged app and scan its ASAR.
- [x] Scan current production output and verify no private path variants.
- **Status:** complete

### Phase 6: Decision report and stop
- [x] Prepare reachable-history rewrite and clean-public-history alternatives.
- [x] Audit brand identity and prepare two isolated brand alternatives.
- [x] Update local execution/status report without declaring artifacts publishable.
- [x] Stop at the required history and brand decision point.
- **Status:** complete

## Key Constraints

- No GitHub writes, remote changes, push, new tag, Release, or upload.
- No history rewrite or brand migration in this phase.
- No canonical artifact generation.
- Preserve invalidated evidence; do not delete it.
- Keep the existing R4-F1 correction unstaged and out of remediation commits.

## Decisions

| Decision | Rationale |
| --- | --- |
| Preserve old Alpha evidence and archive/mark it INVALIDATED instead of restoring it as current evidence | The files retain audit provenance, while their privacy claims and artifact eligibility are no longer valid. |
| Keep R4-F1 as an unstaged worktree-only change | The user explicitly prohibited committing it with P0 source remediation. |
| Use temporary output paths for build/ASAR verification | Prevents invalidated canonical artifacts from being overwritten or confused with new release candidates. |

## Errors

| Error | Attempt | Resolution |
| --- | ---: | --- |
| `session-catchup.py` could not run because PATH `python` resolves to the Microsoft Store alias | 1 | Continue with explicit plan files; use the bundled workspace Python only if catch-up tooling is needed later. |

