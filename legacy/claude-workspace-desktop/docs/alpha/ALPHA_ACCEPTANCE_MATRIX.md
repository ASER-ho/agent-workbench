# Alpha Acceptance Matrix

> **INVALIDATED — P0 PRIVACY BLOCKER (2026-07-25):** Retained for historical audit only. This is not current release evidence. See `P0_PRIVACY_REMEDIATION_REPORT.md`.

状态仅使用 `UNOBSERVED`、`PASS`、`FAIL`、`BLOCKED`、`NOT_APPLICABLE`。

| Control loop | State | Current evidence |
| --- | --- | --- |
| Stage A Project Entry Closure | PASS | commit `f52c6b5`; build/unit/static/Electron/process gates |
| Stage B Agent/Provider Selection | PASS | fixed stub Agent, local provider, deterministic model |
| Stage B Readiness Contract | PASS | structured readiness and safe workspace label validation |
| Stage B Launch Confirmation | PASS | short-lived, single-use, fingerprint-bound confirmation |
| Stage B Session Lifecycle | PASS | observed start/input/normal stop/crash/response-timeout/close paths |
| Stage C Proposal/Preview/Binding | PASS | fixed command/file previews bound to proposal/session/workspace/TTL |
| Stage C Approve/Reject/Cancel | PASS | truthful receipts, expiry recovery, replacement cancellation, single consumption |
| Stage C Controlled Execution | PASS | fixture-only direct spawn and fixed relative file write |
| Stage C Evidence/Receipt/Handoff | PASS | result, diff, receipt, Markdown handoff |
| Stage C Safe Share | PASS | secret, username and absolute-path redaction |
| Stage C Lifecycle Cleanup | PASS | observed command/file close cancellation paths |
| Session stop-timeout child ownership | PASS | clean-clone unit regression and installed-app test retained PID, blocked relaunch and recovered on retry |
| Final parent reparse-point swap resistance | UNOBSERVED | validation-to-create TOCTOU remains; fixture-only limitation |
| Legacy renderer / Electron hardening | UNOBSERVED | general-purpose path IPC, sandbox, CSP and external-scheme controls are outside the Stage C controlled-action claim |
| Current HEAD Regression | PASS | production build; Node 29/29; Electron 16/16; browser 3 pass / 4 explicit skip; process scan PASS |
| Stage C Independent Review | PASS | no Critical / Important; approved for seal |
| Stage D Pack/Dist | PASS | clean source/build commit `327ab08`; ASAR gate, packed launch and NSIS dist exit 0 |
| Stage D Fresh Clone | PASS | no-hardlink clone; empty node_modules; npm ci/build/tests/pack/dist chain PASS |
| Stage D Unpacked Launch | PASS | isolated fixture launch; shell and Review & Launch observed; no private-path UI leak |
| Stage D Installer/Uninstall | PASS | isolated install, installed Session/stop-timeout, uninstall cleanup and non-managed sentinel preservation PASS |
| Final privacy and artifact sweep | PASS | ASAR, installer and blockmap scans; no personal path or credential-pattern hit |
| Artifact checksum | PASS | installer `A3A90F...E3CE`, blockmap and ASAR mapped to full source commit `327ab08ad83e...`; installer NotSigned |
| Bit-for-bit artifact identity | NOT_APPLICABLE | not claimed for this local Alpha; same-commit NSIS rebuild differs and is documented |
| Release documents | PASS | draft notes, limitations, security/privacy, local alpha and lifecycle reports generated |
| Working tree clean | PASS | source preflight clean at `327ab08`; evidence-only commit postflight reverified clean |
| Remote modified | PASS | remote remains empty |
| Push performed | PASS | no push performed |
| New tag created | PASS | historical tags unchanged |
| GitHub Release created | PASS | none created |
