# NPM Guide

Standards for distributing the `@lynqify/ui` library.

## Core Philosophy
- **SemVer**: Strictly follow [Semantic Versioning](https://semver.org/) (Major.Minor.Patch).
- **Optimization**: Packages must be tree-shakable and lean (`sideEffects: false`).
- **Transparency**: Every release needs an accurate `CHANGELOG.md`.

## Package Identity
- **Scope**: Always use the `@lynqify` scope.
- **Entry Points**: Support both **ESM** (`"module"`) and **CJS** (`"main"`).
- **Types**: Always include TypeScript declarations (`"types"`).

## Dependencies
- **Peer Dependencies**: React and other host libraries should be listed as `peerDependencies` to avoid duplicates.
- **Whitelist**: Use the `"files"` array in `package.json` to only publish the `dist/` folder and essentials.

## Automated Releases (CI/CD)
**Crucial**: Releases are driven by **GitHub Actions** specifically when a **GitHub Release** is created.
- **Provenance**: Use `--provenance` to link the npm package to its source code securely.
- **Manual vs. CI**: Avoid manual `npm publish` from local machines. Use the automated pipeline (triggered by GitHub Releases) to ensure consistency and security.
