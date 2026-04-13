# Coagulation Buddy (BCB) Docker Deployment Guide

## Quick Start

### Prerequisites
- Docker Desktop with WSL2 integration
- PowerShell 7+
- SSH access to `guido@192.168.1.152`
- Docker registry access: `registry.hollanderconsulting.nl`

### 1. First-Time Setup

```powershell
# Copy environment template
copy .env.production.example .env.production

# Edit .env.production with your settings
notepad .env.production
```

### 2. Deploy Application

```powershell
# Full deployment (build + push + deploy)
.\deploy.ps1

# Quick redeploy (preserve database)
.\redeploy.ps1

# Deploy specific version
.\deploy.ps1 -Version v1.0.0

# Deploy on custom port
.\deploy.ps1 -AppPort 8080
```

### 3. Database Management

```powershell
# Create backup
.\db-manage.ps1 -Action backup

# Restore from backup
.\db-manage.ps1 -Action restore -BackupFile bcb-backup-20240115-120000.gz

# Reset database (DESTRUCTIVE!)
.\db-manage.ps1 -Action reset

# Open MongoDB shell
.\db-manage.ps1 -Action shell

# Check database status
.\db-manage.ps1 -Action status
```

## Deployment Scripts

### `deploy.ps1` - Full Deployment
Complete deployment with options:
- `-Server`: SSH server (default: `guido@192.168.1.152`)
- `-Registry`: Docker registry (default: `registry.hollanderconsulting.nl`)
- `-Version`: Image tag (default: `latest`)
- `-SkipBuild`: Use existing image
- `-SkipPush`: Skip registry push
- `-ResetDatabase`: ⚠️ Destructive - wipes all data
- `-AppPort`: Exposed port (default: `3000`)

### `redeploy.ps1` - Quick Redeploy
Convenience wrapper that rebuilds and deploys while preserving data.

### `db-manage.ps1` - Database Operations
Manage the MongoDB database:
- `backup`: Create compressed backup
- `restore`: Restore from backup file
- `reset`: ⚠️ Delete all data
- `shell`: Interactive MongoDB shell
- `status`: Check database status

## Docker Compose Services

| Service | Container Name | Port | Purpose |
|---------|---------------|------|---------|
| app | bcb-app | 3000 | Next.js application |
| mongodb | bcb-mongodb | 27017 | MongoDB database |
| redis | bcb-redis | 6379 | Redis cache |

## Remote Server Structure

```
/opt/coagulation-buddy/
├── docker-compose.yml    # Production compose file
├── .env                  # Environment variables
└── backups/              # Database backups
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `mongodb://mongodb:27017/coagulation-buddy?replicaSet=rs0` | MongoDB connection |
| `REDIS_URL` | `redis://redis:6379` | Redis connection |
| `NEXT_PUBLIC_APP_URL` | `http://192.168.1.152:3000` | Public URL |
| `APP_PORT` | `3000` | Exposed port |
| `REGISTRY` | `registry.hollanderconsulting.nl` | Docker registry |

## Troubleshooting

### Container won't start
```powershell
# Check logs
ssh guido@192.168.1.152 "cd /opt/coagulation-buddy && docker compose logs app"

# Restart services
ssh guido@192.168.1.152 "cd /opt/coagulation-buddy && docker compose restart"
```

### Database connection issues
```powershell
# Check MongoDB status
.\db-manage.ps1 -Action status

# Reset and reinitialize
.\db-manage.ps1 -Action reset
```

### Port conflicts
```powershell
# Deploy on different port
.\deploy.ps1 -AppPort 8080
```

## Manual Server Commands

```bash
# SSH to server
ssh guido@192.168.1.152

# Navigate to deployment
cd /opt/coagulation-buddy

# View logs
docker compose logs -f

# Restart specific service
docker compose restart app

# Stop all services
docker compose down

# Start all services
docker compose up -d

# Update to latest image
docker compose pull app && docker compose up -d app
```
