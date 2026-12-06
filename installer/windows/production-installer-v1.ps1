param(
  [string]$InstallRoot = "$env:USERPROFILE\Maestro-Otto",
  [string]$ManifestPath = "",
  [ValidateSet("Install", "Repair", "Validate")]
  [string]$Mode = "Install",
  [switch]$DryRun,
  [switch]$RequireSignature,
  [string]$SignaturePath = "",
  [string]$ReportPath = "",
  [switch]$SkipDiagnostics,
  [switch]$SkipNpmCheck,
  [string]$CommandServicePath = ""
)

$ErrorActionPreference = "Stop"

function Write-Log {
  param(
    [Parameter(Mandatory = $true)]
    [string]$Message,
    [ValidateSet("INFO", "WARN", "ERROR", "OK")]
    [string]$Level = "INFO"
  )

  $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
  Write-Host "[$timestamp] [$Level] $Message"
}

function Resolve-MaestroRoot {
  return (Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
}

function Resolve-DefaultCommandServicePath {
  param([string]$MaestroRoot)
  $candidate = Join-Path (Split-Path -Parent $MaestroRoot) "otto-command-service"
  if (Test-Path -LiteralPath $candidate) {
    return $candidate
  }
  return ""
}

function Resolve-ManifestPath {
  param([string]$InputPath, [string]$MaestroRoot)
  if ([string]::IsNullOrWhiteSpace($InputPath)) {
    return (Join-Path $MaestroRoot "installer/windows/maestro-install-manifest.json")
  }
  return (Resolve-Path $InputPath).Path
}

function Ensure-Tool {
  param([Parameter(Mandatory = $true)][string]$Name)
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    throw "Required tool '$Name' was not found in PATH."
  }
}

function Invoke-Git {
  param(
    [Parameter(Mandatory = $true)]
    [string[]]$Args,
    [string]$WorkingDirectory = "",
    [switch]$IgnoreDryRun
  )

  if ($DryRun -and -not $IgnoreDryRun) {
    if ([string]::IsNullOrWhiteSpace($WorkingDirectory)) {
      Write-Log "[dry-run] git $($Args -join ' ')" "INFO"
    } else {
      Write-Log "[dry-run] (cd $WorkingDirectory) git $($Args -join ' ')" "INFO"
    }
    return
  }

  if ([string]::IsNullOrWhiteSpace($WorkingDirectory)) {
    & git @Args | Out-Host
    $code = $LASTEXITCODE
  } else {
    Push-Location $WorkingDirectory
    try {
      & git @Args | Out-Host
      $code = $LASTEXITCODE
    } finally {
      Pop-Location
    }
  }

  if ($code -ne 0) {
    throw "Git command failed: git $($Args -join ' ')"
  }
}

