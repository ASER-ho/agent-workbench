# Alpha Control Log

## 2026-07-17 — Stage A sealed

- Observation: build PASS; unit 1/1; static 7/7; Electron E2E 7/7; process scan PASS.
- Reviewer: approved with no remaining Critical/Important.
- Control action: local commit `f52c6b5`.
- Boundary: remote empty; no push, tag, release, real Agent, real secret, system mutation, or external upload.

## 2026-07-17 — Stage B entry

- Loji observation: largest control error was the absence of an isolated Session lifecycle; the legacy terminal path was not reused.
- UI control: high-contrast developer-tool surface, visible focus, explicit state, one primary launch action, native disabled semantics, actionable recovery.
- Control action: independent stub Adapter, structured readiness, immutable confirmation plan, single Session state machine, deterministic lifecycle tests.

## 2026-07-18 — Stage B sealed

- Observation: production build PASS; Node 13/13; Electron E2E 12/12; browser smoke 3 passed / 4 explicitly skipped; process scan PASS.
- Safety correction: preload legacy launch bridge removed; main legacy start hard-rejected; safe workspace label and stale Capsule refresh fixed; starting/running close cleanup verified.
- UI audit: bilingual status, focus, native disabled, dialog semantics, recovery path and contrast accepted; `PRODUCT.md` not created without separate authorization.
- Reviewer: no Critical/Important; approved seal.
- Control action: local commit `3364e31`.
- Boundary: fixture-only; no real Agent, secret, network, system mutation, push, tag, release, or remote change.

## 2026-07-18 — Stage C sealed

- Observation: production build PASS; Node 24/24; Electron E2E 16/16; browser smoke 3 passed / 4 explicitly skipped; process scan PASS; `test-results` absent.
- Controlled action: fixed command/file proposal, immutable preview, fingerprint/session/workspace/TTL approval binding, reject/cancel, single-use execution, result/diff/receipt/handoff/safe-share.
- Safety correction: Stage C controlled-action renderer arbitrary executable/args/target/content rejected; direct spawn `shell:false`; relative path and forbidden-root checks; shutdown waits; path-resolution cancellation race fixed and regression-tested.
- UI audit: accessible review dialog, visible focus, native disabled, non-color status, separate approval/execution and recoverable ledger state accepted.
- Independent reviewer: final read-only review found no Critical/Important and approved seal.
- grill-me: arbitrary input, replay/expiry, symlink/path escape, close race, redaction, skipped-test claims and remote/tag/release boundaries challenged; no blocker remained.
- Loji stage-end observation: dominant remaining control error moves from action safety to release reproducibility—pack, dist, clean clone and installer evidence are still unobserved.
- Residual minor: extreme OS kill failure may wait without bound; generic final-create symlink TOCTOU remains; Session stop does not cancel an already-started fixed fixture action.
- Boundary: no real Agent, credentials, network, system mutation, push, tag, release, remote change or external upload.

## 2026-07-18 — Stage D packaging evidence

- Toolchain correction: replaced the non-working legacy PTY package with exact official `node-pty@1.2.0-beta.12`; postinstall now hydrates Electron and proves the win32-x64 prebuild with a real PTY spawn.
- Fresh-clone observation: npm ci, production build, Node 28/28, Electron 16/16, browser smoke 3 passed / 4 explicit skips, pack, ASAR gate, packed launch and dist all exited 0.
- Artifact control: `.map` and private control directories are rejected from ASAR; installer and blockmap path/credential scans returned zero hits.
- Artifact identity: installer SHA-256 `FDE386C0777145920BD42A07BB82C1464342470D28E970D99F29588CFB901D3A`; Authenticode `NotSigned`.
- Rebuild boundary: the same commit completed the full fresh chain, but NSIS installer/blockmap bytes differed; functional reproducibility PASS, bit-for-bit identity not claimed.
- Authorization boundary: user explicitly authorized current-user install, installed launch and uninstall after the prior stop.
- Lifecycle observation: isolated install exit 0; HKCU key and new shortcut observed; installed ASAR/launch gate PASS; uninstall exit 0 with target, HKCU, new shortcut and process cleanup PASS.
- Preservation check: the pre-existing `Claude Workspace Desktop.lnk` remained unchanged and present.
- Remote remains empty; historical tags unchanged; no push, new tag, Release, real Agent, real secret or external upload.

- Final adversarial review: stale artifact and credential-shaped placeholder were corrected; final staged review found a pre-commit state-timing inconsistency, which was corrected and sent for re-review.
- Loji stage-end observation: remaining control error is distribution trust (unsigned installer, beta native dependency, unobserved online audit, no bit-for-bit NSIS claim).
- Evidence commit: `6be30e5b8823fd675a8d94697878df9448c4a10d`.
- 2026-07-19 post-commit observation: clean worktree, empty remote, historical tags unchanged, canonical artifact hashes unchanged, static release gates 11/11 PASS, no project process or temporary probe residue.
- Final state: `LOCAL_ALPHA_RC_READY_FOR_DUAL_REVIEW`; no push, new tag, Release or remote mutation.

## 2026-07-19 — Final AI RC review

- Review anchor: `a12293e`; production build PASS; Node 28/28; Electron E2E 16/16; browser smoke 3 passed / 4 explicitly skipped.
- Independent review: Critical 0; disposition `WITH_DOCUMENTATION_FIXES_AND_EXPLICIT_LIMITATIONS` for local human/external signoff, not public release.
- Evidence correction: acceptance matrix and Stage D plan completion state updated; broad renderer claim narrowed to Stage C controlled-action.
- Explicit exclusions: legacy general-purpose file IPC/Electron hardening, final parent reparse swap and Session stop-timeout child ownership remain unresolved release boundaries.

## 2026-07-19 — Current HEAD artifact rebuild

- Source/build commit: `327ab08ad83e348b20066348b08252903d5d8ea1`; no-hardlink fresh clone and clean source preflight.
- Fresh chain: npm ci, production build, Node 29/29, Electron 16/16, browser 3 pass / 4 explicit skip, pack, ASAR gate, packed launch and dist PASS.
- Canonical installer: `Claude Workspace Setup 0.1.0-alpha.1.exe`, 105112478 bytes, SHA-256 `A3A90F104469DB46D0D33BF586526B46F735FAEC871BBFE9885014061594E3CE`.
- Privacy: ASAR, installer printable strings, blockmap, credential-shaped, private-path and username scans PASS; generic candidates were upstream build/toolchain strings or a sanitizer placeholder.
- Installed lifecycle: install/launch, normal Session and stop-timeout ownership regression PASS; uninstall cleanup PASS; non-managed sentinel and pre-existing shortcut hashes unchanged.
- Source remote empty; historical tags unchanged; no push, new tag or Release.
- Control state: `CURRENT_HEAD_ARTIFACT_READY_FOR_DUAL_REVIEW`.
