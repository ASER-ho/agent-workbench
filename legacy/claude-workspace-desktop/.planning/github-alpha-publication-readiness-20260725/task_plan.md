# GitHub Alpha Publication Readiness — 2026-07-25

## Goal

Reach `GITHUB_PUBLICATION_READY_AWAITING_HUMAN_AUTHORIZATION` using local-only evidence and documentation work, or stop with `GITHUB_PUBLICATION_NOT_READY` if a real blocker is found.

## Hard boundaries

- Artifact source commit is `58635c4`; repository evidence baseline is `9830fd3`.
- Do not modify product source, tests, dependencies, lockfile, build config, product resources, installer, ASAR, or blockmap.
- Do not rebuild or repackage canonical artifacts.
- Do not add a remote, push, create or move a tag, create a GitHub repository or Release, or upload artifacts.
- Do not launch a real Agent or read any secret.
- Obsidian project overview may be updated only as required by Task 11; other vault notes remain read-only.

## Phases

- [x] P1 Load task, reconcile Obsidian context, verify repository baseline
- [ ] P2 Classify `58635c4..9830fd3`, locate and close R4-F1, recheck canonical hashes, create evidence-only commit
- [ ] P3 Audit naming, version/tag strategy, feature claims, and public repository surface
- [ ] P4 Prepare release notes, installation/checksum guide, limitations, security/privacy, and publication metadata
- [ ] P5 Update the Obsidian project overview with current verified state
- [ ] P6 Run final local publication audit, independent review, release-doc commit, and final Git invariants

## Stop conditions

- Any canonical artifact hash changes.
- R4-F1 is not documentation-only.
- Product source/build/dependency/resource changes become necessary.
- Installer does not map to artifact source.
- A secret/private-data history issue is confirmed.
- Browser smoke contains an actual failure mislabeled as PASS.
- Existing audit reports materially conflict.
- Continuing requires GitHub access, artifact rebuild, a real Agent, or a secret.

