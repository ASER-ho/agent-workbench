# aw-verify

**Adversarial verification of AI-agent workspaces.** Run a trusted recipe against
a git workspace and get an immutable, evidence-bound receipt that says what was
checked, what the honest verdict is, and which code state it was bound to.

No Electron, no server, no network. A single self-contained binary (bundled from
the Agent Workbench verification engine).

> This is a prototype. The receipt is a tamper-evident *verification report*; it
> is **not** yet a cryptographically *signed* receipt (Agent Receipts / obsigna
> compatibility is on the roadmap).

## Install

```sh
npm install -g aw-verify
# or from a local build:
#   cd cli && npm run build && npm link
```

Requires **Node.js 20+** with `node` on `PATH`. The verification subprocess needs
a trusted `node.exe`; if `node` is not on `PATH`, set:

```sh
export AGENT_WORKBENCH_NODE_EXECUTABLE=/path/to/node.exe   # POSIX
set AGENT_WORKBENCH_NODE_EXECUTABLE=C:\path\node.exe        # cmd
$env:AGENT_WORKBENCH_NODE_EXECUTABLE = "C:\path\node.exe"  # PowerShell
```

## Quick start

```sh
# scaffold a contract + placeholder test into a workspace (must be a git repo)
aw init ./my-workspace

# edit contract.json (allowedPaths / acceptanceCriteria / knownRisks)

# verify: run the recipe, write an immutable receipt
aw verify ./my-workspace --contract ./my-workspace/contract.json

# read-only inspection (never executes anything)
aw inspect ./my-workspace
```

`verify` exits `0` on VERIFIED, `1` on FAILED / INSUFFICIENT_EVIDENCE, `2` on
usage or environment errors — so it drops straight into a CI gate.

## Receipt

`verify` writes `verification-receipt.json` + `verification-handoff.md` (default
`<workspace>/receipts/`, override with `--out`). The receipt contains:

- `receiptDigest` — SHA-256 over the canonical receipt (non-self-referential)
- contract, workspace identity, subject digest (the exact git state verified)
- evidence + criterion verdict + decision trace
- `acceptanceDecision: NOT_RECORDED` — **VERIFIED never means ACCEPTED**

## Security model

- The recipe is a **fixed** `node --test <file>` command run by a trusted external
  `node.exe` with an **allowlisted environment** (no tokens/secrets leak to it).
- The **Subject Snapshot** is captured twice (before/after) and must be
  byte-identical; a test that mutates the workspace fails closed
  (`INSUFFICIENT_EVIDENCE`) rather than reporting success.
- Arbitrary commands from agent transcripts are **never** executed.
- Receipt text is display-safe (secrets / absolute paths redacted).

## Limitations

- Recipe type is `node-test-v1` only: one `.js` / `.mjs` / `.cjs` test file.
  No `.ts` tests, no npm scripts, no shell commands yet.
- Workspace must be a git repository root (the subject snapshot reads git state).
- No cryptographic signing yet (see top).

## Development

```sh
node cli/build.mjs        # bundle scripts/aw-cli.mts -> cli/bin/aw.js (esbuild)
npm pack                  # create aw-verify-<ver>.tgz
```

License: MIT
