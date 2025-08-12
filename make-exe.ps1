# PowerShell build script for Windows
# Usage: Right-click > Run with PowerShell (or: powershell -ExecutionPolicy Bypass -File .\make-exe.ps1)
Write-Host "=== TubeScout Build Start ==="
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Error "Node.js not found. Install from https://nodejs.org/"; exit 1 }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { Write-Error "npm not found."; exit 1 }
Write-Host "Installing dependencies..."
npm install
Write-Host "Building Windows Portable EXE..."
npm run dist:nsis
Write-Host ""
Write-Host "=== Done ==="
Write-Host "Check the 'dist' folder for TubeScout.exe (portable)."
