# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.8] - 2026-05-08

### Added

- Exported `BatchImageGalleryProps` interface.
- Exported `JSONContent` and ProseMirror core libraries (`@tiptap/pm/model`, `@tiptap/pm/view`, `@tiptap/pm/state`) for consumer integration.

### Changed

- Decoupled `BatchImageGalleryNodeView` from `BatchSegmentImagesExtension` to support custom NodeView injection.
- Moved Tiptap dependencies to `peerDependencies` to resolve duplicate type issues in consumer projects.
- Updated `BatchSegmentImagesOptions` to support both `'first'` and `'last'` positions for the `onAdd` callback.

### Removed

- Internal `BatchImageGalleryNodeView.tsx` component (moved to consumer implementation).

## [Unreleased]

- Enabled `incremental` compilation in `tsconfig.json` for faster development cycles.
- Prefixed unused parameters with `_` to satisfy strict linting rules.
- Updated `ALL_EXTENSIONS` and `BASE_EXTENSIONS` to utilize `ImageResize` and `CustomLink` instead of standard defaults.
- Refined ESLint configuration for consistent code styling and removed redundant folder naming rules.

### Fixed

- Resolved multiple TypeScript compilation errors related to `verbatimModuleSyntax` and type-only dependencies.
- Fixed unused variable warnings in `DynamicBulletStyling` and `ListIndentIntegration` extensions.

- Integrated Husky for Git hook management.
- Configured Lint-staged for automated linting and formatting on pre-commit.
- Implemented Commitlint to enforce Conventional Commits.
- Added pre-push hook to run tests before pushing.

### Changed

- Enabled `vite-tsconfig-paths` for native TypeScript alias support in Vite.
- Downgraded `lint-staged` to version 15 to maintain compatibility with Node.js v22.22.0.
- Updated `@tiptap` dependencies to v3.22.5.
- Refined ESLint and Prettier configuration for enhanced code quality.

### Fixed

- Resolved broken path aliases and missing imports in RichTextEditor extensions.

[Unreleased]: https://github.com/lynqify/lynqify-ui/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/lynqify/lynqify-ui/releases/tag/v1.0.0
