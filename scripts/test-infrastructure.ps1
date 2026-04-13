Param()

Write-Host "Testing Docker infrastructure (MongoDB, Redis)..." -ForegroundColor Cyan

# Check Docker Desktop
try {
  docker version | Out-Null
} catch {
  Write-Error "Docker Desktop must be running. Start it and re-run this script."
  exit 1
}

# Start services
Write-Host "Starting docker-compose services..." -ForegroundColor Cyan
 docker compose up -d 2>$null
 if ($LASTEXITCODE -ne 0) { Write-Error "docker compose up failed"; exit 1 }

Start-Sleep -Seconds 5

# Health checks
Write-Host "Checking MongoDB connection..." -ForegroundColor Cyan
$mongoOk = $false
for ($i=0; $i -lt 10; $i++) {
  try {
    docker exec coagulation-buddy-mongodb mongosh -u admin -p devpassword --authenticationDatabase admin --quiet --eval "db.getSiblingDB('coagulation-buddy').health.findOne()" | Out-Null
    $mongoOk = $true; break
  } catch { Start-Sleep -Seconds 2 }
}
if (-not $mongoOk) { Write-Error "MongoDB not healthy"; exit 1 }

Write-Host "Checking Redis connection..." -ForegroundColor Cyan
$redisOk = $false
for ($i=0; $i -lt 10; $i++) {
  try {
    docker exec coagulation-buddy-redis redis-cli PING | Select-String -Pattern PONG -Quiet | Out-Null
    $redisOk = $true; break
  } catch { Start-Sleep -Seconds 2 }
}
if (-not $redisOk) { Write-Error "Redis not healthy"; exit 1 }

Write-Host "Infrastructure OK" -ForegroundColor Green
exit 0
