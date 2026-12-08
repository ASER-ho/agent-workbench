# local-alpha-rc-rebuild-from-head-327ab08

## Goal

Prove that the final local Alpha installer is rebuilt from source commit `327ab08` and is ready for dual review without remote, push, tag, or Release mutations.

## Phases

- [x] P1 Preflight and isolated clone
- [x] P2 Fresh npm ci, build, Node, Electron, browser, pack, dist
- [x] P3 Artifact mapping and privacy scans
- [x] P4 Isolated install, installed launch, session lifecycle, cleanup and uninstall
- [ ] P5 Status-document correction, independent review, local commit and post-commit verification (in progress)

## Hard boundaries

- Source HEAD must begin at `327ab08`; source working tree must be clean.
- Source remote remains empty; no push, new tag, or Release.
- No real Agent, real secret, paid API, or external upload.
- Install/uninstall only the isolated F-drive target and app-managed HKCU/shortcut entries created by this run.
- A sentinel non-app-managed file must survive uninstall unchanged.

## Success state

`CURRENT_HEAD_ARTIFACT_READY_FOR_DUAL_REVIEW`
