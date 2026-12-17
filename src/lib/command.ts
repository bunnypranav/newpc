// Builds the copyable command and the downloadable .ps1. Only IDs that pass
// SAFE_WINGET_ID ever reach the output, so nothing from the URL can inject PowerShell.
// winget IDs are dotted identifiers (Publisher.App) or 12-char Store IDs.
export const SAFE_WINGET_ID = /^[A-Za-z0-9][A-Za-z0-9.\-_+]{1,99}$/
const FLAGS = '--exact --accept-package-agreements --accept-source-agreements'

export interface CommandApp {
  name: string
  winget_id: string
}

const safe = (list: CommandApp[]) => list.filter((a) => SAFE_WINGET_ID.test(a.winget_id))

export function buildCommand(list: CommandApp[]): string {
  const ids = safe(list).map((a) => a.winget_id)
  if (ids.length === 0) return ''
  if (ids.length === 1) return `winget install --id ${ids[0]} ${FLAGS}`
  return `${ids.map((id) => `"${id}"`).join(',')} | % { winget install --id $_ ${FLAGS} }`
}

export function buildScript(list: CommandApp[], siteUrl: string, date = new Date()): string {
  const rows = safe(list)
    // App names only appear in comments; strip anything that could end the line.
    .map((a) => `  '${a.winget_id}' # ${a.name.replace(/[\r\n#]/g, ' ')}`)
    .join('\n')

  return `# WinFirst install script
# ${siteUrl}
# Generated ${date.toISOString().slice(0, 10)}. Read it before you run it.
#
# Run in PowerShell:
#   powershell -ExecutionPolicy Bypass -File .\\winfirst.ps1

if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
  Write-Host 'winget was not found. Install "App Installer" from the Microsoft Store, then run this again.' -ForegroundColor Red
  exit 1
}

$apps = @(
${rows}
)

# winget exit codes that mean "nothing to do" rather than "failed" (see: winget error <code>)
$ok = @{
  -1978335189 = 'already up to date'          # 0x8A15002B UPDATE_NOT_APPLICABLE
  -1978335135 = 'already installed'           # 0x8A150061 PACKAGE_ALREADY_INSTALLED
  -1978334963 = 'already installed'           # 0x8A15010D INSTALL_ALREADY_INSTALLED
  -1978334962 = 'newer version installed'     # 0x8A15010E INSTALL_DOWNGRADE
  -1978334967 = 'restart needed to finish'    # 0x8A150109 INSTALL_REBOOT_REQUIRED_TO_FINISH
}

$failed = @()
$restart = $false
foreach ($id in $apps) {
  Write-Host ""
  Write-Host "Installing $id" -ForegroundColor Cyan
  winget install --id $id ${FLAGS}
  $code = $LASTEXITCODE
  if ($code -eq 0) { continue }
  if ($ok.ContainsKey($code)) {
    Write-Host "  $($ok[$code])" -ForegroundColor DarkGray
    if ($code -eq -1978334967) { $restart = $true }
  } else {
    $failed += $id
  }
}

Write-Host ""
if ($failed.Count -eq 0) {
  Write-Host "Done. $($apps.Count) apps installed or already up to date." -ForegroundColor Green
} else {
  Write-Host "Finished with $($failed.Count) problem(s):" -ForegroundColor Yellow
  $failed | ForEach-Object { Write-Host "  $_" }
  Write-Host "Re-run the script or install those from their websites."
}
if ($restart) { Write-Host "Restart your PC to finish some installs." -ForegroundColor Yellow }
`
}
