# 解压 bugs/ 目录下所有 ZIP 文件（PowerShell 版本）

$bugsDir = "F:\AICode\TestTool\bugs"

Write-Host "=== 解压 Bug 压缩包 ===" -ForegroundColor Cyan

$zipFiles = Get-ChildItem -Path $bugsDir -Filter "*.zip" -File

if ($zipFiles.Count -eq 0) {
    Write-Host "未找到 ZIP 文件" -ForegroundColor Yellow
    exit 0
}

foreach ($zip in $zipFiles) {
    $extractDir = Join-Path $bugsDir $zip.BaseName

    if (Test-Path $extractDir) {
        Write-Host "跳过已解压: $($zip.BaseName)" -ForegroundColor Gray
    } else {
        Write-Host "解压: $($zip.BaseName)" -ForegroundColor Green
        Expand-Archive -Path $zip.FullName -DestinationPath $extractDir -Force
    }
}

Write-Host ""
Write-Host "=== 解压完成 ===" -ForegroundColor Cyan
Write-Host "已解压目录:"
Get-ChildItem -Path $bugsDir -Directory | Where-Object { $_.Name -ne "scripts" } | ForEach-Object {
    Write-Host "  $($_.Name)/" -ForegroundColor White
}
