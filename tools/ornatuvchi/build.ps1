# Bitta faylli o'rnatuvchini yig'adi: tarqatish\ZulmatdagiQalqon-Ornatish.exe
# Ishlatish: powershell -ExecutionPolicy Bypass -File tools\ornatuvchi\build.ps1   (internet kerak emas)
$ErrorActionPreference = "Stop"
$root = (Resolve-Path "$PSScriptRoot\..\..").Path
$out = Join-Path $root "tarqatish"
$work = Join-Path $env:TEMP "qalqon_yig"
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$nodeExe = (Get-Command node).Source

if (Test-Path $work) { Remove-Item $work -Recurse -Force }
New-Item -ItemType Directory -Force "$work\p\app\tools", "$work\p\app\data", "$work\p\node", $out | Out-Null
Set-Location $root
cmd /c "npm run build"; if ($LASTEXITCODE) { throw "tsc xato" }
cmd /c "node tools\build_slots.cjs"; if ($LASTEXITCODE) { throw "build_slots xato" }

$app = "$work\p\app"
Copy-Item "$root\package.json", "$root\package-lock.json" $app
Copy-Item "$root\tools\build_slots.cjs" "$app\tools"
Copy-Item "$root\data\*.json" "$app\data"          # cert va aar kirmaydi
foreach ($d in "dist", "public", "node_modules") {
  robocopy "$root\$d" "$app\$d" /E /NFL /NDL /NJH /NJS /NP | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "robocopy xato: $d" }
}
Push-Location $app
cmd /c "npm prune --omit=dev --offline --ignore-scripts --no-audit --no-fund"; if ($LASTEXITCODE) { throw "npm prune xato" }
Pop-Location
# Ishlashga kerak emas: turlar, xaritalar, hujjatlar
Get-ChildItem "$app\node_modules", "$app\dist" -Recurse -File -Include *.map, *.d.ts, *.d.mts, *.d.cts, *.md, *.markdown | Where-Object { $_.Name -notmatch "^licen" } | Remove-Item -Force
Copy-Item $nodeExe "$work\p\node\node.exe"
$lic = Join-Path (Split-Path $nodeExe) "LICENSE"; if (Test-Path $lic) { Copy-Item $lic "$work\p\node\LICENSE" }

# Belgi (qalqon)
Add-Type -AssemblyName System.Drawing
$bmp = New-Object Drawing.Bitmap 256, 256
$g = [Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = "AntiAlias"
$path = New-Object Drawing.Drawing2D.GraphicsPath
$path.AddPolygon([Drawing.PointF[]]@((New-Object Drawing.PointF 128, 8), (New-Object Drawing.PointF 232, 46), (New-Object Drawing.PointF 224, 150), (New-Object Drawing.PointF 128, 248), (New-Object Drawing.PointF 32, 150), (New-Object Drawing.PointF 24, 46)))
$brush = New-Object Drawing.Drawing2D.LinearGradientBrush (New-Object Drawing.Rectangle 0, 0, 256, 256), ([Drawing.Color]::FromArgb(64, 170, 255)), ([Drawing.Color]::FromArgb(90, 50, 190)), 90
$g.FillPath($brush, $path)
$g.DrawPath((New-Object Drawing.Pen ([Drawing.Color]::White), 8), $path)
$bolt = [Drawing.PointF[]]@((New-Object Drawing.PointF 144, 52), (New-Object Drawing.PointF 84, 140), (New-Object Drawing.PointF 122, 140), (New-Object Drawing.PointF 106, 208), (New-Object Drawing.PointF 172, 112), (New-Object Drawing.PointF 134, 112))
$g.FillPolygon([Drawing.Brushes]::Gold, $bolt); $g.Dispose()
$ms = New-Object IO.MemoryStream; $bmp.Save($ms, [Drawing.Imaging.ImageFormat]::Png); $png = $ms.ToArray()
$w = New-Object IO.BinaryWriter ([IO.File]::Create("$work\q.ico"))
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]1); $w.Write([byte]0); $w.Write([byte]0); $w.Write([byte]0); $w.Write([byte]0)
$w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$png.Length); $w.Write([uint32]22); $w.Write($png); $w.Close()

$refs = "/r:System.Windows.Forms.dll", "/r:System.Drawing.dll", "/r:System.IO.Compression.dll"
& $csc /nologo /codepage:65001 /target:winexe /platform:anycpu /win32icon:"$work\q.ico" /out:"$work\p\ZulmatdagiQalqon.exe" @refs "$PSScriptRoot\Launcher.cs"; if ($LASTEXITCODE) { throw "csc xato" }

$long = Get-ChildItem "$work\p" -Recurse -File | ForEach-Object { $_.FullName.Length - "$work\p\".Length } | Measure-Object -Maximum
Write-Host "Eng uzun yo'l: $($long.Maximum)"; if ($long.Maximum -gt 190) { throw "yo'l juda uzun" }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::CreateFromDirectory("$work\p", "$work\payload.zip", "Optimal", $false)
& $csc /nologo /codepage:65001 /target:winexe /platform:anycpu /win32icon:"$work\q.ico" /resource:"$work\payload.zip,payload.zip" /out:"$out\ZulmatdagiQalqon-Ornatish.exe" @refs "$PSScriptRoot\Setup.cs"; if ($LASTEXITCODE) { throw "csc xato" }
Remove-Item $work -Recurse -Force
Get-Item "$out\*.exe" | ForEach-Object { "{0}  {1:N0} MB" -f $_.Name, ($_.Length / 1MB) }
