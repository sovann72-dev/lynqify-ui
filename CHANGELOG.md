# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Initial project setup with Vite, React, and TypeScript.
- Core design system implementation (Tailwind CSS configuration and global styles).
- Project environment configuration (.env.example, .nvmrc).
- Comprehensive documentation for NPM publishing workflow and distribution standards.
- Storybook development guides and best practices for component isolation.
- Husky and Lint-staged configuration guides for automated pre-commit hooks.
- Standardized changelog management strategy and workflow documentation.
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
