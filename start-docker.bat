@echo off
echo Starting Express app with Docker...
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker Desktop is not running!
    echo.
    echo SOLUTION:
    echo 1. Start Docker Desktop
    echo 2. Wait for loading (green icon)
    echo 3. Run this file again
    echo.
    pause
    exit /b 1
)

echo [OK] Docker is ready!
echo.

REM Start Docker Compose
echo Starting containers...
docker-compose up --build

pause