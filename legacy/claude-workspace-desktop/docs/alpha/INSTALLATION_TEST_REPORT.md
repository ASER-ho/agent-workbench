# Installation Test Report

> **INVALIDATED — P0 PRIVACY BLOCKER (2026-07-25):** Retained for historical audit only. The tested installer is not a current release candidate. See `P0_PRIVACY_REMEDIATION_REPORT.md`.

## Status

`PASS — CURRENT HEAD 327ab08 / CURRENT-USER ISOLATED TARGET`

## Preconditions

- Source commit: `327ab08ad83e348b20066348b08252903d5d8ea1`
- Installer: `Claude Workspace Setup 0.1.0-alpha.1.exe`
- Installer SHA-256: `A3A90F104469DB46D0D33BF586526B46F735FAEC871BBFE9885014061594E3CE`
- Authenticode: `NotSigned`
- Isolated target, related HKCU uninstall key and managed shortcut were absent before install.
- A non-app-managed sentinel and the pre-existing `Claude Workspace Desktop.lnk` were hashed before install.

## Observation

- Silent current-user install exit: `0`
- Installed display name/version: `Claude Workspace 0.1.0-alpha.1`
- HKCU uninstall key: `305b9988-ef10-5e8c-9982-a7402bf9ffe1`
- Managed desktop shortcut: `Claude Workspace.lnk`
- Installed app SHA-256: `26C6C28A608EB89912CEE1AC0E8B0E44F00228181F0CDABBBAC142EAD2DE778E`
- Installed ASAR SHA-256: `77C4B7D866DA072A971716BD547EFBA94E3B59F34E06862AE6F5DBF22DF83B5A`
- Uninstaller SHA-256: `9AB851875B2F332C671E07C04FFF238267061B25FB1338A82D4994F8161B6C8E`
- Installed ASAR exactly matched the canonical fresh-clone ASAR.

## Installed launch and Session lifecycle

- Installed ASAR gate: PASS, 295 entries.
- Isolated installed launch: PASS; no fixture path or credential-shaped UI leak.
- Normal stub Session start/input/stop: PASS.
- Stop-timeout ownership regression: error/PID retained, relaunch blocked, retry stop recovered.
- Installed fixture process residue after close: `0`.

This proves only the current-user isolated local Alpha path; it does not cover signing, multi-user, administrator, enterprise policy or auto-update scenarios.
