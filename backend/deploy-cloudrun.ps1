param(
  [Parameter(Mandatory=$true)][string]$ProjectId,
  [Parameter(Mandatory=$true)][string]$DatabaseUrl,
  [string]$ServiceName = "gemshealth-api",
  [string]$Region = "asia-southeast1",
  [string]$JwtSecret = "",
  [string]$GeminiApiKey = ""
)

if (-not $JwtSecret) {
  $JwtSecret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 48 | ForEach-Object {[char]$_})
}
$JwtRefreshSecret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 48 | ForEach-Object {[char]$_})

Write-Host "Deploying $ServiceName to Google Cloud Run ($Region) — Free Tier optimized..." -ForegroundColor Cyan

$envVars = "NODE_ENV=production,DATABASE_URL=$DatabaseUrl,JWT_SECRET=$JwtSecret,JWT_REFRESH_SECRET=$JwtRefreshSecret"
if ($GeminiApiKey) {
  $envVars += ",GEMINI_API_KEY=$GeminiApiKey"
}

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
