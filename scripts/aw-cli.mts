#!/usr/bin/env node
// aw — Agent Workbench verification CLI (runs the verification engine in plain
// Node, no Electron).
//
// Commands:
//   aw verify <cwd> --contract <file> [--test <rel>] [--git <exe>] [--out <dir>]
//       Run controlled verification of a workspace; write an immutable receipt.
//   aw inspect <cwd> [--git <exe>]
//       Read-only: workspace identity + git state + tool availability. Never
//       executes a recipe.
//   aw init [<dir>]
//       Scaffold contract.json + test/verify.test.mjs into a workspace.
//   aw --help | --version
//
// Exit codes:
//   0  verified / ok
//   1  failed, insufficient evidence, or init/inspect failure
//   2  usage error (missing args, bad contract, etc.)
//
// Runtime: Node.js 22.6+ with --experimental-strip-types (the engine sources are
// TypeScript). On Windows use the aw.cmd launcher which adds the flag.
//
// Environment:
//   AGENT_WORKBENCH_NODE_EXECUTABLE — trusted node.exe for the verification
//   subprocess (required when node.exe is not on PATH).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { ControlledVerificationManager } from '../src/engine/controlled-verification-manager.ts'
import { createWorkspaceBinding } from '../src/engine/workspace-foundation/session-workspace.ts'
import { GitVerificationService } from '../src/engine/git-verification.ts'
import { resolveNode } from '../src/engine/trusted-tool-resolver.ts'
import { VerificationExportService } from '../src/engine/verification-export-service.ts'
import { buildVerificationReceipt } from '../src/shared/verification-receipt-builder.ts'
import { CONTROLLED_VERIFICATION_CRITERION_ID } from '../src/shared/controlled-verification-execution-types.ts'
import type { VerificationContract } from '../src/shared/verification-types.ts'
import type { VerificationReceipt } from '../src/shared/verification-receipt-types.ts'

const VERSION = '0.1.0'
const EXIT = { OK: 0, NOT_VERIFIED: 1, ERROR: 2 } as const

// ─── Shared arg helpers ─────────────────────────────────────────────────────

interface BaseArgs { cwd: string; git?: string }
function parseBase(argv: string[]): BaseArgs {
  const positional: string[] = []
  const args: BaseArgs = { cwd: '' }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--git') args.git = argv[++i]
    else if (!a.startsWith('-')) positional.push(a)
  }
  args.cwd = positional[0] ?? ''
  return args
}

function help(): string {
  return `aw — Agent Workbench verification CLI

USAGE
  aw <command> [options]

COMMANDS
  verify <cwd> --contract <file> [--test <rel>] [--git <exe>] [--out <dir>]
      Run controlled verification of <cwd> using the recipe at <rel> (default
      test/verify.test.mjs) against the contract in <file>. Writes an immutable
      JSON + Markdown receipt to --out (default <cwd>/receipts).
      Exit 0 = VERIFIED, 1 = FAILED / INSUFFICIENT_EVIDENCE, 2 = usage error.

  inspect <cwd> [--git <exe>]
      Read-only report: workspace identity, git state, trusted node.exe. Does
      NOT execute any recipe.

  init [<dir>]
      Scaffold contract.json and test/verify.test.mjs into <dir> (default '.').
      Does not touch git.

  --help, -h          Show this help.
  --version, -v       Print version.

ENVIRONMENT
  AGENT_WORKBENCH_NODE_EXECUTABLE   Trusted node.exe for the verify subprocess
                                    (needed when node.exe is not on PATH).
`
}

// ─── verify ─────────────────────────────────────────────────────────────────

interface VerifyArgs { cwd: string; contract: string; test: string; git?: string; out: string }
function parseVerify(argv: string[]): VerifyArgs {
  const positional: string[] = []
  const args: VerifyArgs = { cwd: '', contract: '', test: 'test/verify.test.mjs', out: '' }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--contract') args.contract = argv[++i] ?? ''
    else if (a === '--test') args.test = argv[++i] ?? args.test
    else if (a === '--git') args.git = argv[++i]
    else if (a === '--out') args.out = argv[++i] ?? ''
    else if (!a.startsWith('-')) positional.push(a)
  }
  args.cwd = positional[0] ?? ''
  return args
}

/**
 * Build the immutable Verification Receipt from the manager's completed record.
 * Mirrors buildReceiptFromCompleted (src/main/ipc/controlled-verification.ts),
 * which cannot be imported here because that module imports `app` from electron.
 * Pure mapping over main-owned, already-sanitized data.
 */
