# Kill process using port 3001
Write-Host "Checking for processes using port 3001..." -ForegroundColor Cyan
Write-Host ""

$connections = Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue

if ($connections) {
    foreach ($conn in $connections) {
        $processId = $conn.OwningProcess
        $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
        
        if ($process) {
            Write-Host "Found process: $($process.ProcessName) (PID: $processId)" -ForegroundColor Yellow
            Stop-Process -Id $processId -Force
            Write-Host "Process terminated successfully!" -ForegroundColor Green
        }
    }
    Write-Host ""
    Write-Host "Port 3001 is now free!" -ForegroundColor Green
} else {
    Write-Host "No process found using port 3001" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Press any key to continue..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