function Ensure-CommandServiceRepository {
  param(
    [Parameter(Mandatory = $true)]$Manifest,
    [Parameter(Mandatory = $true)][string]$RootPath,
    [string]$PreferredPath = ""
  )

  if (-not [string]::IsNullOrWhiteSpace($PreferredPath)) {
    $resolvedPreferred = (Resolve-Path $PreferredPath).Path
    $deploymentHandler = Join-Path $resolvedPreferred "src/handlers/ottoDeploymentCore.mjs"
    $remediationHandler = Join-Path $resolvedPreferred "src/handlers/ottoAutonomousRemediation.mjs"
    $trustTxHandler = Join-Path $resolvedPreferred "src/handlers/ottoTrustTransactionHardening.mjs"
    $diagnosticsHandler = Join-Path $resolvedPreferred "src/handlers/ottoDiagnostics.mjs"
    if ((Test-Path -LiteralPath $deploymentHandler) -and (Test-Path -LiteralPath $remediationHandler) -and (Test-Path -LiteralPath $trustTxHandler) -and (Test-Path -LiteralPath $diagnosticsHandler)) {
      Write-Log "Using local Otto command-service at '$resolvedPreferred'."
      return $resolvedPreferred
    }
    Write-Log "Preferred command-service path missing required handlers, falling back to manifest bootstrap." "WARN"
  }

  $repo = $Manifest.repositories | Where-Object { [string]$_.id -eq "otto-command-service" } | Select-Object -First 1
  if (-not $repo) {
    throw "Manifest does not include required repository id 'otto-command-service'."
  }

  $repoPath = Join-Path $RootPath ([string]$repo.installSubPath)
  $ref = if ([string]::IsNullOrWhiteSpace([string]$repo.ref)) { "main" } else { [string]$repo.ref }
  $branchRef = "origin/$ref"

  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $repoPath) | Out-Null

  if (-not (Test-Path (Join-Path $repoPath ".git"))) {
    Write-Log "Bootstrapping otto-command-service repository from $($repo.url)"
    Invoke-Git -IgnoreDryRun -Args @("clone", "--depth", "1", "--branch", $ref, [string]$repo.url, $repoPath)
  } else {
    Write-Log "Updating otto-command-service bootstrap repository."
    Invoke-Git -IgnoreDryRun -WorkingDirectory $repoPath -Args @("fetch", "--prune", "origin", "+refs/heads/*:refs/remotes/origin/*")
    Invoke-Git -IgnoreDryRun -WorkingDirectory $repoPath -Args @("checkout", "-B", $ref, $branchRef)
    Invoke-Git -IgnoreDryRun -WorkingDirectory $repoPath -Args @("reset", "--hard", $branchRef)
  }

  $deploymentHandler = Join-Path $repoPath "src/handlers/ottoDeploymentCore.mjs"
  $remediationHandler = Join-Path $repoPath "src/handlers/ottoAutonomousRemediation.mjs"
  $trustTxHandler = Join-Path $repoPath "src/handlers/ottoTrustTransactionHardening.mjs"
  $diagnosticsHandler = Join-Path $repoPath "src/handlers/ottoDiagnostics.mjs"
  foreach ($requiredPath in @($deploymentHandler, $remediationHandler, $trustTxHandler, $diagnosticsHandler)) {
    if (-not (Test-Path -LiteralPath $requiredPath)) {
      throw "Required Otto handler not found: $requiredPath"
    }
  }

  return $repoPath
}

function Resolve-SignaturePath {
  param(
    [string]$InputSignaturePath,
    [string]$ManifestFile
  )

  if (-not [string]::IsNullOrWhiteSpace($InputSignaturePath)) {
    return (Resolve-Path $InputSignaturePath).Path
  }
  $candidate = "$ManifestFile.sig.json"
  if (Test-Path -LiteralPath $candidate) {
    return $candidate
  }
  return ""
}

function Convert-ToOttoMode {
  param([Parameter(Mandatory = $true)][string]$ModeValue)
  switch ($ModeValue) {
    "Install" { return "install" }
    "Repair" { return "repair" }
    default { return "validate" }
  }
}

$maestroRoot = Resolve-MaestroRoot
$resolvedManifest = Resolve-ManifestPath -InputPath $ManifestPath -MaestroRoot $maestroRoot
$resolvedCommandServicePath = if ([string]::IsNullOrWhiteSpace($CommandServicePath)) { Resolve-DefaultCommandServicePath -MaestroRoot $maestroRoot } else { $CommandServicePath }
$resolvedReportPath = if ([string]::IsNullOrWhiteSpace($ReportPath)) { Join-Path $InstallRoot "installer-v1-report.json" } else { $ReportPath }
$resolvedSignaturePath = Resolve-SignaturePath -InputSignaturePath $SignaturePath -ManifestFile $resolvedManifest

Ensure-Tool -Name "git"
Ensure-Tool -Name "node"
if (($Mode -eq "Install") -or ($Mode -eq "Repair")) {
  Ensure-Tool -Name "npm"
}

New-Item -ItemType Directory -Force -Path $InstallRoot | Out-Null

$manifest = Get-Content $resolvedManifest -Raw | ConvertFrom-Json
$commandServiceRepoPath = Ensure-CommandServiceRepository -Manifest $manifest -RootPath $InstallRoot -PreferredPath $resolvedCommandServicePath

