# ==========================================================================
# GymHelper — безопасная остановка фоновых процессов
# Останавливает только:
#   1) Node-сервер, который слушает порт 8080 и запущен как server.js;
#   2) внешний эмулятор tools/emulator/emulator.js.
# Чужие Node-процессы (OpenCode, другие проекты) не затрагиваются.
# ==========================================================================

$ErrorActionPreference = 'SilentlyContinue'
$stopped = 0

function Stop-GymProcess {
    param(
        [int]$ProcessId,
        [string]$Label
    )

    if (-not $ProcessId) { return }

    Stop-Process -Id $ProcessId -Force
    Write-Host "  [stop] $Label (PID $ProcessId)"
    $script:stopped += 1
}

# 1. Сервер на порту 8080 — только если это server.js
$connections = Get-NetTCPConnection -LocalPort 8080 -State Listen
foreach ($ownerPid in ($connections.OwningProcess | Sort-Object -Unique)) {
    $process = Get-CimInstance Win32_Process -Filter "ProcessId=$ownerPid"
    if ($process -and $process.CommandLine -match 'server\.js') {
        Stop-GymProcess -ProcessId $ownerPid -Label 'GymHelper server'
    } else {
        Write-Host "  [warn] Порт 8080 занят другим процессом (PID $ownerPid):"
        Write-Host "         $($process.CommandLine)"
    }
}

# 2. Внешний эмулятор датчиков
Get-CimInstance Win32_Process -Filter "Name='node.exe'" |
    Where-Object { $_.CommandLine -match 'emulator\.js' } |
    ForEach-Object { Stop-GymProcess -ProcessId $_.ProcessId -Label 'sensor emulator' }

if ($stopped -eq 0) {
    Write-Host '  Фоновых процессов GymHelper не найдено.'
} else {
    Write-Host "  Остановлено процессов: $stopped"
}

Start-Sleep -Milliseconds 400
if (Get-NetTCPConnection -LocalPort 8080 -State Listen) {
    Write-Host '  Порт 8080 всё ещё занят.'
} else {
    Write-Host '  Порт 8080 свободен.'
}
