# Agent Workbench 0.1.4 — `aw` CLI primary deliverable

**Primary deliverable is now the `aw` CLI (`aw-verify`).** The Electron desktop app is archived under `desktop/` and is no longer the main product.

## What changed

- **`aw` CLI** — `aw verify <cwd> --contract <file>` (controlled verification + immutable, evidence-bound receipt), `aw inspect <cwd>` (read-only git/workspace report), `aw init` (scaffold). Exit codes 0/1/2, CI-friendly.
- **`aw-verify` npm package** (`cli/`) — self-contained esbuild bundle, no Electron, no network, runs on Node 20+.
- **Verification engine extracted** to `src/engine/` (pure Node, shared with the desktop app).
- **Desktop app archived** to `desktop/` — still builds independently (`npm run build`), but no longer the primary deliverable.
- Verification semantics unchanged: `VERIFIED` is not human acceptance; `AcceptanceDecision` stays `NOT_RECORDED`.

## Using the CLI

```sh
npm install -g aw-verify          # after npm publish
aw init ./workspace
aw verify ./workspace --contract ./workspace/contract.json
aw inspect ./workspace
```

`verify` writes an immutable `verification-receipt.json` + `verification-handoff.md`.

## Install

```sh
npm i -g https://github.com/ASER-ho/agent-workbench/releases/download/v0.1.4/aw-verify-0.1.4.tgz
aw --version   # 0.1.4
```

Or from source: `node cli/build.mjs && npm link`. (npm registry publish of `aw-verify` is pending a login; the release asset above is the current distribution channel.)

## Notes

- 316+ tests pass (unit/static); verification engine and desktop app share `src/engine` + `src/shared`.
- Windows-first; the engine itself is cross-platform Node.
- Prior releases (v0.1.0-alpha.1 … v0.1.3) are the archived Electron desktop app.
