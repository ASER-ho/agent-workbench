# Local Alpha Report

> **INVALIDATED — P0 PRIVACY BLOCKER (2026-07-25):** Retained for historical audit only. No artifact described here is a current release candidate. See `P0_PRIVACY_REMEDIATION_REPORT.md`.

## Result

`CURRENT_HEAD_ARTIFACT_READY_FOR_DUAL_REVIEW`

The final local installer is mapped to exact source commit `327ab08ad83e348b20066348b08252903d5d8ea1`. See `HEAD_ARTIFACT_REBUILD_327AB08.md` and `ARTIFACT_CHECKSUMS.md`.

## Fresh-clone evidence

- New local no-hardlink clone; empty `node_modules`; detached at exact source commit.
- `npm ci`: 375 packages; Electron 42.4.1 and node-pty win32-x64 prebuild verified.
- Production build: main 22 / preload 2 / renderer 56 modules.
- Node tests: 29/29.
- Electron E2E: 16/16.
- Browser smoke: 3 passed / 4 explicitly skipped / 0 failed.
- Pack, ASAR gate, packed launch and dist: PASS.

## Artifact and privacy evidence

- Installer: `Claude Workspace Setup 0.1.0-alpha.1.exe`
- Bytes: `105112478`
- SHA-256: `A3A90F104469DB46D0D33BF586526B46F735FAEC871BBFE9885014061594E3CE`
- Authenticode: `NotSigned`
- ASAR, installer printable strings, blockmap, credential-shaped string, private path and username scans: PASS.
- Generic absolute-path candidates were upstream node-pty build paths, a sanitizer placeholder and an upstream toolchain string; none matched the local username or private workspace roots.

## Installation lifecycle

- Current-user isolated install and installed launch: PASS.
- Installed ASAR hash matched canonical ASAR.
- Installed normal Session lifecycle and stop-timeout ownership regression: PASS.
- Uninstall removed target/HKCU/managed shortcut; process residue `0`.
- Non-app-managed sentinel and pre-existing shortcut hashes were unchanged.

## Git and release invariants

- Source remote: empty.
- Historical tags: unchanged.
- Push performed: NO.
- New tag created: NO.
- Release created: NO.
- Working tree is reverified clean after the evidence commit.

## Boundaries

This state is local fixture-only Alpha evidence, not public release approval. Installer signing, online dependency audit, legacy renderer/Electron hardening, final reparse-point race and app-quit behavior when the OS refuses termination remain outside this acceptance.
