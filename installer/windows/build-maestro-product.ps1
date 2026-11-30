param(
  [string]$OutputRoot = (Join-Path $env:USERPROFILE "Maestro-Windows-Product"),
  [switch]$SkipMsi
)

$ErrorActionPreference = "Stop"

function New-SafeId {
  param([Parameter(Mandatory = $true)][string]$Value)
  $normalized = $Value.Replace('\\', '/').Replace('/', '_').Replace(' ', '_')
  $normalized = $normalized.Replace('-', '_')
  $normalized = $normalized -replace '[^A-Za-z0-9_.]', '_'
  return $normalized
}

function New-ComponentXml {
  param(
    [Parameter(Mandatory = $true)][string]$SourcePath,
    [Parameter(Mandatory = $true)][string]$InstallParentId,
    [Parameter(Mandatory = $true)][string]$RelativePath,
    [Parameter(Mandatory = $true)][string]$Guid
  )

  $fileName = Split-Path $RelativePath -Leaf
  $componentId = "COMP_" + (New-SafeId -Value $RelativePath)
  $fileId = "FILE_" + (New-SafeId -Value $RelativePath)
  return @"
  <Component Id="$componentId" Directory="$InstallParentId" Guid="$Guid">
    <File Id="$fileId" Name="$fileName" Source="$SourcePath" KeyPath="yes" />
  </Component>
"@
}

