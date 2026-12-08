# Findings

- Current evidence must be recorded from live commands; older Obsidian and repository status claims are historical inputs only.
- Source preflight: HEAD `327ab08ad83e348b20066348b08252903d5d8ea1`, clean worktree, empty source remote, three historical tags.
- Fresh clone uses `--no-hardlinks`, detached at exact source commit; its automatic `origin` is only the local source path and does not mutate the source repository.
- Stale status audit found old pack/browser/tag claims in root release/status docs; current artifact mapping belongs in `docs/alpha/ARTIFACT_CHECKSUMS.md` and linked status entry points.
- Canonical installer: 105112482 bytes, SHA-256 `8D4F1F364B07CD2627D93DAC684B5B57A8F8685530545C8BE2CA3608C978F1E9`; installed ASAR matched canonical ASAR.
- Privacy scan candidates were not auto-dismissed: `/Users/...` and `/home/...` are sanitizer placeholders; `/Home/endgame-tablebases-1` is a Chromium license term.
- Installed main-process prototype patch proved stop-timeout PID retention, relaunch blocking and retry recovery without modifying installed files.