function buildReceipt(record: NonNullable<ReturnType<ControlledVerificationManager['getCompletedVerification']>>): VerificationReceipt | null {
  if (record.execution.state !== 'executed') return null
  const contract = record.contract
  const preview = record.preview
  const result = record.execution
  const evidenceResult = result.evidence
  const unresolvedItems: string[] = []
  if (result.subjectChangedDuringVerification) unresolvedItems.push('SUBJECT_CHANGED_DURING_VERIFICATION')
  if (result.commandStatus === 'TIMEOUT') unresolvedItems.push('EXECUTION_TIMEOUT')
  if (result.commandStatus === 'CANCELLED') unresolvedItems.push('EXECUTION_CANCELLED')
  if (result.commandStatus === 'ERROR') unresolvedItems.push('EXECUTION_ERROR')
  if (!evidenceResult?.fresh) unresolvedItems.push('STALE_EVIDENCE')

  return buildVerificationReceipt({
    contract: {
      contractId: contract.title && contract.title.length > 0 ? contract.title : 'contract-untitled',
      contractDigest: preview.contractDigest,
      criteria: [{ criterionId: CONTROLLED_VERIFICATION_CRITERION_ID, title: contract.title }]
    },
    workspace: { displayId: preview.workspaceDisplayId, repositoryIdentityDigest: preview.repositoryIdentity.displayId },
    subject: { subjectDigest: result.subjectBeforeDigest, headOid: null, complete: result.subjectStable },
    policy: { policyVersion: 'r2b1-v1', policyDigest: preview.policyDigest, freshnessPolicyId: 'evidence-freshness-v1' },
    verification: {
      recipeType: 'node-test-v1',
      displaySafeCommand: result.commandPreview,
      executionStatus: result.commandStatus,
      exitCode: result.exitCode,
      isolationLevel: result.isolationLevels[0] ?? 'PROCESS_BOUNDARY_ONLY',
      outputTruncated: result.stdoutTruncated || result.stderrTruncated
    },
    evidence: evidenceResult ? [{
      evidenceId: evidenceResult.evidenceId,
      criterionId: evidenceResult.criterionId,
      result: evidenceResult.status,
      valid: evidenceResult.valid,
      policyDigest: evidenceResult.policyDigest,
      subjectDigest: evidenceResult.subjectDigest,
      observedAt: evidenceResult.observedAt,
      exclusionReason: evidenceResult.valid ? null : 'SUBJECT_CHANGED_DURING_VERIFICATION'
    }] : [],
    criterionResults: [{
      criterionId: CONTROLLED_VERIFICATION_CRITERION_ID,
      verdict: result.criterion.verdict,
      ruleId: result.criterion.ruleId,
      decisionTrace: result.criterion.decisionTrace
    }],
    overallVerdict: result.criterion.verdict,
    unresolvedItems,
    acceptanceDecision: 'NOT_RECORDED'
  })
}

async function cmdVerify(argv: string[]): Promise<number> {
  const args = parseVerify(argv)
  if (!args.cwd || !args.contract) {
    console.error('error: verify requires <cwd> and --contract <file>\n')
    console.error('  aw verify <cwd> --contract <contract.json> [--test <rel>] [--git <exe>] [--out <dir>]')
    return EXIT.ERROR
  }

  const cwd = resolve(args.cwd)
  let contract: VerificationContract
  try {
    contract = JSON.parse(readFileSync(args.contract, 'utf-8')) as VerificationContract
  } catch (err) {
    console.error(`error: cannot read contract ${args.contract}: ${err instanceof Error ? err.message : String(err)}`)
    return EXIT.ERROR
  }

  const mgr = new ControlledVerificationManager({
    workspaceProvider: () => createWorkspaceBinding(cwd),
    gitExecutable: args.git ?? undefined
  })

  const preview = await mgr.createPreview({ testPath: args.test, contract })
  console.log('preview: ok')
  console.log(`  workspace   ${preview.workspaceDisplayId}`)
  console.log(`  repository  ${preview.repositoryIdentity.displayName} @ ${preview.repositoryIdentity.head}`)
  console.log(`  command     ${preview.commandPreview}`)
  console.log(`  contract    ${preview.contractDigest.slice(0, 16)}…`)

  const result = await mgr.confirmAndExecute(preview.confirmationId)
  if (result.state !== 'executed') {
    console.log(`verdict: ${result.state}`)
    console.log(`  reason  ${'reason' in result ? (result as { reason: string }).reason : 'unknown'}`)
    return EXIT.NOT_VERIFIED
  }

  console.log(`verdict: ${result.criterion.verdict}`)
  console.log(`  status      ${result.commandStatus} (exit ${result.exitCode})`)
  console.log(`  subject     ${result.subjectStable ? 'stable' : 'CHANGED DURING VERIFICATION'}`)
  console.log(`  evidence    ${result.evidence.status} valid=${result.evidence.valid}`)
  console.log(`  rule        ${result.criterion.ruleId}`)

  // Write the immutable receipt.
  const outDir = resolve(args.out || join(cwd, 'receipts'))
  const record = mgr.getCompletedVerification()
  const receipt = record ? buildReceipt(record) : null
  if (!receipt) {
    console.error('error: execution did not produce a receipt')
    return EXIT.ERROR
  }
  mkdirSync(outDir, { recursive: true })
  const jsonPath = join(outDir, 'verification-receipt.json')
  const mdPath = join(outDir, 'verification-handoff.md')
  const exporter = new VerificationExportService({
    isPackaged: () => false,
    resolveSavePath: async (name: string) => join(outDir, name)
  })
  const exp = await exporter.export({ kind: 'both', receipt, jsonPath, mdPath })
  if (!exp.ok) {
    console.error(`error: receipt export failed: ${exp.error ?? ''}`)
    return EXIT.ERROR
  }
  console.log(`receipt`)
  console.log(`  json        ${exp.jsonPath ?? ''}`)
  console.log(`  md          ${exp.mdPath ?? ''}`)
  console.log(`  digest      ${receipt.receiptDigest.slice(0, 16)}…`)

  return result.criterion.verdict === 'VERIFIED' ? EXIT.OK : EXIT.NOT_VERIFIED
}

