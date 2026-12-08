# Findings

- Obsidian overview source: `<local> Workbench 项目总览.md`; repository evidence cutoff is 2026-07-10, so its old Stage D blockers are historical only.
- The first fixed-path clone candidate already contained `node_modules`, `dist`, and `out`; its npm result is excluded. Run `6e606ee4` began with all three absent and Git status clean.
- Current installer: `Claude Workspace Setup 0.1.0-alpha.1.exe`, 105112478 bytes, SHA-256 `A3A90F104469DB46D0D33BF586526B46F735FAEC871BBFE9885014061594E3CE`.
- Source tree `868c515edfb314af2814997a6d6665529727c521`; package-lock SHA-256 `54715C432BA12977CC9E27544C3411D5E33CCF7D1105C65C88EFE42E8DC3AD16`.
- Installed ASAR matched canonical ASAR: `77C4B7D866DA072A971716BD547EFBA94E3B59F34E06862AE6F5DBF22DF83B5A`.
- Privacy scans found zero credential-shaped strings and zero exact private-path/user-token hits. Generic candidates were upstream `C:\__w\1\s\...`, sanitizer `/Users/...`, and installer toolchain `H:/Go\`; none is the local source/user path.
- Installed main-process probe directly proved normal Session and stop-timeout PID retention, relaunch blocking, and retry recovery without modifying installed files.
- Evidence-only local commit `db3e649020ebcf0c61a4601f06ea0ae62705efac` has artifact source parent `327ab08`; runtime source behavior was unchanged and the canonical installer remains mapped to `327ab08`.
