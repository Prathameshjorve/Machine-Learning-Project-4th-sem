# Solar Panel System - Quick Start Script for Windows PowerShell
# Usage: .\start.ps1

Write-Host "🌞 Solar Panel Fault Detection System - Starting..." -ForegroundColor Cyan
Write-Host ""

# Colors
$success = "Green"
$warning = "Yellow"
$error = "Red"
$info = "Cyan"

# Check prerequisites
Write-Host "📋 Checking prerequisites..." -ForegroundColor $info

# Check Python
$pythonVersion = python --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Python not found! Please install Python 3.10+" -ForegroundColor $error
    exit 1
}
Write-Host "✅ Python: $pythonVersion" -ForegroundColor $success

# Check Node
$nodeVersion = node --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Node.js not found! Please install Node.js 16+" -ForegroundColor $error
    exit 1
}
Write-Host "✅ Node: $nodeVersion" -ForegroundColor $success

# Check model files
$modelPath = "best_efficientnet_model.pth"
$classesPath = "classes.json"

if (!(Test-Path $modelPath)) {
    Write-Host "⚠️  Warning: $modelPath not found" -ForegroundColor $warning
}
if (!(Test-Path $classesPath)) {
    Write-Host "⚠️  Warning: $classesPath not found" -ForegroundColor $warning
}

Write-Host ""
Write-Host "🚀 Starting servers..." -ForegroundColor $info
Write-Host ""

# Start Backend
Write-Host "Starting Backend (FastAPI)..." -ForegroundColor $info
$backendPath = ".\backend"

if (!(Test-Path $backendPath)) {
    Write-Host "❌ Backend folder not found!" -ForegroundColor $error
    exit 1
}

# Check if venv exists, create if not
$venvPath = "$backendPath\venv"
if (!(Test-Path $venvPath)) {
    Write-Host "Creating virtual environment..." -ForegroundColor $info
    python -m venv $venvPath
    & "$venvPath\Scripts\Activate.ps1"
    pip install -r "$backendPath\requirements.txt"
} else {
    & "$venvPath\Scripts\Activate.ps1"
}

# Start backend in new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd $backendPath; & '$venvPath\Scripts\Activate.ps1'; python api.py" -WindowTitle "Backend - FastAPI"
Write-Host "✅ Backend started in new window" -ForegroundColor $success

# Wait for backend to start
Write-Host "Waiting for backend to start..." -ForegroundColor $info
Start-Sleep -Seconds 3

# Verify backend is running
try {
    $response = Invoke-WebRequest -Uri "http://127.0.0.1:8000/health" -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Backend is running on http://127.0.0.1:8000" -ForegroundColor $success
    }
} catch {
    Write-Host "⚠️  Could not verify backend. Check backend window for errors." -ForegroundColor $warning
}

Write-Host ""

# Start Frontend
Write-Host "Starting Frontend (React + Vite)..." -ForegroundColor $info
$frontendPath = ".\frontend"

if (!(Test-Path $frontendPath)) {
    Write-Host "❌ Frontend folder not found!" -ForegroundColor $error
    exit 1
}

# Install dependencies if needed
if (!(Test-Path "$frontendPath\node_modules")) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor $info
    cd $frontendPath
    npm install
    cd ..
}

# Start frontend in new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd $frontendPath; npm run dev" -WindowTitle "Frontend - React/Vite"
Write-Host "✅ Frontend started in new window" -ForegroundColor $success

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor $info
Write-Host "🎉 System Ready!" -ForegroundColor $success
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor $info
Write-Host ""
Write-Host "📍 Frontend:  http://localhost:5173" -ForegroundColor $success
Write-Host "📍 Backend:   http://127.0.0.1:8000" -ForegroundColor $success
Write-Host "📍 API Docs:  http://127.0.0.1:8000/docs" -ForegroundColor $success
Write-Host ""
Write-Host "⏳ Backend window may take a few seconds to fully start." -ForegroundColor $warning
Write-Host "🔄 Refresh frontend page if you see connection errors." -ForegroundColor $warning
Write-Host ""
Write-Host "Press Ctrl+C in each window to stop the servers." -ForegroundColor $info
