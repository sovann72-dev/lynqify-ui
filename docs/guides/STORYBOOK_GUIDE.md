# Storybook Guide

This guide outlines the best practices, structure, and AI-driven development standards for Storybook in the **Lynqify** project.

## Table of Contents
- [Core Philosophy](#core-philosophy)
- [Structuring Your Storybook](#structuring-your-storybook)
- [Writing Effective Stories](#writing-effective-stories)
- [AI-Driven Development (MCP)](#ai-driven-development-mcp)
- [Documentation Standards](#documentation-standards)
- [References](#references)

---

## Core Philosophy
Storybook is our **frontend workshop**. We use it to:
- **Isolate Components**: Build and test UI in isolation from the main app.
- **Documentation**: Provide a single source of truth for designers and developers.
- **QA & Testing**: Verify interactions, accessibility, and visual regressions.
- **Zero Production Impact**: Story files are excluded from production builds.

## Structuring Your Storybook
We follow a hierarchical structure to keep the workshop organized.

### Hierarchy Levels
1. **Category**: Top-level grouping (e.g., `Design System`, `Modules`, `Features`).
2. **Folder**: Groups related components (e.g., `Atoms`, `Molecules`, `Forms`).
3. **Component**: The specific component being documented.
4. **Story**: Individual states or variations.

### Recommended Hierarchy Styles
- **Atomic Design**: `Atoms / Molecules / Organisms / Templates / Pages`.
- **Functional**: `Layout / Navigation / Data Entry / Feedback`.
- **Status-Based**: `Stable / Experimental / Deprecated`.

## Writing Effective Stories
Every component should have a set of standard stories:

| Story Type | Purpose |
| :--- | :--- |
| **Overview/Docs** | The default documentation page explaining "Why" and "When" to use. |
| **Playground** | A story with all `Controls` enabled for interactive experimentation. |
| **Feature Stories** | Covers all states (Loading, Error, Empty) and variants (Primary, Secondary). |
| **Recipe Stories** | Demonstrates how the component integrates with others in real-world scenarios. |

### Best Practices
- **Small & Focused**: Each story should demonstrate **one** concept.
- **Avoid Slop**: Don't dump every possible variant into a single "Kitchen Sink" story.
- **Hoisting**: For single-story components, match the story name to the component name for "Single-story hoisting" in the UI.

## AI-Driven Development (MCP)
We leverage the **Storybook Model Context Protocol (MCP)** to empower AI agents (like Antigravity) to understand and use our component library correctly.

### AI Best Practices
- **JSDoc Descriptions**: Use JSDoc comments on component exports. Storybook extracts these for the AI manifest.
- **Usage Examples**: AI uses your stories as examples. Write stories that clearly show correct API usage.
- **Manifest Curation**: 
  - Use the `!manifest` tag to exclude stories that demonstrate anti-patterns or internal utilities that the AI shouldn't use.
  - `export const InternalTool = { tags: ['!manifest'] };`

## Documentation Standards
- **Prop Extraction**: We use `react-docgen-typescript` for accurate prop tables.
- **Design Tokens**: Document colors, typography, and spacing using Storybook Doc Blocks.
- **MDX**: Use MDX for free-form documentation (e.g., "Getting Started" guides, "Architecture Overview").

---

## References
- [Storybook MCP for React](https://storybook.js.org/blog/storybook-mcp-for-react/)
- [AI Best Practices](https://storybook.js.org/docs/ai/best-practices)
- [Structuring Your Storybook](https://storybook.js.org/blog/structuring-your-storybook/)
- [Naming & Hierarchy](https://storybook.js.org/docs/writing-stories/naming-components-and-hierarchy)
- [Storybook with Component Libraries](https://medium.com/@jafectnez/storybook-experience-with-a-component-library-3a6816e63e55)
