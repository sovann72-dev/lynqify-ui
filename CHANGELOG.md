# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- New `ImageResize` extension for Tiptap with interactive resizing handles and layout controls.
- `CustomLink` extension for enhanced link handling and attribute management.
- Re-exported core Tiptap hooks and components (`Editor`, `useEditor`, `EditorContent`) from the library root.
- Exported `BatchImageGalleryProps` interface.
- Exported `JSONContent` and ProseMirror core libraries (`@tiptap/pm/model`, `@tiptap/pm/view`, `@tiptap/pm/state`) for consumer integration.

### Changed

- Refactored various extensions to use `type` imports for better TypeScript compliance and build performance.
- Decoupled `BatchImageGalleryNodeView` from `BatchSegmentImagesExtension` to support custom NodeView injection.

### Removed

- Internal `BatchImageGalleryNodeView.tsx` component (moved to consumer implementation).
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
