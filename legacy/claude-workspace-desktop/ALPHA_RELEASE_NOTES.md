# Claude Workspace Desktop Alpha Release Notes

## Current Alpha Candidate

- Public direction: Agent Workbench.
- Implementation codename: Claude Workspace Desktop / CWD.
- Source/build commit: `327ab08ad83e348b20066348b08252903d5d8ea1`.
- Package version: `0.1.0-alpha.1`.
- Source working tree: clean before the current-HEAD rebuild; reverified after evidence commit.
- Source remote: empty.
- Historical milestone tags remain unchanged: `v0.1.0-p1g-stable`, `v0.1.0-p2b-secure-config`, `v0.1.0-p3-runtime-provider`.
- Push performed: NO. New tag created: NO. Release created: NO.

## Current verified local scope

- Stage A Project Entry Closure: bilingual UI, fixed secret mask, display-safe paths and launch gates.
- Stage B fixture-only Session: deterministic local stub, readiness, explicit confirmation, start/input/stop/crash/timeout and close cleanup.
- Stage C fixture-only Controlled Action: immutable preview/approval binding, direct fixed execution, diff/result/receipt/handoff/Safe Share.
- Stage D local packaging: clean-clone npm ci/build/tests/pack/dist, ASAR gate, packed launch, privacy scan, current-user isolated install/launch/uninstall.

## Current verification snapshot

- Production build: PASS; main 22 / preload 2 / renderer 56 modules.
- Node tests: 29/29.
- Electron E2E: 16/16.
- Browser smoke: 3 passed / 4 explicitly skipped / 0 failed; it does not replace Electron E2E.
- Pack and dist: PASS from the exact source/build commit.
- Installer: `Claude Workspace Setup 0.1.0-alpha.1.exe`, 105112478 bytes.
- Installer SHA-256: `A3A90F104469DB46D0D33BF586526B46F735FAEC871BBFE9885014061594E3CE`.
- Artifact mapping: `docs/alpha/HEAD_ARTIFACT_REBUILD_327AB08.md`.

## Not public-release ready

- Real external Agent/provider integration remains outside the fixture-only acceptance.
- Legacy renderer file IPC and Electron sandbox/CSP/external-scheme hardening remain incomplete.
- Final parent reparse-point swap resistance remains unobserved.
- App quit while the OS continuously refuses child termination remains unobserved.
- Installer is unsigned; online dependency audit was not performed.
- Bit-for-bit NSIS reproducibility across separate build invocations is not claimed.
- No remote, push, new tag or Release action is authorized or performed.
