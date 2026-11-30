# Otto Ecosystem Architecture and Testing Audit

## Audit Scope

Repositories reviewed:

- Maestro
- otto-command-service
- otto-server
- otto-ui
- otto-node-engine
- otto-sandbox-engine
- otto-history-engine
- otto-ai-security-engine

## Executive Finding

The ecosystem has a strong feature-first runtime base and substantial test coverage, but it does not yet have a complete single source of truth for commands.

**Overall status: FAIL**

## Verified Strengths

- Maestro runtime behavior is primarily organized under `features/<feature-name>/`.
- Feature tests are commonly kept beside their feature under `features/*/tests/`.
- Otto node engine, sandbox engine, history engine, and AI security engine have executable implementations and focused tests.
- Otto command service uses schemas plus handler modules as an architectural contract.
- Security and sandbox tests include path escape, replay, self-grant, approval, and rollback scenarios.

## Violations

### Critical - Maestro shell owns independent API routes

Evidence:

- `ui/maestro-shell/server.mjs` implements `http.createServer` and owns `/api/health`, `/api/validate`, `/api/security-probe`, `/api/permission-mode`, `/api/discovery/scan`, and `/api/discovery/inventory`.
- Some routes now call Otto command schemas, but health, validation, sandbox, and permission behavior remain shell-owned.

Required correction:

- Move every executable route behind Otto command schemas and the Otto server.
- Keep Maestro shell as a static renderer/browser host or a thin Otto-server proxy.
- The shell must not implement executable policy, discovery, validation, history, or security logic.

### High - Otto server routes bypass command schemas

Evidence:

- `otto-server/src/routes/health.ts` defines `/health` directly.
- `otto-server/src/routes/modules.ts` defines `/modules` directly.
- `otto-server/src/routes/updates.ts` defines a hardcoded CourseForge update descriptor.

Required correction:

- Register HTTP routes by loading Otto command schemas.
- Replace hardcoded descriptors with command-backed implementations or remove placeholder routes.
- Do not maintain parallel route registries outside `otto-command-service`.

### High - Inconsistent UI feature metadata

Evidence:

- The live Maestro shell navigation is maintained in `ui/maestro-shell/app.js`.
- Otto feature/UI manifests duplicate the page list in JSON.
- Adding a page therefore requires manual synchronization instead of deriving navigation from the canonical feature catalog.

Required correction:

- Make Otto UI/feature contracts feed all navigation.
- Add contract validation that rejects missing or duplicate pages.
- Remove duplicated live nav definitions from the Maestro shell.

### High - Test depth is uneven across repositories

Evidence:

- Otto node engine has feature tests for graph, storage, execution, and plugins.
- Otto sandbox, history, and AI security engines have small Node test files with some failure/edge coverage.
- Otto UI service tests mainly validate static service output.
- Otto server tests validate health/modules/courseforge update data rather than command routing.

Required correction:

- Every user-visible feature needs success, common-failure, and edge-case tests.
- At minimum each feature must cover missing configuration, invalid input, disconnected/degraded services, duplicates, malformed metadata, permissions, empty data, large data, concurrent updates, and path boundaries where applicable.
- Replace static UI service tests with integration tests against command-backed behavior.

### Medium - Placeholder and mock evidence remains

Evidence:

- Maestro pipeline comments retain embedded registration placeholders.
- Otto server update data is product-specific placeholder state.
- Otto UI service registries are static demo-like summaries rather than live command-backed state.
- Mock/fake objects in tests are appropriate when they are isolation doubles, but must not be production fallbacks.

Required correction:

- Remove demo descriptors from runtime output.
- Use Otto update, command, and registry services as runtime sources.
- Keep mocks isolated to test code.

### Medium - Feature folder consistency

Evidence:

- Maestro's major runtime features use `features/<feature>/`.
- Shared platform utilities appropriately live under `src/shared`.
- Integration scripts and some UI shell files are root-level support surfaces, not new business features.
- No repository-wide critical feature is currently outside feature structure, but UI shell behavior is already being centralized through Otto.

Required correction:

- Keep cross-feature contracts explicit.
- Add a structural test that rejects runtime business logic outside approved feature/shared boundaries.

## Remediation Plan

1. Generate Otto command schemas for all Maestro executable behaviors.
2. Add generic schema-driven command routes to Otto server.
3. Reduce Maestro shell to static asset hosting plus thin Otto server proxying.
4. Derive Maestro navigation from Otto feature/UI contracts.
5. Replace Otto server placeholder update/module data with command-backed or explicitly unimplemented responses.
6. Add common-failure and edge-case suites to every product feature.
7. Add structural, command-boundary, placeholder, and live endpoint audits to CI.

## Immediate Execution Status

- [x] Centralize AI discovery API routing in Otto server
- [x] Remove executable `/api/*` behavior from the Maestro shell
- [x] Add schema validation and unexpected-parameter rejection to Otto command execution
- [x] Live-verify Otto discovery scan and persisted inventory
- [ ] Centralize remaining Maestro health/validation/security/permission behaviors
- [ ] Command-back Maestro health/validation/security/discovery
- [ ] Replace Otto server update placeholder
- [ ] Derive navigation from canonical contracts
- [ ] Add repository architecture test
- [ ] Add common-failure and edge-case tests

### AI Center and Install Status corrective phase

- [x] Added a failing rescan UI regression test and corrected the POST request to include valid JSON.
- [x] Added a failing repair verification test and implemented `verifyOnly` artifact checks.
- [x] Added a failing AI tab duplication test and consolidated AI Discovery plus AI Tools into AI Center.
- [x] Added Install Status Verify & Repair action routed through `maestro.repair`.
- [x] Added an all-feature verification runner and generated the product feature report.
- [x] Changed healthy repair verification to return mode `verify` instead of `repair`.
- [x] Added Otto notification emit/list command schemas with persistent JSONL logging.
- [x] Added a fixed top-center toast host used across Maestro tabs.

## Verified Corrective Results

- Otto server test suite: PASS, 4 tests
- Otto server test suite: PASS, 6 tests
- Otto command-service test suite: PASS, 11 tests
- Maestro UI runtime suite: PASS, 10 tests
- Otto notification command suite: PASS
- Maestro typecheck: PASS
- Otto server typecheck: PASS
- All-product feature verifier: PASS, 0 failures
- Live UI status: PASS, HTTP 200
- Live Otto discovery scan: PASS, 3 resources
- Live Otto inventory: PASS, 4 persisted nodes
- Legacy Maestro `/api/discovery/scan`: FAIL as expected, HTTP 404

## Remaining Risks

- `otto-server` npm install reports 12 dependency vulnerabilities that require dependency-specific review.
- Otto server update routes still use a placeholder CourseForge descriptor.
- Otto UI services still include static demo summaries and need command-backed integration.
- Some Maestro health, validation, sandbox, and permission behavior remains in feature modules and must be explicitly routed through schemas if exposed as product commands.

## Validation Report Format

Every corrective phase will report:

- Feature
- Tests Executed
- Results (PASS/FAIL)
- Failure Modes Tested
- Edge Cases Tested
- Known Limitations
- Recommended Improvements
