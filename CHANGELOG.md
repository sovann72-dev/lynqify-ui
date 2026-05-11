# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.15] - 2026-05-11

### Fixed

- Optimized `dragover` plugin in `Video` extension to avoid redundant transaction dispatches when the drop position hasn't changed.
- Fixed `stopEvent` in `VideoNodeView` to allow drag events to bubble up to ProseMirror, enabling auto-scrolling and drop indicators.

## [1.0.14] - 2026-05-11

### Added

- Added `resizeHandleClass`, `resizeBorderClass`, `resizeHandleStyle`, and `resizeBorderStyle` options to Video extension to allow custom styling of resize handles and borders.
- Added `onUpload` hook to `Video` extension to support custom file upload logic with automatic transition from local Blob URLs to permanent URLs.
- Added `onVideoResolved` hook to `Video` extension to notify consumers when video metadata (dimensions) is resolved.

### Fixed

- Fixed video insertion behavior to add an empty paragraph after the video when inserted into an empty document.
- Fixed video resizing to prevent flickering by updating DOM `maxWidth` directly on `mousemove`.
- Fixed video playback reset issue to retain `currentTime` after resizing the node.
- Fixed `Tab` key interception for focused videos by adjusting extension registration priority to prevent conflicts with list indentation.
- Fixed space key playback toggle issue where a space character would incorrectly be inserted when video natively gains focus.
- Fixed TypeScript resolution issues in `Video` extension by using `import type` for interfaces in Vite/Cypress environments.
- Fixed a bug where `0` position for the drop indicator was incorrectly treated as falsy.
- Resolved scoping issues for `handleFilePaste` in `Video` extension by moving it to a standalone helper function.
- Resolved class implementation errors in `VideoNodeView` by correctly implementing the ProseMirror `NodeView` interface.

### Changed

- Refactored `Video` extension to follow "Deep Module" architecture, encapsulating all DOM, event, and lifecycle logic into a dedicated `VideoNodeView` class.

## [1.0.13] - 2026-05-11

### Fixed

- Fixed missing build artifacts in the previous release by rebuilding the package.

## [1.0.12] - 2026-05-11

### Added

- Added resolution detection for video nodes (`videoWidth`, `videoHeight`) in `Video` extension.
- Implemented a custom drag ghost scaled to 25% of the original element size.
- Added Space key handling for play/pause toggling on focused video elements.
- Added automatic scroll into view when a video node is selected.
- Implemented playback time retention across drag-and-drop operations.
- Added a dedicated drag handle to video nodes to separate dragging from playback interaction.
- Added GitHub Actions workflows for CI (lint, test) and Release (build, publish to NPM).
- Added CodeRabbit configuration file.

### Fixed

- Reverted drop line indicator to use a zero-height widget decoration to prevent layout shifts and flickering.
- Fixed blur reset by updating the `currentNode` reference in the `update` method of NodeView.
- Fixed a `RangeError` in Video extension's `loadedmetadata` listener by adding safety checks for valid node position.
- Fixed Video extension drag handle not working in reality by explicitly setting `draggable = true` on the handle element.
- Resolved TypeScript errors in Video extension by casting `EventTarget` to `Element` instead of `Node`.
- Fixed stale tests in `video.component.integration.cy.tsx` to align with new drag handle behavior and aspect-ratio styling.
- Isolated and architected an independent "Preview App" in `src/preview/` for manual extension verification.
- Developed a premium preview UI with a comprehensive toolbar (Bold, Italic, Headings, Lists, Tables, Indentation, Media).
- Integrated `vitest` for architecture testing with 9 core rules enforcing project isolation (Preview, Cypress, components vs tiptap).
- Created dedicated `vite.preview.config.ts` to host the preview app on port 45333, avoiding conflicts with Cypress.

### Changed

- Refactored project configuration (Vite, TSConfig) to support decoupled library, preview, and test environments.
- Renamed architecture tests to follow `.test.ts` naming convention.
- Isolated and architected an independent "Preview App" in `src/preview/` with its own `index.html`.
- Refined Video extension drag behavior to strictly require the drag handle, preventing accidental drags when interacting with video controls.

## [1.0.11] - 2026-05-11

### Added

- Implemented visual feedback (shrink effect) and smooth transitions during drag-and-drop for the `Video` extension.
- Added integration test for drag-and-drop shrink behavior.

## [1.0.10] - 2026-05-11

### Added

- Exported `VideoAttributes` and `SubtitleTrack` from the main entry point to support consumer type-safety.
- Implemented subtitle and track support for Video and Audio nodes.
- Integrated keyboard shortcuts (Backspace/Delete) for reliable media node deletion.
- Added comprehensive integration tests for the `Video` extension.

### Changed

- Updated dts build configuration to disable type bundling for better consumer compatibility.

## [1.0.9] - 2026-05-11

### Added

- Implemented `Video` extension for Tiptap supporting native video, audio, and iframe embeds.
- Added type-safe interfaces for `VideoAttributes`, `SubtitleTrack`, and `VideoExtensionOptions`.
- Implemented responsive containerization with intrinsic aspect-ratio support.
- Improved `updateVideo` command to automatically manage node selection and editor focus.
- Added unit tests for `Indent` extension covering commands, tab handlers, and backspace handlers.
- Added comprehensive unit and integration tests for `ImageResize` extension (Vitest & Cypress).
- Implemented comprehensive integration tests for list indentation and dynamic styling (Vitest & Cypress).
- Added `test:integration:e2e` and `test:integration:component` scripts to `package.json`.

