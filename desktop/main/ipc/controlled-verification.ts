import { app } from 'electron'

import { IPC_CHANNELS } from '../../../src/shared/ipc-types.ts'
import { buildVerificationReceiptFromExecution } from '../../../src/shared/verification-receipt-builder.ts'
import type { VerificationReceipt } from '../../../src/shared/verification-receipt-types.ts'
import { validateVerificationContract } from '../../../src/shared/verification-validation.ts'
import { ControlledVerificationManager } from '../../../src/engine/controlled-verification-manager.ts'
import { rememberContract } from '../services/observation/contract-store'
import { VerificationExportService } from '../../../src/engine/verification-export-service.ts'
import { trustedIpcMain as ipcMain } from './trusted-ipc.ts'

/**
 * Builds the immutable Verification Receipt from the manager's most recent
 * executed result and the contract bound to it. All values come from Main-owned,
 * already-sanitized data — the renderer supplies only the export kind.
 */
function buildReceiptFromCompleted(
  record: NonNullable<ReturnType<ControlledVerificationManager['getCompletedVerification']>>
): VerificationReceipt | null {
  if (record.execution.state !== 'executed') return null
  return buildVerificationReceiptFromExecution({
    contract: record.contract,
    preview: record.preview,
    execution: record.execution
  })
}

/**
 * Registers the controlled verification IPC surface. The manager is the only
 * place that resolves the executable, builds the environment, captures the
 * Subject Snapshot, and records evidence. The renderer may submit only a
 * confirmationId at confirm time, and only an export kind at export time.
 */
export function registerControlledVerificationHandlers(): void {
  const e2eGitExecutable = process.env['AGENT_WORKBENCH_E2E_GIT_EXECUTABLE']
  const manager = new ControlledVerificationManager({ gitExecutable: e2eGitExecutable || undefined })
  // Wire the real Electron packaged state into the export service. The renderer
  // can never control this value; a packaged app always uses the system save
  // dialog and never the E2E export-dir override.
  const exportService = new VerificationExportService({ isPackaged: () => app.isPackaged })

  ipcMain.handle(IPC_CHANNELS.CONTROLLED_VERIFICATION_PREVIEW, async (_event, raw: unknown) => {
    const preview = await manager.createPreview(raw)
    // Only a successfully generated preview becomes the remembered contract.
    // The contract-store notification immediately revokes any older lease.
    const contract = validateVerificationContract((raw as { contract?: unknown } | null)?.contract)
    rememberContract(contract)
    return preview
  })

  ipcMain.handle(IPC_CHANNELS.CONTROLLED_VERIFICATION_CONFIRM, async (_event, raw: unknown) => {
    return manager.confirmAndExecute(raw)
  })

  ipcMain.handle(IPC_CHANNELS.CONTROLLED_VERIFICATION_CANCEL, (_event, raw: unknown) => {
    return manager.cancel(raw)
  })

  ipcMain.handle(IPC_CHANNELS.CONTROLLED_VERIFICATION_EXPORT, async (_event, raw: unknown) => {
    const kind = (raw && typeof raw === 'object' && !Array.isArray(raw) && (raw as Record<string, unknown>)['kind'])
    if (kind !== 'json' && kind !== 'md' && kind !== 'both') {
      return { ok: false, error: 'invalid export kind' }
    }
    const record = manager.getCompletedVerification()
    if (!record) return { ok: false, error: 'NO_COMPLETED_VERIFICATION' }
    const receipt = buildReceiptFromCompleted(record)
    if (!receipt) return { ok: false, error: 'NO_COMPLETED_VERIFICATION' }
    return exportService.export({ kind, receipt })
  })

  const dispose = (): void => { manager.dispose() }
  app.on('before-quit', dispose)
  process.on('exit', dispose)
}
