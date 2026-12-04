# ADR 0006: Otto Infrastructure and Maestro Intelligence Boundary

## Status

Accepted

## Context

The ecosystem needs one owner for each infrastructure and AI capability.

## Decision

Otto owns infrastructure and generic platform services. Maestro owns AI semantics and governed AI lifecycle.

Maestro declares infrastructure needs as contracts and Otto fulfills them. Cross-layer duplication is a defect. Disputed placement requires an ADR.

## Consequences

- Otto does not import or depend on Maestro.
- Maestro does not reimplement Otto infrastructure.
- AI meaning remains in Maestro.
- exceptions require owner and expiry.
