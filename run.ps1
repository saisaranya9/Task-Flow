Write-Host "Starting Task Manager Setup & Run..." -ForegroundColor Cyan

# 1. Clean up old environments
Write-Host "Cleaning up old environments..."

if (Test-Path ".venv") {
    Write-Host "Removing existing .venv directory..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force ".venv"
}

if (Test-Path "frontend\node_modules") {
    Write-Host "Removing existing frontend\node_modules directory..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force "frontend\node_modules"
}

# 2. Setup Backend
Write-Host "Setting up Backend..." -ForegroundColor Cyan

# Create new virtual environment
Write-Host "Creating new Python virtual environment..."
python -m venv .venv

# Install requirements using the virtual environment's python
Write-Host "Installing backend dependencies..."
& ".\.venv\Scripts\python.exe" -m pip install -r backend\requirements.txt

# 3. Setup Frontend
Write-Host "Setting up Frontend..." -ForegroundColor Cyan

Set-Location frontend
Write-Host "Installing frontend dependencies (this may take a minute)..."
npm install
Set-Location ..

# 4. Start Servers
Write-Host "Starting servers..." -ForegroundColor Cyan

# Start backend in a new window
Write-Host "Opening Backend Server in a new window..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; & '..\.venv\Scripts\python.exe' app.py"

# Start frontend in a new window
Write-Host "Opening Frontend Server in a new window..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host "==================================================" -ForegroundColor Green
Write-Host "Task Manager is successfully running!" -ForegroundColor Green
Write-Host "Two new terminal windows have been opened for the Backend and Frontend." -ForegroundColor Green
Write-Host "To stop the servers, simply close those two new windows." -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
