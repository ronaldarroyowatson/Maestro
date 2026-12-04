# ADR 0003: Otto First Capability Existence Check

## Status

Accepted

## Context

The ecosystem requires a blocking, contract-based mechanism that prevents duplicate capabilities and misplacement.

## Decision

Adopt the Capability Existence Check:

1. declare the capability contract;
2. classify it as infrastructure or AI capability;
3. search the registry;
4. record Reuse, Extend, Compose, or Create;
5. place it in the owner layer;
6. register, document, and expose it through the command service.

## Consequences

- CEC records are required in reviews and agent changes.
- Waivers require owner and expiry.
- Duplicate or unregistered capabilities are defects.
