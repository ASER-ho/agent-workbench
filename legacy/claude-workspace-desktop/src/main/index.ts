import { app, shell, BrowserWindow, nativeTheme, ipcMain } from 'electron'
import { mkdirSync } from 'fs'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { registerAllIpcHandlers } from './ipc'
import { configureWorkspacePaths } from './utils/paths'

let mainWindow: BrowserWindow | null = null

function applyTheme(theme: 'dark' | 'light'): void {
  nativeTheme.themeSource = theme
}

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    title: 'Claude Workspace',
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#0f172a' : '#f8fafc',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  win.on('ready-to-show', () => {
    win.show()
  })

  win.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // Load renderer
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return win
}

const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })

  app.whenReady().then(() => {
    const userDataRoot = app.getPath('userData')
    const workspaceRoot = join(userDataRoot, 'workspace')
    const backupDir = join(userDataRoot, 'backups')

    mkdirSync(workspaceRoot, { recursive: true })
    mkdirSync(backupDir, { recursive: true })
    configureWorkspacePaths({
      workspaceRoot,
      settingsGlobalPath: join(userDataRoot, 'settings.json'),
      projectRoot: app.getAppPath(),
      backupDir,
      shareOutputDir: app.getPath('downloads')
    })

    electronApp.setAppUserModelId('com.claude.workspace-desktop')

    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window)
    })

    mainWindow = createWindow()
    registerAllIpcHandlers(mainWindow)

    // Sync Electron native theme with renderer theme toggle
    ipcMain.handle('theme:set', (_event, theme: 'dark' | 'light') => {
      applyTheme(theme)
      if (mainWindow) {
        mainWindow.setBackgroundColor(theme === 'light' ? '#f8fafc' : '#0f172a')
      }
    })

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindow = createWindow()
      }
    })
  })
}

app.on('window-all-closed', () => {
  mainWindow = null
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
