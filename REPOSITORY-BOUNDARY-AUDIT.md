# Repository Boundary Audit

Date: 2026-12-06

## Boundary Rule

- Maestro should contain application-level AI platform concerns.
- Otto should contain reusable platform-management concerns.

## Boundary Validation

## Maestro application concerns (expected)

- payload declaration and product configuration
- AI/domain command definitions and UI contract manifests
- lifecycle hook scripts tied to Maestro runtime behavior
- product-level diagnostics inputs and validation targets

Result: **Aligned**.

## Otto platform concerns (expected)

- command contract registry and execution surfaces
- install orchestration and environment validation
- package/artifact verification
- backup/restore/rollback and recovery orchestration
- service lifecycle control

Result: **Aligned** for recently added capabilities.

## Reusable Logic Still Living in Maestro (Extraction Debt)

| Location | Concern | Boundary assessment |
| --- | --- | --- |
| `installer/windows/minimal-installer.ps1` | install/repair validation and repo hydration routines | Reusable platform logic should progressively migrate into Otto contracts |
| `installer/linux/bootstrap.sh`, `installer/macos/bootstrap.sh`, `installer/windows/bootstrap.ps1` | bootstrap orchestration assumptions | Thin launchers are acceptable; orchestration depth should remain in Otto |
| `installer/hooks/*.sh` | lifecycle action scripts | Product-specific hooks are valid; generic lifecycle behavior should remain Otto-side |

## Otto Features Maestro Previously Duplicated (Now Reduced)

- Environment checks -> now covered by `otto.env.validate.*`
- Install preflight orchestration -> now covered by `otto.install.orchestrate`
- Recovery primitives -> now covered by `otto.backup.*`, `otto.restore.*`, `otto.rollback.*`

## Boundary Risk Assessment

- **Current risk level:** Moderate/Declining
- **Primary risk:** residual installer helper logic in Maestro could drift from Otto contracts if not continuously reconciled

## Recommendation

Continue extracting generic installer/repair validation helpers from Maestro scripts into Otto command contracts while preserving Maestro-specific hooks as product-owned behavior.
