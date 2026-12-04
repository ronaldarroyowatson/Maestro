# ADR 0004: Registry-First Command Contracts

## Status

Accepted

## Context

Maestro needs one authoritative model of what exists and one executable command path for all interfaces.

## Decision

If a capability is unregistered, it does not exist for execution or governance. Every executable action is a registered, versioned Otto command contract with typed schemas and policy metadata.

CLI, API, UI, and agent tool surfaces are generated projections. Direct private endpoints are defects.

## Consequences

- registry and command state are enforcement inputs;
- unknown identity fails closed;
- agent tools are command grants;
- UI navigation and routes must derive from registered contracts where applicable.