// ─── inspect (read-only) ────────────────────────────────────────────────────

const INSPECT_CONTRACT: VerificationContract = {
  title: 'read-only inspection',
  goal: 'report workspace identity and git state without executing anything',
  allowedPaths: ['*'],
  forbiddenPaths: [],
  acceptanceCriteria: ['workspace is readable'],
  knownRisks: ['read-only inspection; no recipe executed']
}

async function cmdInspect(argv: string[]): Promise<number> {
  const args = parseBase(argv)
  if (!args.cwd) {
    console.error('error: inspect requires <cwd>\n\n  aw inspect <cwd> [--git <exe>]')
    return EXIT.ERROR
  }
  const cwd = resolve(args.cwd)

  let binding
  try {
    binding = createWorkspaceBinding(cwd)
  } catch (err) {
    console.error(`error: ${err instanceof Error ? err.message : String(err)}`)
    return EXIT.ERROR
  }

  console.log(`workspace   ${binding.workspaceDisplayId}`)

  // Git state (read-only: status/diff only, no mutation).
  const git = new GitVerificationService({ gitExecutable: args.git })
  const inspection = await git.inspect(cwd, INSPECT_CONTRACT)
  console.log(`git         ${inspection.repository.displayName} branch=${inspection.repository.branch} head=${inspection.repository.head}`)
  console.log(`  changed     ${inspection.changedCount} (allowed ${inspection.allowedCount} / forbidden ${inspection.forbiddenCount} / outside ${inspection.outsideScopeCount})`)
  console.log(`  diffDigest  ${inspection.diffDigest.slice(0, 16)}…${inspection.truncated ? ' (truncated)' : ''}`)

  // Tool availability (read-only).
  const node = resolveNode()
  console.log(`node        ${node.found ? `${node.version} @ ${node.executable}` : `NOT FOUND (${node.reason ?? ''})`}`)

  console.log('\ninspect is read-only; nothing was executed. Run `aw verify <cwd> --contract contract.json` to verify.')
  return EXIT.OK
}

// ─── init ───────────────────────────────────────────────────────────────────

const CONTRACT_TEMPLATE = `{
  "title": "workspace verification",
  "goal": "Describe what this verification should establish about the workspace",
  "allowedPaths": ["src", "test"],
  "forbiddenPaths": [".git", "node_modules"],
  "acceptanceCriteria": ["State the acceptance criterion the recipe must prove"],
  "knownRisks": ["Describe what the recipe does not prove"]
}
`

const TEST_TEMPLATE = `import test from 'node:test'
import assert from 'node:assert/strict'

test('workspace is verifiable', () => {
  assert.ok(true)
})
`

async function cmdInit(argv: string[]): Promise<number> {
  const args = parseBase(argv)
  const dir = resolve(args.cwd || '.')
  mkdirSync(dir, { recursive: true })

  const contractPath = join(dir, 'contract.json')
  const testPath = join(dir, 'test', 'verify.test.mjs')
  if (existsSync(contractPath) || existsSync(testPath)) {
    console.error('error: contract.json or test/verify.test.mjs already exists; refusing to overwrite')
    return EXIT.ERROR
  }

  mkdirSync(join(dir, 'test'), { recursive: true })
  writeFileSync(contractPath, CONTRACT_TEMPLATE, 'utf8')
  writeFileSync(testPath, TEST_TEMPLATE, 'utf8')

  console.log(`created ${contractPath}`)
  console.log(`created ${testPath}`)
  console.log('\nnext:')
  console.log('  1. edit contract.json (allowedPaths / acceptanceCriteria)')
  console.log('  2. ensure this directory is a git repository root')
  console.log(`  3. run:  aw verify . --contract contract.json`)
  return EXIT.OK
}

// ─── dispatcher ─────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const sub = argv[0]
  const rest = argv.slice(1)

  if (sub === '--help' || sub === '-h' || sub === 'help') { console.log(help()); return }
  if (sub === '--version' || sub === '-v' || sub === 'version') { console.log(`aw ${VERSION}`); return }

  let code: number
  if (sub === 'verify') code = await cmdVerify(rest)
  else if (sub === 'inspect') code = await cmdInspect(rest)
  else if (sub === 'init') code = await cmdInit(rest)
  else if (sub !== undefined && sub.startsWith('-')) { console.error(help()); code = EXIT.ERROR }
  else code = await cmdVerify(argv) // backward compat: `aw <cwd> ...` = verify

  process.exit(code)
}

main().catch((err: unknown) => {
  console.error('error:', err instanceof Error ? err.message : String(err))
  process.exit(EXIT.ERROR)
})
