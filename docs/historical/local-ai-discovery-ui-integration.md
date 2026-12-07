# AI Discovery UI Integration Contract

## Scope

Phase D introduces the `AI Discovery` section as a contract-backed Maestro surface.

## New UI Surface

- Feature ID: `maestro.ai-discovery`
- Route: `/maestro/ai-discovery`
- Panel: `ai-discovery`

Configured in:

- `otto/manifests/maestro-feature-catalog.json`
- `otto/manifests/maestro-ui-contract.json`
- `ui/navigation/maestro-panels.json`
- `ui/settings/maestro-ui-settings.json`
- `ui/panels/maestro-ai-discovery-panel.json`

## Required Panel Actions

- Run First Scan
- Rescan Device
- Continuous Discovery Toggle

## Required Panel Status/Output Fields

- `scanStatus`
- `resourceCounts`
- `lastScanTime`
- `discoveryLogs`

## Grouped Resource Output

The state builder groups discovered resources by type for UI rendering:

- Models
- Agents
- MCP Servers
- Tools
- Endpoints
- Other

Each item includes:

- name
- description
- status
- version
- path
- metadata
- expandable details

## Runtime-backed State Builder

`features/local-ai-discovery/services/ui-integration/index.ts` provides `AiDiscoveryUiStateBuilder` to project discovered `ResourceNode` inventory into deterministic UI state.

This keeps the graph/resource registry as the source of truth while supporting the required discovery dashboard shape.

## Live Shell Validation

The Maestro browser shell invokes discovery through `POST /api/discovery/scan`. The endpoint constructs `LocalAiDiscoveryService`, runs `scanAll()` against the local machine and repository context, and returns:

- detected resources
- registry count
- graph node count
- graph edge count
- resource type counts
- scan timestamp

The AI Discovery page provides a tab-specific `Run AI Discovery` action and a `Rescan local machine` action after results are available. The scan is read-only and does not install software or modify projects.

Live validation on 2026-11-29 returned:

- Resources: 3
- Registry entries: 4
- Graph nodes: 4
- Graph edges: 3

Settings that are not used during normal runtime operation, including Install Status, Diagnostics, Logs, and Telemetry, are presented together in the Settings navigation group.

## Persistent Inventory and AI Tools Browser

Successful scans are persisted to `runtime/discovery-inventory.json`. The inventory remains available when navigating away from AI Discovery or reopening the local shell.

The AI Tools page:

- Loads inventory through `GET /api/discovery/inventory`
- Displays discovered models, runtimes, MCP servers, repositories, endpoints, and devices as selectable cards
- Shows status, location, last-seen time, relationships, metadata, and available size information
- Labels memory usage explicitly as unavailable when discovery did not report process memory telemetry
- Provides `Rescan & Refresh` to replace the persistent inventory with a fresh local scan

Live validation on 2026-11-29 confirmed that a scan returns 3 resources and persists 4 registry nodes, with the inventory remaining readable through a separate API request.

## Otto Ecosystem Routing

Discovery is routed through the existing Otto command service rather than implemented as an ad hoc command surface:

- `ai.discovery.scan` executes a read-only local scan and persists the inventory.
- `ai.discovery.inventory` reads the persisted inventory.
- Maestro's HTTP shell calls these commands through `@otto/command-service`.
- The Otto command schemas define API and CLI exposure metadata for future Otto server/UI reuse.

If the Otto command surface or desktop shell gains additional discovery UI, it should extend these command schemas and the Maestro feature contract instead of creating a separate discovery implementation.
