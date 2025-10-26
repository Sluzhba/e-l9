# Script for Docker check
# Run this script before using docker-compose

Write-Host "Docker check..." -ForegroundColor Cyan

# Check Docker
try {
    $dockerVersion = docker --version
    Write-Host "[OK] Docker installed: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Docker not installed or not found in PATH" -ForegroundColor Red
    Write-Host "Download Docker Desktop from https://www.docker.com/products/docker-desktop/" -ForegroundColor Yellow
    exit 1
}

# Check Docker Compose
try {
    $composeVersion = docker-compose --version
    Write-Host "[OK] Docker Compose installed: $composeVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Docker Compose not installed" -ForegroundColor Red
    exit 1
}

# Check if Docker daemon is running
try {
    docker info 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Docker daemon is running" -ForegroundColor Green
        Write-Host "SUCCESS: Docker is ready to use!" -ForegroundColor Green
        Write-Host "You can now run: docker-compose up --build" -ForegroundColor Cyan
    } else {
        throw "Docker daemon not responding"
    }
} catch {
    Write-Host "[ERROR] Docker daemon not running" -ForegroundColor Red
    Write-Host "SOLUTION:" -ForegroundColor Yellow
    Write-Host "1. Start Docker Desktop from Start menu" -ForegroundColor White
    Write-Host "2. Wait until Docker icon becomes green" -ForegroundColor White
    Write-Host "3. Run this script again" -ForegroundColor White
    exit 1
}