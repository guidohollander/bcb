#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Quick redeploy script - rebuilds and redeploys without database reset
.DESCRIPTION
    Convenience script for rapid redeployment during development.
    Builds, pushes, and deploys the application while preserving data.
.EXAMPLE
    .\redeploy.ps1                    # Quick redeploy with defaults
    .\redeploy.ps1 -Version v1.0.1    # Deploy specific version
#>

param(
    [string]$Server = "guido@192.168.1.152",
    [string]$Version = "latest",
    [int]$AppPort = 8090  # Fixed port - update your Caddy config
)

& $PSScriptRoot\deploy.ps1 `
    -Server $Server `
    -Version $Version `
    -AppPort $AppPort `
    -SkipBuild:$false `
    -SkipPush:$false `
    -ResetDatabase:$false
