@echo off
echo Starting Express app for development with Docker...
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

REM Start Docker Compose for development
echo Starting development containers (with hot reload)...
docker-compose -f docker-compose.dev.yml up --build

pause