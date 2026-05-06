# Changelog Guide

All notable changes to this project will be documented in the `CHANGELOG.md` file. This project adheres to [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Guiding Principles

- **For Humans**: Changelogs are for people, not machines. Avoid dumping git logs directly.
- **Group Changes**: Always group changes by their type (Added, Changed, etc.).
- **Chronological Order**: The latest version must always be at the top.
- **Dates**: Every release must include the date in `YYYY-MM-DD` format.
- **Links**: Versions and sections should be linkable for easy navigation.

## Change Types

Use the following categories to group your changes:

- `Added`: For new features.
- `Changed`: For changes in existing functionality.
- `Deprecated`: For soon-to-be removed features.
- `Removed`: For now removed features.
- `Fixed`: For any bug fixes.
- `Security`: In case of vulnerabilities.

## How to update the Changelog

1. **Unreleased Section**: Add your changes to the `[Unreleased]` section at the top of the file as you develop.
2. **Standard Format**:
   ```markdown
   ### Added
   - Description of the new feature.
   - Another feature description.

   ### Fixed
   - Description of the bug fix.
   ```

## Best Practices

- **Skip Refactors**: Do not list code refactors, dependency updates (unless major), or internal changes that don't affect behavior. If a refactor improves speed, list it as a performance optimization.
- **Highlight Breaking Changes**: Always prefix breaking changes with **[BREAKING]** or use the `Deprecated` section well in advance of removal.
- **Focus on Impact**: Avoid vague entries like `- Fixed bug`. Instead, explain the fix: `- Fixed crash when submitting large attachments`.
- **Category Spacing**: Keep a blank line between categories to minimize git merge conflicts.

## Handling Mistakes

- **Unreleased Bugs**: If both a bug and its fix are unreleased, **consolidate** them. Don't list the bug; just list the finalized feature.
- **Released Bugs**: If the bug was already in a public version, keep the history intact and add a new entry under `Fixed` in the current version.

## Example Structure

```markdown
# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2023-10-27
### Added
- Initial project structure.
- Implementation of the core design system.
```

---
*Reference: [Keep a Changelog v1.1.0](https://keepachangelog.com/en/1.1.0/)*
