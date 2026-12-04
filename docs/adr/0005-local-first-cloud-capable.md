# ADR 0005: Local-First and Cloud-Capable Deployment

## Status

Accepted

## Context

Maestro must support private experimentation and enterprise adoption without depending on a hosted service.

## Decision

The core control plane, registry, profiles, evidence, and sandboxed execution operate locally. Cloud registries, policies, providers, and execution are optional governed extensions.

No data leaves locally without explicit, visible, policy-checked egress.

## Consequences

- local and remote modes share contracts and evidence formats;
- synchronization conflicts need explicit rules;
- capability degradation remains visible;
- platform guarantee differences must be documented per OS.
