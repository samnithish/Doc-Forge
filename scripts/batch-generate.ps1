# DocForge - Batch File Generation Script
# This script handles batch document creation with progress reporting
# Usage: powershell -ExecutionPolicy Bypass -File batch-generate.ps1 -OutputPath <path> -Manifest <json-file-path>

param(
    [Parameter(Mandatory=$true)]
    [string]$OutputPath,
    
    [Parameter(Mandatory=$true)]
    [string]$Manifest
)

# Read manifest (JSON file containing array of {fileName, format, content})
$manifestData = Get-Content $Manifest -Raw | ConvertFrom-Json

# Ensure output directory exists
if (-not (Test-Path $OutputPath)) {
    New-Item -ItemType Directory -Path $OutputPath -Force | Out-Null
}

$total = $manifestData.Count
$success = 0
$failed = 0

Write-Host "BATCH_START|$total"

foreach ($item in $manifestData) {
    $fullPath = Join-Path $OutputPath "$($item.fileName).$($item.format)"
    
    try {
        $bytes = [System.Convert]::FromBase64String($item.content)
        [System.IO.File]::WriteAllBytes($fullPath, $bytes)
        $success++
        Write-Host "FILE_SUCCESS|$($item.fileName).$($item.format)"
    } catch {
        $failed++
        Write-Host "FILE_FAILED|$($item.fileName).$($item.format)|$($_.Exception.Message)"
    }
}

Write-Host "BATCH_COMPLETE|$success|$failed|$total"

# Clean up manifest
Remove-Item $Manifest -Force -ErrorAction SilentlyContinue

exit 0
