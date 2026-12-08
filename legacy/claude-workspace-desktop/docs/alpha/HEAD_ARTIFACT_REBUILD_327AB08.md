# Current HEAD Artifact Rebuild — 327ab08

> **INVALIDATED — P0 PRIVACY BLOCKER (2026-07-25):** Retained for historical audit only. The referenced installer, ASAR and blockmap must not be uploaded or cited as release candidates. See `P0_PRIVACY_REMEDIATION_REPORT.md`.

## Result

`CURRENT_HEAD_ARTIFACT_READY_FOR_DUAL_REVIEW`

The canonical local Alpha installer was rebuilt in a new no-hardlink clean clone from exact source commit `327ab08ad83e348b20066348b08252903d5d8ea1`.

## Artifact-to-commit mapping

- Source commit: `327ab08ad83e348b20066348b08252903d5d8ea1`
- Source tree: `868c515edfb314af2814997a6d6665529727c521`
- `package-lock.json` SHA-256: `54715C432BA12977CC9E27544C3411D5E33CCF7D1105C65C88EFE42E8DC3AD16`
- Installer: `Claude Workspace Setup 0.1.0-alpha.1.exe`
- Installer bytes: `105112478`
- Installer SHA-256: `A3A90F104469DB46D0D33BF586526B46F735FAEC871BBFE9885014061594E3CE`
- Blockmap bytes: `109828`
- Blockmap SHA-256: `D0DD9C1031277E959508D4361121414B51CDDC73D2F68CE85DBDCCD853EEA7C2`
- ASAR bytes: `4117298`
- ASAR SHA-256: `77C4B7D866DA072A971716BD547EFBA94E3B59F34E06862AE6F5DBF22DF83B5A`
- Authenticode: `NotSigned`

## Fresh-clone chain

- `npm ci`: PASS; 375 packages; Electron 42.4.1 and win32-x64 node-pty prebuild verified.
- Production build: PASS; main 22 / preload 2 / renderer 56 modules.
- Node tests: 29/29 PASS.
- Electron E2E: 16/16 PASS.
- Browser smoke: 3 passed / 4 explicitly skipped / 0 failed.
- Pack, canonical ASAR gate, packed launch and dist: PASS.

## Privacy and lifecycle

- ASAR privacy scan: PASS.
- Installer printable-string privacy scan: PASS.
- Blockmap, credential-shaped string, private absolute-path and username scans: PASS.
- Generic absolute-path candidates were adjudicated safe: upstream node-pty build paths, a sanitizer placeholder and an upstream toolchain string; none matched the local username or private workspace roots.
- Current-user isolated install and installed launch: PASS.
- Installed ASAR SHA-256 exactly matched the canonical ASAR.
- Installed normal Session stub lifecycle: PASS.
- Installed stop-timeout regression: PID retained, relaunch blocked, retry recovery PASS.
- Uninstall: target, HKCU key, managed shortcut and related processes removed.
- Non-app-managed sentinel and pre-existing shortcut hashes were unchanged by uninstall.

## Git and release invariants

- Source working tree was clean at artifact build commit `327ab08`; the following local evidence-only commit changes documentation/comments, not artifact source bytes.
- The evidence-only commit working tree is reverified clean after commit.
- Source remote remained empty.
- Historical tags remained unchanged; no new tag was created.
- No push or Release was performed.
- This is a local fixture-only Alpha artifact, not a public distribution approval.
