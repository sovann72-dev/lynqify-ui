# Storybook Workflow

This workflow defines the process for developing and maintaining UI components using Storybook in the **Lynqify** project.

## 1. Development Process
Stories should be created **concurrently** with component development.

1. **Create Component**: Build your component in `src/components/...`.
2. **Create Story**: Create a sibling file named `[ComponentName].stories.tsx`.
3. **Define Meta**: Set the `title` based on the [Hierarchy Guide](./../guides/STORYBOOK_GUIDE.md#hierarchy-levels).
4. **Implement Stories**:
   - Start with a `Default` or `Basic` story.
   - Add a `Playground` story for interactive testing.
   - Add variant stories (e.g., `Primary`, `Large`, `Disabled`).

## 2. Naming Conventions
- **Files**: `ComponentName.stories.tsx`.
- **Story Names**: Use UpperCamelCase for exports (e.g., `export const PrimaryButton = ...`). Storybook will automatically convert this to "Primary Button".
- **Category Hierarchy**: 
  - `Design System/Atoms/...` for base elements.
  - `Modules/[ModuleName]/...` for feature-specific components.
  - `Pages/...` for full-page layouts.

## 3. Data & Context Mocking
Avoid connecting components directly to real APIs or global stores inside Storybook.

- **Args Over State**: Prefer passing state as props (`args`) rather than managing internal state in the component.
- **Decorators**: Use decorators in `preview.tsx` or individual stories to wrap components in necessary providers (Theme, Auth, Router).
- **Mock Data**: Use static fixtures or factories to generate consistent mock data.

## 4. Edge Cases & Advanced Scenarios

### Edge Case: Connected Components (Redux/Context)
**Problem**: Component depends on a global store or context that is complex to mock.
**Solution**: 
1. Create a "Pure" version of the component that only takes props.
2. Export the "Pure" version for Storybook.
3. Wrap the default export in a `Decorator` that provides a mocked version of the store/context.

### Edge Case: Async Data & API Calls
**Problem**: Component fetches data on mount.
**Solution**:
- Use **MSW (Mock Service Worker)** to intercept network requests.
- Use Storybook **Loaders** to fetch data before the story renders.

### Edge Case: Third-Party Libraries (e.g., TinyMCE, Google Maps)
**Problem**: Heavy libraries that require external scripts or complex initialization.
**Solution**:
- Use a **Mock Component** if the library is not essential to the visual test.
- If essential, ensure the library is loaded via a `Preview Head` script or a specific loader that handles the initialization lifecycle.

### Edge Case: Responsive Layouts
**Problem**: Component behaves differently on Mobile vs. Desktop.
**Solution**:
- Use the **Viewport** addon to define specific stories for different breakpoints.
- `export const MobileView = { parameters: { viewport: { defaultViewport: 'mobile1' } } };`

### Edge Case: Interactive Components
**Problem**: Components that require user interaction to reach a certain state (e.g., a Modal that opens on click).
**Solution**:
- Use the **Play Function** to automate interactions.
- Use `userEvent` and `expect` from `@storybook/test` to verify behavior.

## 5. Review & QA
- **Visual Check**: Ensure the component looks correct across all defined stories.
- **A11y Check**: Use the Accessibility addon to catch common issues.
- **Interaction Testing**: Run the `play` function tests locally before committing.

---

## Maintenance
- **Refactoring**: When a component's API changes, immediately update its stories.
- **Cleanup**: Remove stories for deprecated components or features.
- **AI Curation**: If a story is no longer a good example for AI, add the `!manifest` tag.
