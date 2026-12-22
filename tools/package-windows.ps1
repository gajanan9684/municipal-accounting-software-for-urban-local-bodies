$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$root = (Get-Location).Path
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Invalid package version' }
$work = Join-Path ([System.IO.Path]::GetTempPath()) ("municipal-package-" + [guid]::NewGuid())
$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Force -Path $work,$dist | Out-Null
try {
  # Only files tracked in the tested source revision; add outputs freshly built by CI.
  $sourceZip = Join-Path $work 'source.zip'
  git archive --format=zip --output=$sourceZip HEAD
  if ($LASTEXITCODE -ne 0) { throw 'Source archive failed' }
  $name = "Municipalaccounting-v$version"
  $package = Join-Path $work $name
  Expand-Archive -Path $sourceZip -DestinationPath $package
  Copy-Item 'public/assets/app.js' (Join-Path $package 'public/assets/app.js') -Force
  Copy-Item 'app/payment-domain.cjs' (Join-Path $package 'app/payment-domain.cjs') -Force

  # Get the exact Node x64 distribution from the official Node release and verify checksum.
  $nodeVersion = (& node --version).Trim()
  if ($nodeVersion -notmatch '^v24\.\d+\.\d+$') { throw 'Node 24 required' }
  $nodeFile = "node-$nodeVersion-win-x64.zip"
  $nodeZip = Join-Path $work $nodeFile
  $manifest = Join-Path $work 'SHASUMS256.txt'
  $base = "https://nodejs.org/dist/$nodeVersion"
  Invoke-WebRequest -Uri "$base/$nodeFile" -OutFile $nodeZip
  Invoke-WebRequest -Uri "$base/SHASUMS256.txt" -OutFile $manifest
  $line = Get-Content $manifest | Where-Object { $_ -match ('^[a-f0-9]{64}\s+' + [regex]::Escape($nodeFile) + '$') }
  if (@($line).Count -ne 1) { throw 'Node checksum missing or ambiguous' }
  $expected = ($line -split '\s+')[0]
  if ((Get-FileHash $nodeZip -Algorithm SHA256).Hash.ToLower() -ne $expected) { throw 'Node checksum mismatch' }
  $nodeExtract = Join-Path $work 'node'
  Expand-Archive -Path $nodeZip -DestinationPath $nodeExtract
  $nodeDir = Join-Path $nodeExtract "node-$nodeVersion-win-x64"
  $runtime = Join-Path $package 'runtime'
  New-Item -ItemType Directory -Path $runtime | Out-Null
  Copy-Item (Join-Path $nodeDir 'node.exe') $runtime
  Copy-Item (Join-Path $nodeDir 'LICENSE') (Join-Path $runtime 'LICENSE.txt')

  # Compile launcher from the same revision; no old release archive or executable reuse.
  $csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
  if (-not (Test-Path $csc)) { throw '64-bit .NET Framework compiler unavailable' }
  $assembly = Join-Path $work 'ReleaseVersion.cs'
  "[assembly:System.Reflection.AssemblyVersion(`"$version.0`")]`n[assembly:System.Reflection.AssemblyFileVersion(`"$version.0`")]" | Set-Content -Encoding UTF8 $assembly
  $exe = Join-Path $package 'Municipalaccounting.exe'
  & $csc /nologo /target:winexe /platform:x64 "/out:$exe" /reference:System.Windows.Forms.dll /reference:System.Web.Extensions.dll (Join-Path $package 'tools/Launcher.cs') $assembly
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path $exe)) { throw 'Launcher compilation failed' }
  if ([Reflection.AssemblyName]::GetAssemblyName($exe).Version.ToString(3) -ne $version) { throw 'Compiled launcher assembly version mismatch' }
  $zip = Join-Path $dist "$name-windows-x64.zip"
  Compress-Archive -Path $package -DestinationPath $zip -CompressionLevel Optimal -Force
  $hash = (Get-FileHash $zip -Algorithm SHA256).Hash.ToLower()
  "$hash  $name-windows-x64.zip" | Set-Content -Encoding ASCII (Join-Path $dist 'SHA256SUMS.txt')

  # Smoke-test the actual distributable ZIP in a clean extraction.
  $verifyDir = Join-Path $work 'verify'
  Expand-Archive -Path $zip -DestinationPath $verifyDir
  $verified = Join-Path $verifyDir $name
  if ((Get-Content (Join-Path $verified 'package.json') -Raw | ConvertFrom-Json).version -ne $version) { throw 'Package version mismatch' }
  $launched = Start-Process -FilePath (Join-Path $verified 'Municipalaccounting.exe') -ArgumentList @('--smoke-test',$version) -PassThru -Wait
  if ($launched.ExitCode -ne 0) { throw "Extracted Windows launcher smoke failed: $($launched.ExitCode)" }
  & (Join-Path $verified 'runtime/node.exe') (Join-Path $verified 'tools/test-windows-launcher.cjs') $verified
  if ($LASTEXITCODE -ne 0) { throw 'Windows launcher isolation test failed' }
  Push-Location $verified
  try {
    $files = @(Get-ChildItem tests -Filter '*.test.cjs' | ForEach-Object { $_.FullName })
    & '.\runtime\node.exe' --test @files
    if ($LASTEXITCODE -ne 0) { throw 'Extracted ZIP tests failed' }
  } finally { Pop-Location }
  Write-Host "Verified clean Windows pilot: $zip (SHA256 $hash)"
} finally {
  Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
}