function Get-RelativePath {
  param(
    [Parameter(Mandatory = $true)][string]$BasePath,
    [Parameter(Mandatory = $true)][string]$TargetPath
  )

  $baseFull = [System.IO.Path]::GetFullPath($BasePath).TrimEnd('\', '/')
  $targetFull = [System.IO.Path]::GetFullPath($TargetPath)
  $baseUri = [System.Uri]::new(($baseFull + [System.IO.Path]::DirectorySeparatorChar))
  $targetUri = [System.Uri]::new($targetFull)
  $relative = [System.Uri]::UnescapeDataString($baseUri.MakeRelativeUri($targetUri).ToString())
  return $relative.Replace('/', [System.IO.Path]::DirectorySeparatorChar)
}

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$installRoot = (Resolve-Path $OutputRoot -ErrorAction SilentlyContinue)
if (-not $installRoot) {
  New-Item -ItemType Directory -Path $OutputRoot -Force | Out-Null
}
$installRoot = (Resolve-Path $OutputRoot).Path

$stageRoot = Join-Path $installRoot "maestro-product-stage"
if (Test-Path $stageRoot) { Remove-Item -Recurse -Force $stageRoot }
New-Item -ItemType Directory -Path $stageRoot -Force | Out-Null

$copyTargets = @(
  $repoRoot,
  (Join-Path (Split-Path $repoRoot -Parent) "otto-node-engine"),
  (Join-Path (Split-Path $repoRoot -Parent) "otto-sandbox-engine"),
  (Join-Path (Split-Path $repoRoot -Parent) "otto-history-engine"),
  (Join-Path (Split-Path $repoRoot -Parent) "otto-ai-security-engine")
)

$excludedRootNames = @('.git', '.vs', '.vscode', 'dist', 'node_modules', 'coverage', '.nyc_output')

foreach ($source in $copyTargets) {
  $resolvedSource = (Resolve-Path $source).Path
  if (-not (Test-Path $resolvedSource)) {
    throw "Missing required source path: $resolvedSource"
  }

  $rootItems = Get-ChildItem -Path $resolvedSource -Force | Where-Object {
    $fullName = $_.FullName
    $isStageRoot = $fullName -ieq $stageRoot
    $isExcluded = $_.Name -in $excludedRootNames
    -not $isStageRoot -and -not $isExcluded
  }

  foreach ($item in $rootItems) {
    Copy-Item -Path $item.FullName -Destination $stageRoot -Recurse -Force
  }
}

$defaultProfile = @{
  product = "Maestro";
  version = "1.0.0";
  defaultMode = "Manual";
  modeOptions = @("Manual", "Assisted", "Autonomous", "Allow All", "Custom");
  createdAtUtc = (Get-Date).ToString("o");
  permissions = @{
    filesystem = "sandboxed";
    git = "approval-required";
    network = "approval-required";
    tools = "manual";
    mcp = "manual";
    repositories = "read-only";
  }
}

$profilePath = Join-Path $stageRoot "settings"
New-Item -ItemType Directory -Path $profilePath -Force | Out-Null
$profileJson = $defaultProfile | ConvertTo-Json -Depth 8
$profileJson | Set-Content -Path (Join-Path $profilePath "maestro-default-profile.json") -Encoding UTF8

$launchScriptPath = Join-Path $stageRoot "launch-maestro.ps1"
$launchScript = @"
param(
  [ValidateSet("Manual", "Assisted", "Autonomous", "Allow All", "Custom")]
  [string]$Mode = "Manual",
  [string]$ProfilePath = "$(Join-Path $PSScriptRoot 'settings\maestro-default-profile.json')"
)

$ErrorActionPreference = "Stop"

$resolvedProfile = (Resolve-Path $ProfilePath).Path
$config = Get-Content -Raw -Path $resolvedProfile | ConvertFrom-Json
$config.defaultMode = $Mode
$config.updatedAtUtc = (Get-Date).ToString("o")
$config | ConvertTo-Json -Depth 8 | Set-Content -Path $resolvedProfile -Encoding UTF8

Write-Host "Maestro configured for $Mode mode."
Write-Host "Profile: $resolvedProfile"
Write-Host "Use the install script to bootstrap dependencies and run the project validation checks."
"@
$launchScript | Set-Content -Path $launchScriptPath -Encoding UTF8

$portableZip = Join-Path $installRoot "Maestro-Windows-Portable.zip"
if (Test-Path $portableZip) { Remove-Item -Force $portableZip }
Compress-Archive -Path (Join-Path $stageRoot "*") -DestinationPath $portableZip -Force

if ($SkipMsi) {
  Write-Host "Portable package created at $portableZip"
  return
}

$wxsPath = Join-Path $installRoot "maestro-product.wxs"
$componentXml = @()
$allFiles = Get-ChildItem -Path $stageRoot -Recurse -File | Sort-Object FullName

foreach ($file in $allFiles) {
  $relativePath = Get-RelativePath -BasePath $stageRoot -TargetPath $file.FullName
  $safeName = $relativePath -replace '[\\/]+', '_'
  $safeName = $safeName.Replace('-', '_')
  $safeName = $safeName -replace '[^A-Za-z0-9_.]', '_'
  $componentId = "COMP_" + (New-SafeId -Value $safeName)
  $fileId = "FILE_" + (New-SafeId -Value $safeName)
  $componentXml += @"
  <Component Id="$componentId" Directory="INSTALLFOLDER" Guid="{$(New-Guid)}">
    <File Id="$fileId" Name="$safeName" Source="$($file.FullName)" KeyPath="yes" />
  </Component>
"@
}

$wixXml = @"
<?xml version="1.0" encoding="UTF-8"?>
<Wix xmlns="http://wixtoolset.org/schemas/v4/wxs">
  <Package Name="Maestro" Manufacturer="Otto" Version="1.0.0.0" UpgradeCode="{2F8E2D34-7F3F-4F92-BE61-1EE4E8A9E173}" Scope="perMachine">
    <MediaTemplate />
    <StandardDirectory Id="ProgramFiles64Folder">
      <Directory Id="INSTALLFOLDER" Name="Maestro" />
    </StandardDirectory>

    <Feature Id="MainFeature" Title="Maestro Product" Level="1">
      <ComponentGroupRef Id="ProductFiles" />
    </Feature>

    <ComponentGroup Id="ProductFiles">
      <Component Id="MaestroRoot" Directory="INSTALLFOLDER" Guid="{4A9643EA-AB61-4A32-BE75-9472F3B23F86}">
        <CreateFolder />
      </Component>
      $($componentXml -join "`n")
    </ComponentGroup>
  </Package>
</Wix>
"@

Set-Content -Path $wxsPath -Value $wixXml -Encoding UTF8
$msiPath = Join-Path $installRoot "Maestro-Windows-Installer.msi"
if (Test-Path $msiPath) { Remove-Item -Force $msiPath }

$wixExecutable = 'C:\Program Files\WiX Toolset v7.0\bin\wix.exe'
if (-not (Test-Path $wixExecutable)) {
  throw "WiX Toolset was not found at $wixExecutable. Install WiX to produce the MSI package."
}

& $wixExecutable eula accept wix7
if ($LASTEXITCODE -ne 0) {
  throw "Unable to accept the WiX Toolset EULA before building the MSI package."
}

& $wixExecutable build $wxsPath -arch x64 -out $msiPath -nologo

Write-Host "Portable archive created at: $portableZip"
Write-Host "Windows MSI created at: $msiPath"
