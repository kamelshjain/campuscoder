# Campus Coder - Restart Script
# Run this with: .\restart.ps1

Write-Host "🔄 Restarting Campus Coder..." -ForegroundColor Cyan
Write-Host ""

# Kill existing Node processes
Write-Host "Stopping existing servers..." -ForegroundColor Yellow
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

# Start Backend
Write-Host "🚀 Starting Backend Server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; Write-Host '=== BACKEND SERVER ===' -ForegroundColor Green; npm run dev"

# Wait for backend to start
Start-Sleep -Seconds 5

# Start Frontend
Write-Host "🎨 Starting Frontend Server..." -ForegroundColor Blue
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; Write-Host '=== FRONTEND SERVER ===' -ForegroundColor Blue; npm run dev"

# Wait a moment
Start-Sleep -Seconds 3

Write-Host ""
Write-Host "✅ Servers Started!" -ForegroundColor Green
Write-Host ""
Write-Host "📍 Backend:  http://localhost:4000" -ForegroundColor Cyan
Write-Host "📍 Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to open browser..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Open browser
Start-Process "http://localhost:3000"

Write-Host "✨ Done! Check the new terminal windows for server logs." -ForegroundColor Green
