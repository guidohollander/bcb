#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Database management utilities for Coagulation Buddy
.DESCRIPTION
    Backup, restore, and reset the MongoDB database.
.PARAMETER Action
    Action to perform: backup, restore, reset, shell
.PARAMETER BackupFile
    Path for backup/restore file (default: bcb-backup-$(Get-Date -Format yyyyMMdd-HHmmss).gz)
.PARAMETER Server
    SSH server address (default: guido@192.168.1.152)
.PARAMETER RemoteDir
    Remote deployment directory (default: /opt/coagulation-buddy)
.EXAMPLE
    .\db-manage.ps1 -Action backup                    # Create backup
    .\db-manage.ps1 -Action restore -BackupFile ... # Restore from backup
    .\db-manage.ps1 -Action reset                    # RESET DATABASE (destructive!)
    .\db-manage.ps1 -Action shell                     # Open MongoDB shell
#>

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("backup", "restore", "reset", "shell", "status")]
    [string]$Action,
    
    [string]$BackupFile = "",
    [string]$Server = "guido@192.168.1.152",
    [string]$RemoteDir = "/opt/coagulation-buddy"
)

$ErrorActionPreference = "Stop"

$Green = "`e[32m"
$Yellow = "`e[33m"
$Red = "`e[31m"
$Blue = "`e[34m"
$Reset = "`e[0m"

function Write-Status {
    param([string]$Message, [string]$Color = $Green)
    Write-Host "$Color$Message$Reset"
}

switch ($Action) {
    "backup" {
        if ($BackupFile -eq "") {
            $BackupFile = "bcb-backup-$(Get-Date -Format 'yyyyMMdd-HHmmss').gz"
        }
        
        Write-Status "Creating database backup..." $Blue
        $cmd = "cd $RemoteDir && docker compose exec -T mongodb mongodump --archive --gzip --db=coagulation-buddy > $RemoteDir/backups/$BackupFile"
        
        ssh -o StrictHostKeyChecking=no $Server "mkdir -p $RemoteDir/backups"
        ssh -o StrictHostKeyChecking=no $Server $cmd
        
        if ($LASTEXITCODE -eq 0) {
            Write-Status "✓ Backup created: $BackupFile" $Green
            
            # Download backup locally
            scp -o StrictHostKeyChecking=no "$Server`:$RemoteDir/backups/$BackupFile" .
            Write-Status "✓ Backup downloaded to: .\$BackupFile" $Green
        }
    }
    
    "restore" {
        if ($BackupFile -eq "" -or -not (Test-Path $BackupFile)) {
            Write-Status "Error: Backup file not found: $BackupFile" $Red
            Write-Status "Usage: .\db-manage.ps1 -Action restore -BackupFile <path>" $Yellow
            exit 1
        }
        
        Write-Status "Restoring database from: $BackupFile" $Blue
        $confirmation = Read-Host "This will OVERWRITE existing data. Type 'RESTORE' to confirm"
        
        if ($confirmation -eq "RESTORE") {
            # Upload backup file
            scp -o StrictHostKeyChecking=no $BackupFile "$Server`:$RemoteDir/restore-temp.gz"
            
            # Restore
            $cmd = "cd $RemoteDir && docker compose exec -T mongodb mongorestore --archive --gzip --drop < restore-temp.gz && rm restore-temp.gz"
            ssh -o StrictHostKeyChecking=no $Server $cmd
            
            if ($LASTEXITCODE -eq 0) {
                Write-Status "✓ Database restored successfully" $Green
            }
        } else {
            Write-Status "Restore cancelled" $Yellow
        }
    }
    
    "reset" {
        Write-Status "⚠️  DATABASE RESET - DESTRUCTIVE ACTION!" $Red
        Write-Status "This will DELETE ALL DATA in the coagulation-buddy database!" $Red
        
        $confirmation = Read-Host "Type 'DELETE ALL DATA' to confirm database reset"
        
        if ($confirmation -eq "DELETE ALL DATA") {
            $cmd = "cd $RemoteDir && docker compose down -v && docker compose up -d mongodb redis"
            ssh -o StrictHostKeyChecking=no $Server $cmd
            
            Write-Status "✓ Database reset complete" $Green
            Write-Status "Waiting for services to start..." $Yellow
            Start-Sleep -Seconds 10
            
            # Restart app
            ssh -o StrictHostKeyChecking=no $Server "cd $RemoteDir && docker compose up -d app"
            Write-Status "✓ Application restarted" $Green
        } else {
            Write-Status "Reset cancelled" $Yellow
        }
    }
    
    "shell" {
        Write-Status "Opening MongoDB shell..." $Blue
        Write-Status "Use 'db.stats()' to see database info" $Yellow
        Write-Status "Use 'db.cases.find()' to list cases" $Yellow
        Write-Status "Type 'exit' to quit" $Yellow
        
        ssh -t -o StrictHostKeyChecking=no $Server "cd $RemoteDir && docker compose exec mongodb mongosh coagulation-buddy"
    }
    
    "status" {
        Write-Status "Database Status:" $Blue
        
        $status = ssh -o StrictHostKeyChecking=no $Server "cd $RemoteDir && docker compose ps mongodb redis"
        Write-Status $status
        
        Write-Status ""
        Write-Status "MongoDB Stats:" $Blue
        $stats = ssh -o StrictHostKeyChecking=no $Server "cd $RemoteDir && docker compose exec -T mongodb mongosh coagulation-buddy --quiet --eval 'db.stats()'"
        Write-Status $stats
    }
}

Write-Status ""
