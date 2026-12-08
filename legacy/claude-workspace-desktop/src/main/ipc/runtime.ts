import { ipcMain } from 'electron'
import { IPC_CHANNELS } from '../../shared/ipc-types'
import type { SetRuntimeProviderRequest } from '../../shared/ipc-types'
import { ClaudeProcessManager } from '../services/claude-process'

export function registerRuntimeHandlers(
  processManager: ClaudeProcessManager,
  deps: { hasSecret: (ref: string) => Promise<boolean> }
): void {
  ipcMain.handle(IPC_CHANNELS.RUNTIME_SET_PROVIDER, async (_event, req: SetRuntimeProviderRequest) => {
    try {
      if (!req.apiKeyRef) return { success: false, message: '密钥引用不能为空' }
      try { new URL(req.baseUrl) } catch { return { success: false, message: 'API 地址格式无效' } }
      const exists = await deps.hasSecret(req.apiKeyRef)
      if (!exists) return { success: false, message: '密钥引用无效' }

      processManager.setRuntimeProvider({
        mode: 'custom', name: req.name || '自定义 Provider', providerType: req.providerType,
        baseUrl: req.baseUrl, apiKeyRef: req.apiKeyRef, model: req.model
      })
      return { success: true, status: processManager.getRuntimeProviderStatus() }
    } catch (err) {
      return { success: false, message: err instanceof Error ? err.message : '设置失败' }
    }
  })

  ipcMain.handle(IPC_CHANNELS.RUNTIME_CLEAR_PROVIDER, async () => {
    try {
      processManager.clearRuntimeProvider()
      return { success: true, status: processManager.getRuntimeProviderStatus() }
    } catch (err) {
      return { success: false, message: err instanceof Error ? err.message : '清除失败' }
    }
  })

  ipcMain.handle(IPC_CHANNELS.RUNTIME_GET_STATUS, async () => {
    return processManager.getRuntimeProviderStatus()
  })
}