### Changed

- Improved `CustomBulletList` and `CustomOrderedList` to include 20px base padding for markers.
- Refactored `DynamicBulletStyling` to correctly handle initial document state and bullet detection.
- Updated Cypress configuration to disable terminal log piping to files.
- Renamed list integration Cypress tests to follow the `.component.integration.cy.tsx` convention.
- Moved `BatchSegmentImages` extension and types to a dedicated subdirectory `BatchSegmentImages/`.
- Cleaned up comments and references to feature requirements in `ListIndentIntegration` extension.

### Fixed

- Fixed indentation transfer logic in `ListIndentIntegration` tests for nested list structures.
- Resolved incorrect padding calculations in list extensions where Level 0 and Level 1 were visually identical.
- Fixed `parseHTML` and `renderHTML` in `ImageResize` extension to correctly handle `containerStyle` and maintain attributes.
- Fixed `Shift+Tab` handler test in `Indent` extension to mock `TextSelection.near` correctly.

## [1.0.8] - 2026-05-08

### Changed

- Moved Tiptap dependencies to `peerDependencies` to resolve duplicate type issues in consumer projects.

## [1.0.7] - 2026-05-08

### Added

- Exported `BatchImageGalleryProps` interface.
- Exported `JSONContent` and ProseMirror core libraries (`@tiptap/pm/model`, `@tiptap/pm/view`, `@tiptap/pm/state`) for consumer integration.

### Changed

- Decoupled `BatchImageGalleryNodeView` from `BatchSegmentImagesExtension` to support custom NodeView injection.
- Updated `BatchSegmentImagesOptions` to support both `'first'` and `'last'` positions for the `onAdd` callback.

### Removed

- Internal `BatchImageGalleryNodeView.tsx` component (moved to consumer implementation).

## [1.0.6] - 2026-05-07

### Added

- Fully bundled Tiptap Core and React with subpath exports for consumer integration.

## [1.0.5] - 2026-05-07

### Added

- Re-exported Tiptap React and Core under subpaths to simplify consumer imports.

## [1.0.4] - 2026-05-07

### Changed

- Bundled Tiptap extensions within the library to resolve consumer build errors related to missing dependencies.

## [1.0.3] - 2026-05-07

### Changed

- Updated internal dependencies and optimized build configuration.

## [1.0.2] - 2026-05-07

### Added

- Implemented `ImageResize` and `CustomLink` extensions for the RichTextEditor.

### Changed

- Refactored type-safe imports for all RichTextEditor extensions.

## [1.0.1] - 2026-05-07

### Changed

- Configured library build mode for package publication.
- Exported internal components and utilities for consumer projects.

## [1.0.0] - 2026-05-06

### Added

- Initial project setup with React, TypeScript, and Vite.
- Implemented core design system with Vanilla CSS.
- Integrated Husky, Lint-staged, and Commitlint for development workflow.
- Implemented custom TipTap extensions for RichTextEditor.

### Changed

- Enabled `vite-tsconfig-paths` for native TypeScript alias support.
- Updated `@tiptap` dependencies to v3.22.5.
- Downgraded `lint-staged` to version 15 to maintain compatibility with Node.js v22.22.0.
- Enabled `incremental` compilation in `tsconfig.json` for faster development cycles.
- Refined ESLint and Prettier configuration for enhanced code quality.

### Fixed

- Resolved multiple TypeScript compilation errors related to `verbatimModuleSyntax` and path alias issues.
- Fixed unused variable warnings in `DynamicBulletStyling` and `ListIndentIntegration` extensions.
- Resolved broken path aliases and missing imports in RichTextEditor extensions.

[Unreleased]: https://github.com/lynqify/lynqify-ui/compare/v1.0.15...HEAD
[1.0.15]: https://github.com/lynqify/lynqify-ui/compare/v1.0.14...v1.0.15
[1.0.14]: https://github.com/lynqify/lynqify-ui/compare/v1.0.13...v1.0.14
[1.0.13]: https://github.com/lynqify/lynqify-ui/compare/v1.0.12...v1.0.13
[1.0.10]: https://github.com/lynqify/lynqify-ui/compare/v1.0.9...v1.0.10
[1.0.9]: https://github.com/lynqify/lynqify-ui/compare/v1.0.8...v1.0.9
[1.0.8]: https://github.com/lynqify/lynqify-ui/compare/v1.0.7...v1.0.8
[1.0.7]: https://github.com/lynqify/lynqify-ui/compare/v1.0.6...v1.0.7
[1.0.6]: https://github.com/lynqify/lynqify-ui/compare/v1.0.5...v1.0.6
[1.0.5]: https://github.com/lynqify/lynqify-ui/compare/v1.0.4...v1.0.5
[1.0.4]: https://github.com/lynqify/lynqify-ui/compare/v1.0.3...v1.0.4
[1.0.3]: https://github.com/lynqify/lynqify-ui/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/lynqify/lynqify-ui/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/lynqify/lynqify-ui/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/lynqify/lynqify-ui/releases/tag/v1.0.0
