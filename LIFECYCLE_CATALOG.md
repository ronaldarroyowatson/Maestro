# LIFECYCLE_CATALOG

Canonical business/governance lifecycle states.

## 1) Shared Lifecycle Vocabulary

- **Discovered**: seen but not executable.
- **Registered**: identity and ownership established.
- **Sandboxed**: isolated trial permitted under restricted conditions.
- **Evaluated**: objective evidence recorded.
- **Approved**: human/policy authorization for scoped use.
- **Production / Operational**: approved for governed operation.
- **Suspended**: temporarily blocked pending action.
- **Retired / Archived**: no execution; history preserved.

## 2) Entity Lifecycles

### Provider Lifecycle

`Discovered -> Registered -> Active -> Deprecated -> Retired`

### Model Lifecycle

`Discovered -> Registered -> Active -> Deprecated -> Retired`

### Agent Type Lifecycle

`Draft -> Registered -> Active -> Deprecated -> Retired`

### Agent Profile Lifecycle

`Draft -> Sandboxed Testing -> Evaluated -> Approved -> Production -> Suspended -> Retired`

Notes:
- promotion creates immutable version;
- editing after promotion creates a new Draft version;
- Production is scoped by environment/data/tool policy.

### Tool Lifecycle

`Discovered -> Registered -> Tiered Review -> Approved -> Active -> Quarantined -> Retired`

### Context Lifecycle

`Discovered/Draft -> Registered -> Active -> Stale -> Archived`

### Prompt Lifecycle

`Draft -> Shared -> Evaluated -> Approved -> Deprecated -> Archived`

### Knowledge Source Lifecycle

`Discovered -> Registered -> Active -> Restricted -> Retired`

### Evaluation Lifecycle

`Planned -> Executed -> Verified -> Superseded/Expired`

### Evidence Lifecycle

`Recorded -> Verified -> Active -> Expired -> Archived`

### Trust Record Lifecycle

`Initialized -> Sandboxed -> Evaluated -> Approved -> Production -> Suspended -> Retired`

### Workflow Lifecycle

`Draft -> Verified -> Approved -> Operational -> Suspended -> Retired`

### Workflow Node Lifecycle

`Draft -> Verified -> Active -> Disabled -> Retired`

### Command Lifecycle

`Draft -> Registered -> Active -> Deprecated -> Retired`

### Registry Entry Lifecycle

`Pending Registration -> Registered -> Active -> Deprecated -> Retired`

## 3) Transition Control Rules

1. Promotion transitions require evidence.
2. Approval transitions require human/policy authorization and scope.
3. Suspended can transition to prior active state only with recorded reason.
4. Retired is terminal for execution.
5. Lifecycle transitions emit audit events and versioned records.
