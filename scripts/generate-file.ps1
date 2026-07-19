# DocForge - PowerShell File Generation Script
# Usage: powershell -ExecutionPolicy Bypass -File generate-file.ps1 -Content <base64> -OutputPath <path> -FileName <name> -Format <pdf|docx>

param(
    [Parameter(Mandatory=$true)]
    [string]$Content,
    
    [Parameter(Mandatory=$true)]
    [string]$OutputPath,
    
    [Parameter(Mandatory=$true)]
    [string]$FileName,
    
    [Parameter(Mandatory=$true)]
    [ValidateSet("pdf", "docx")]
    [string]$Format
)

# Ensure output directory exists
if (-not (Test-Path $OutputPath)) {
    New-Item -ItemType Directory -Path $OutputPath -Force | Out-Null
    Write-Host "Created directory: $OutputPath"
}

# Build full file path
$fullPath = Join-Path $OutputPath "$FileName.$Format"

# Decode base64 content and write to file
try {
    $bytes = [System.Convert]::FromBase64String($Content)
    [System.IO.File]::WriteAllBytes($fullPath, $bytes)
    Write-Host "SUCCESS: File created at $fullPath"
    exit 0
} catch {
    Write-Error "FAILED: $($_.Exception.Message)"
    exit 1
}
