<#
.SYNOPSIS
  Triển khai trọn bộ GEMS Health (Web + Admin + Backend API) lên Google Cloud Run Free Tier
  và tự động nạp schema/seed vào Supabase PostgreSQL (tùy chọn).
.EXAMPLE
  .\deploy-all-cloudrun.ps1 `
    -ProjectId "my-gcp-project" `
    -DatabaseUrl "postgresql://postgres.xxx:PASS@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres" `
    -InitSupabase
#>
param(
  [Parameter(Mandatory=$true)][string]$ProjectId,
  [Parameter(Mandatory=$true)][string]$DatabaseUrl,
  [string]$ServiceName = "gemshealth-platform",
  [string]$Region = "asia-southeast1",
  [string]$AdminEmail = "admin@gemshealth.com.vn",
  [string]$AdminPassword = "Admin@123456",
  [string]$GeminiApiKey = "",
  [switch]$InitSupabase
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if ($InitSupabase) {
  Write-Host "[1/2] Dang khoi tao CSDL Supabase (schema + seed + tai khoan SUPER_ADMIN)..." -ForegroundColor Yellow
  if (-not (Test-Path "backend\node_modules")) {
    Push-Location backend
    npm install --omit=dev
    Pop-Location
  }
  $env:DATABASE_URL = $DatabaseUrl
  $env:ADMIN_EMAIL = $AdminEmail
  $env:ADMIN_PASSWORD = $AdminPassword
  node backend\scripts\init-supabase.js
}

$JwtSecret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 48 | ForEach-Object {[char]$_})
$JwtRefreshSecret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 48 | ForEach-Object {[char]$_})

$envVars = "NODE_ENV=production,DATABASE_URL=$DatabaseUrl,JWT_SECRET=$JwtSecret,JWT_REFRESH_SECRET=$JwtRefreshSecret"
if ($GeminiApiKey) {
  $envVars += ",GEMINI_API_KEY=$GeminiApiKey"
}

Write-Host "[2/2] Dang build & deploy tron bo Web + Admin + API len Google Cloud Run ($Region)..." -ForegroundColor Cyan

gcloud run deploy $ServiceName `
  --source . `
  --project $ProjectId `
  --region $Region `
  --platform managed `
  --allow-unauthenticated `
  --min-instances 0 `
  --max-instances 2 `
  --memory 512Mi `
  --cpu 1 `
  --set-env-vars $envVars

Write-Host ""
Write-Host "HOAN TAT TRIỂN KHAI!" -ForegroundColor Green
Write-Host "Buoc tiep theo: Gan Custom Domain tren Cloud Run Console:" -ForegroundColor White
Write-Host "  - gemshealth.com.vn       -> tu dong vao giao dien Web" -ForegroundColor Gray
Write-Host "  - admin.gemshealth.com.vn -> tu dong vao giao dien Admin" -ForegroundColor Gray
