# Otto Deployment Core V1 Design

Date: 2026-12-06

## 1) Roadmap Validation and Capability Selection

### Selected first capability set

Otto Deployment Core V1 should implement:

- `otto.env.validate.*`
- `otto.install.orchestrate.*`
- `otto.package.verify.*`
- `otto.artifact.verify.*`

### Why this set is highest value first

From deployment planning artifacts, this set closes the earliest blockers to Phase 2 (Installation):

1. **Environment readiness uncertainty** blocks deterministic install behavior.
2. **Manifest/package integrity uncertainty** blocks safe distribution.
3. **Artifact integrity uncertainty** blocks trust and tamper detection.
4. **No orchestration contract** blocks one-command install flow composition.

This capability set directly enables deployment gating, preflight checks, and policy-driven installation readiness without implementing Maestro installer functionality itself.

## 2) Implemented Command Contracts

## `otto.env.validate.host`

Ownership: Otto  
Purpose: validate target platform/architecture baseline.

Inputs:

- `targetPlatform?: string`
- `targetArchitecture?: string`

Outputs:

- `ok: boolean`
- `platform: string`
- `architecture: string`
- `checks[]`
- `failures[]`
- `recovery[]`

Failure modes:

- unsupported platform
- missing/invalid architecture value

Recovery behavior:

- return actionable recovery guidance in `recovery[]`
- no side effects

---

## `otto.env.validate.runtime`

Ownership: Otto  
Purpose: validate runtime prerequisites (Node/npm/Python).

Inputs:

- `requiredNodeVersion?: string`
- `requiredPythonVersion?: string`
- `requireNpm?: boolean`
- `requirePython?: boolean`

Outputs:

- `ok: boolean`
- `required`
- `detected`
- `checks[]`
- `failures[]`
- `recovery[]`

Failure modes:

- required Node version not met
- npm missing/insufficient
- Python missing/insufficient

Recovery behavior:

- emit exact recovery actions per failed check
- no side effects

---

## `otto.env.validate.paths`

Ownership: Otto  
Purpose: validate required path existence and writable path access.

Inputs:

- `requiredPaths?: string[]`
- `writablePaths?: string[]`

Outputs:

- `ok: boolean`
- `checks[]`
- `failures[]`
- `recovery[]`

Failure modes:

- missing required path
- non-writable required write path

Recovery behavior:

- emit recovery guidance for path creation/permission correction
- no side effects

---

## `otto.package.verify.manifest`

Ownership: Otto  
Purpose: verify manifest parseability and required fields.

Inputs:

- `manifestPath: string` (required)
- `requiredFields?: string[]`

Outputs:

- `ok: boolean`
- `manifestPath`
- `schemaVersion?`
- `payloadId?`
- `payloadVersion?`
- `checks[]`
- `failures[]`
- `recovery[]`

Failure modes:

- malformed JSON manifest
- missing required fields

Recovery behavior:

- fail closed with parse/field failure detail
- emit remediation instructions (fix JSON / missing fields)

---

## `otto.artifact.verify.checksum`

Ownership: Otto  
Purpose: verify artifact checksum integrity.

Inputs:

- `artifactPath: string` (required)
- `expectedDigest: string` (required; supports `sha256:<hex>` or `<hex>`)
- `algorithm?: "sha256"`

Outputs:

- `ok: boolean`
- `artifactPath`
- `algorithm`
- `expectedDigest`
- `actualDigest`
- `sizeBytes`
- `checks[]`
- `failures[]`
- `recovery[]`

Failure modes:

- missing artifact file
- digest mismatch
- invalid command input

Recovery behavior:

- fail closed
- instruct trusted re-download and re-verification

---

## `otto.install.orchestrate`

Ownership: Otto  
Purpose: compose deployment core checks into one install orchestration readiness command.

Inputs:

- `mode?: "validate" | "install" | "repair"`
- `dryRun?: boolean`
- `targetPlatform?: string`
- `targetArchitecture?: string`
- `requiredNodeVersion?: string`
- `requiredPythonVersion?: string`
- `requireNpm?: boolean`
- `requirePython?: boolean`
- `ottoPayloadPath?: string`
- `maestroPayloadPath?: string`
- `requiredPaths?: string[]`
- `writablePaths?: string[]`

Outputs:

- `ok: boolean`
- `mode`
- `dryRun`
- `orchestratedAt`
- `steps[]`
- `failures[]`
- `recovery[]`
- `target`

Failure modes:

- host/runtime/path validation failures
- Otto payload manifest failure
- Maestro payload manifest failure
- lifecycle hook file missing

Recovery behavior:

- aggregate failure list with recovery actions
- persist orchestration state when not dry-run
- fail closed if any critical validation fails

## 3) Command-Service Coverage

Deployment Core V1 implementation includes:

- schema coverage in `src/schemas/`
- handler coverage in `src/handlers/ottoDeploymentCore.mjs`
- generated CLI/API support via command-service generators
- automated tests validating success/failure paths

## 4) Design Boundaries

- No Maestro installer functionality was implemented.
- No rollback/backup contracts were introduced in this milestone.
- This milestone establishes deployment-core preflight + trust baselines to unblock installation-phase implementation.
