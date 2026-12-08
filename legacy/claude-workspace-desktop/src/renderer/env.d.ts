/// <reference types="vite/client" />

import type { ClaudeWorkspaceApi } from '../preload/index'

declare global {
  interface Window {
    api: ClaudeWorkspaceApi
  }
}
