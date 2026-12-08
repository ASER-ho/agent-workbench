# Uninstall Test Report

> **INVALIDATED — P0 PRIVACY BLOCKER (2026-07-25):** Retained for historical audit only. The tested installer is not a current release candidate. See `P0_PRIVACY_REMEDIATION_REPORT.md`.

## Status

`PASS — CURRENT HEAD 327ab08 ISOLATED CURRENT-USER INSTALL`

## Observation

- Command: `Uninstall Claude Workspace.exe /currentuser /S`
- Uninstaller exit: `0`
- Install target: absent.
- HKCU uninstall key `305b9988-ef10-5e8c-9982-a7402bf9ffe1`: absent.
- Managed `Claude Workspace.lnk`: absent.
- Related process residue: `0`.
- Non-app-managed sentinel: present after uninstall with unchanged SHA-256.
- Pre-existing `Claude Workspace Desktop.lnk`: present with unchanged SHA-256.

## Boundary

The uninstall removed only this run's app-managed target, registry entry and shortcut. The controller deleted its own sentinel sandbox only after the preservation proof was recorded.
