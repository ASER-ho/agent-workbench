# local-alpha-rc-rebuild-from-head-327ab08 — run 6e606ee4

## Goal

Prove the final installer is generated from exact source commit `327ab08ad83e348b20066348b08252903d5d8ea1` and reach `CURRENT_HEAD_ARTIFACT_READY_FOR_DUAL_REVIEW` without remote, push, tag, or Release mutations.

## Phases

- [x] P1 Preflight and genuinely fresh isolated clone
- [x] P2 npm ci, build, Node, Electron, browser, pack, dist
- [x] P3 Artifact mapping and privacy scans
- [x] P4 Isolated install, installed launch, Session lifecycle, cleanup and uninstall
- [x] P5 Status-document correction, independent review, local commit and final invariants

## Hard boundaries

- Source remote remains empty; no push, tag, or Release.
- No real Agent, secret, paid API, or external upload.
- Install/uninstall only the run-specific F-drive sandbox and app-managed HKCU/shortcut entries.
- Preserve and hash-check a non-app-managed sentinel outside the install target.

## Clone

`<local>`
