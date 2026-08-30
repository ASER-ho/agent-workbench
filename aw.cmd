@echo off
rem aw - Agent Workbench verification CLI launcher (Windows).
rem Requires Node.js 22.6+; the engine sources are TypeScript, so
rem --experimental-strip-types is required.
rem Optional env: AGENT_WORKBENCH_NODE_EXECUTABLE=C:\path\to\node.exe
rem (needed when node.exe is not on PATH).

setlocal
set "AW_DIR=%~dp0"
if not exist "%AW_DIR%scripts\aw-cli.mts" (
  echo aw: scripts\aw-cli.mts not found next to %AW_DIR% 1>&2
  exit /b 2
)

node --experimental-strip-types --no-warnings "%AW_DIR%scripts\aw-cli.mts" %*
exit /b %ERRORLEVEL%
