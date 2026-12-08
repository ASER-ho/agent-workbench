# Progress

- 2026-07-19: P1 PASS. Source HEAD exact, worktree clean, source remote empty, historical tags unchanged. Fresh clone run `6e606ee4` began with no node_modules/dist/out.
- Error: fixed-path candidate was pre-existing and therefore rejected as evidence; no cleanup or artifact reuse performed.
- 2026-07-19: P2 PASS — fresh npm ci 375; production build; Node 29/29; Electron 16/16; browser 3 pass/4 explicit skip; pack; ASAR 295 entries; packed launch; dist.
- Error: first browser orchestration started `vite.cmd` before setting temporary Node PATH, so the product smoke did not run. Replaced with exact node.exe + vite.js PID ownership; smoke then passed.
- 2026-07-19: P3 PASS — commit/tree/lock/ASAR/installer/blockmap mapping captured; credential, exact private path, username-boundary and artifact scans passed after generic candidates were adjudicated.
- Error: first long install orchestration returned -1 before creating any state. Split into sentinel, installer and verification commands; install then exited 0.
- 2026-07-19: P4 PASS — installed ASAR byte-identical; packed launch; normal Session; direct stop-timeout regression; uninstall; registry/shortcut/sentinel/pre-existing-file/residue checks all passed.
- 2026-07-19: P5 PASS - status documents corrected; stale Pack/Electron/Commit/Tag states removed; adversarial review passed; local evidence commit `db3e649`; final clean/remote/tag/hash/residue invariants PASS.
