# Contributing to Maestro

Thanks for helping improve Maestro.

## Project boundaries

Read [MAESTRO_FOUNDATION.md](MAESTRO_FOUNDATION.md) before proposing or implementing a feature.

- Otto owns infrastructure and platform lifecycle.
- Maestro owns AI semantics and governed AI lifecycle.
- AI capability gaps belong in Maestro; infrastructure gaps belong in Otto.
- Registry-First: unregistered capabilities cannot execute or be governed.
- Otto First: search, classify, and record reuse or creation decisions.
- Commands, APIs, and agent tools are generated from Otto command contracts.
- UI code is presentation and contains no private execution or policy logic.

## Development workflow

1. Fork or branch from the latest `main` branch.
2. Read the relevant Foundation sections and [AI_AGENT.md](AI_AGENT.md).
3. Use the Capability Existence Check and record the reuse/create decision.
4. Open or update an ADR for significant architectural decisions.
5. Keep changes narrow and feature-oriented.
6. Add or update tests for behavior changes.
7. Update documentation and changelog entries with the implementation.
8. Run the smallest relevant validation commands before submitting a PR.

## Validation commands

```bash
npm install
npm run typecheck
npm test
```

Feature work must include the repository's validation report format:

- Feature
- Tests Executed
- Results
- Failure Modes Tested
- Edge Cases Tested
- Known Limitations
- Recommended Improvements

## Pull request guidance

- Keep PRs focused on a single capability or fix.
- Update or link the related feature, architecture, and governance docs.
- Explain CEC classification, owner layer, registry impact, command surface, and rollback.
- Include security and permission impact.
- Do not weaken security to make tests pass.

## Code of conduct

Be respectful, constructive, and collaborative. Treat others like peers, not obstacles.