$deploymentHandler = (Resolve-Path (Join-Path $commandServiceRepoPath "src/handlers/ottoDeploymentCore.mjs")).Path.Replace("\", "/")
$remediationHandler = (Resolve-Path (Join-Path $commandServiceRepoPath "src/handlers/ottoAutonomousRemediation.mjs")).Path.Replace("\", "/")
$trustTxHandler = (Resolve-Path (Join-Path $commandServiceRepoPath "src/handlers/ottoTrustTransactionHardening.mjs")).Path.Replace("\", "/")
$diagnosticsHandler = (Resolve-Path (Join-Path $commandServiceRepoPath "src/handlers/ottoDiagnostics.mjs")).Path.Replace("\", "/")
$modeValue = Convert-ToOttoMode -ModeValue $Mode

$payload = @{
  installRoot = $InstallRoot
  manifestPath = $resolvedManifest
  signaturePath = $resolvedSignaturePath
  mode = $modeValue
  dryRun = [bool]$DryRun
  requireSignature = [bool]$RequireSignature
  skipDiagnostics = [bool]$SkipDiagnostics
  skipNpmCheck = [bool]$SkipNpmCheck
  reportPath = $resolvedReportPath
  deploymentHandler = $deploymentHandler
  remediationHandler = $remediationHandler
  trustTxHandler = $trustTxHandler
  diagnosticsHandler = $diagnosticsHandler
} | ConvertTo-Json -Compress -Depth 20
$payloadBase64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($payload))

$script = @'
import fs from 'node:fs/promises';
import path from 'node:path';

const payload = JSON.parse(Buffer.from(process.argv[1], 'base64').toString('utf8'));
process.env.OTTO_MAESTRO_ROOT = payload.installRoot;
const { envValidateHost, envValidateRuntime, envValidatePaths, installOrchestrate } = await import('file://' + payload.deploymentHandler);
const { recoveryRepairExecute } = await import('file://' + payload.remediationHandler);
const { manifestVerifyProvenance, artifactVerifySignature, installTransactionBegin, installTransactionCommit, installTransactionAbort } = await import('file://' + payload.trustTxHandler);
const { run: runDiagnostics } = await import('file://' + payload.diagnosticsHandler);

const report = {
  ok: false,
  mode: payload.mode,
  startedAt: new Date().toISOString(),
  installRoot: payload.installRoot,
  manifestPath: payload.manifestPath,
  dryRun: payload.dryRun,
  steps: [],
  failures: []
};

let transaction = null;
try {
  const host = await envValidateHost({ targetPlatform: 'win32' });
  report.steps.push({ id: 'env.host', ok: host.ok, detail: host });
  if (!host.ok) throw new Error('Host validation failed');

  const runtime = await envValidateRuntime({ requireNpm: payload.skipNpmCheck !== true, requirePython: false });
  report.steps.push({ id: 'env.runtime', ok: runtime.ok, detail: runtime });
  if (!runtime.ok) throw new Error('Runtime validation failed');

  const paths = await envValidatePaths({
    requiredPaths: [payload.manifestPath],
    writablePaths: [payload.installRoot]
  });
  report.steps.push({ id: 'env.paths', ok: paths.ok, detail: paths });
  if (!paths.ok) throw new Error('Path validation failed');

  const manifestTrust = await manifestVerifyProvenance({ manifestPath: payload.manifestPath });
  report.steps.push({ id: 'trust.manifest', ok: manifestTrust.ok, detail: manifestTrust });
  if (!manifestTrust.ok) throw new Error('Manifest provenance validation failed');

  if (payload.requireSignature === true) {
    if (!payload.signaturePath) throw new Error('Signature is required but signaturePath was not provided or found.');
    const signatureTrust = await artifactVerifySignature({
      artifactPath: payload.manifestPath,
      signaturePath: payload.signaturePath
    });
    report.steps.push({ id: 'trust.signature', ok: signatureTrust.ok, detail: signatureTrust });
    if (!signatureTrust.ok) throw new Error('Signature trust validation failed');
  } else {
    report.steps.push({ id: 'trust.signature', ok: true, detail: { skipped: true, reason: 'requireSignature=false' } });
  }

  transaction = await installTransactionBegin({
    operation: payload.mode === 'repair' ? 'repair' : 'install',
    includePaths: [payload.manifestPath],
    dryRun: payload.dryRun,
    context: { installer: 'windows-installer-v1' }
  });
  report.steps.push({ id: 'tx.begin', ok: transaction.ok, detail: transaction });
  if (!transaction.ok) throw new Error('Transaction begin failed');

  const remediation = await recoveryRepairExecute({
    manifestPath: payload.manifestPath,
    installRoot: payload.installRoot,
    mode: payload.mode,
    dryRun: payload.dryRun,
    maxAttempts: 3,
    autoRollback: true
  });
  report.steps.push({ id: 'recovery.repair', ok: remediation.ok, detail: remediation });
  if (!remediation.ok && payload.dryRun !== true) throw new Error('Autonomous remediation install flow failed');
  if (!remediation.ok && payload.dryRun === true) {
    report.steps.push({ id: 'recovery.repair.dryrun-warning', ok: true, detail: { warning: 'Dry-run does not materialize repositories; contract validation may fail by design.' } });
  }

  const maestroRepoRoot = path.join(payload.installRoot, 'repos', 'maestro');
  const hookNames = ['pre-install.sh', 'post-install.sh', 'pre-update.sh', 'post-update.sh'];
  const hooksSourceRoot = path.join(maestroRepoRoot, 'installer', 'hooks');
  const hooksTargetRoot = path.join(payload.installRoot, 'installer', 'hooks');
  await fs.mkdir(hooksTargetRoot, { recursive: true });
  for (const hookName of hookNames) {
    const sourcePath = path.join(hooksSourceRoot, hookName);
    const targetPath = path.join(hooksTargetRoot, hookName);
    try {
      await fs.copyFile(sourcePath, targetPath);
    } catch (error) {
      if (payload.dryRun === true) {
        report.steps.push({ id: `hooks.prepare.${hookName}`, ok: true, detail: { skipped: true, reason: 'dry-run', sourcePath } });
      } else {
        report.steps.push({ id: `hooks.prepare.${hookName}`, ok: false, detail: { sourcePath, error: error.message } });
      }
    }
  }

  const ottoPayloadPath = path.join(maestroRepoRoot, 'otto', 'payload.json');
  const maestroPayloadPath = path.join(maestroRepoRoot, 'otto', 'maestro-payload.json');

  const orchestration = await installOrchestrate({
    mode: payload.mode,
    dryRun: payload.dryRun,
    targetPlatform: 'win32',
    requireNpm: payload.skipNpmCheck !== true,
    requirePython: false,
    autoRollbackOnFailure: true,
    ottoPayloadPath,
    maestroPayloadPath,
    requiredPaths: [maestroRepoRoot],
    writablePaths: [path.join(payload.installRoot, 'runtime')]
  });
  report.steps.push({ id: 'install.orchestrate', ok: orchestration.ok, detail: orchestration });
  if (!orchestration.ok) throw new Error('Install orchestrate failed');

  if (!payload.skipDiagnostics) {
    const diagnostics = await runDiagnostics({ packageIds: ['otto.diagnostics.install-status'] });
    report.steps.push({ id: 'diagnostics.run', ok: diagnostics.ok === true, detail: diagnostics });
  } else {
    report.steps.push({ id: 'diagnostics.run', ok: true, detail: { skipped: true } });
  }

  const committed = await installTransactionCommit({
    transactionId: transaction.transactionId,
    summary: { installer: 'windows-installer-v1', mode: payload.mode }
  });
  report.steps.push({ id: 'tx.commit', ok: committed.ok, detail: committed });
  if (!committed.ok) throw new Error('Transaction commit failed');

  report.ok = true;
  report.completedAt = new Date().toISOString();
} catch (error) {
  report.ok = false;
  report.failedAt = new Date().toISOString();
  report.failures.push({ message: error.message });
  if (transaction?.transactionId) {
    try {
      const aborted = await installTransactionAbort({
        transactionId: transaction.transactionId,
        reason: error.message,
        autoRollback: true
      });
      report.steps.push({ id: 'tx.abort', ok: aborted.ok, detail: aborted });
    } catch (abortError) {
      report.steps.push({ id: 'tx.abort', ok: false, detail: { message: abortError.message } });
    }
  }
}

await fs.mkdir(path.dirname(payload.reportPath), { recursive: true });
await fs.writeFile(payload.reportPath, JSON.stringify(report, null, 2), 'utf8');
console.log(JSON.stringify(report));
if (!report.ok) process.exit(2);
'@

Write-Log "Executing Windows reference installer orchestration through Otto commands."
$output = & node --input-type=module -e $script $payloadBase64
if ([string]::IsNullOrWhiteSpace($output)) {
  throw "Windows installer v1 produced no output."
}

$result = $output | ConvertFrom-Json
if (-not $result.ok) {
  Write-Log "Windows installer v1 failed. Report: $resolvedReportPath" "ERROR"
  exit 2
}

Write-Log "Windows installer v1 completed successfully." "OK"
Write-Log "Report written to: $resolvedReportPath"
