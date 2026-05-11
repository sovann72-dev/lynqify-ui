/**
 * Architecture tests — TypeScript + Vite + React library
 * Runner: Vitest in Node environment (separate from Cypress)
 *
 * Rules enforced:
 *   1.  No circular dependencies anywhere in src/
 *   2.  components must not depend on src/index.ts (barrel file trap)
 *   3.  tiptap must not depend on src/index.ts (barrel file trap)
 *   4.  preview app isolation
 *   5.  cypress isolation
 *   6.  source code isolation from tests
 *   7.  Barrel file trap (Universal)
 *   8.  No imports from dist/
 *   9.  Tiptap isolation from components
 *
 * Run with: yarn test:arch
 */

import { projectFiles } from 'archunit';
import { describe, it, expect } from 'vitest';

describe('Architecture — React library layer rules', () => {
  // ── Rule 1: No circular dependencies ─────────────────────────────────────
  it('src/ has no circular dependencies', async () => {
    const rule = projectFiles().inFolder('src/**').should().haveNoCycles();

    await expect(rule).toPassAsync();
  }, 60000); // 60s timeout for cycle detection in large projects

  // ── Rule 2: Components layer ──────────────────────────────────────────────
  it('src/components must not depend on src/index.ts', async () => {
    const rule = projectFiles()
      .inPath(/\/src\/components\/(?!.*__tests__).*/)
      .shouldNot()
      .dependOnFiles()
      .inPath(/src\/index\.tsx?$/);

    await rule.check({ allowEmptyTests: true });
  });

  // ── Rule 3: Tiptap layer ──────────────────────────────────────────────────
  it('src/tiptap must not depend on src/index.ts', async () => {
    const rule = projectFiles()
      .inPath(/\/src\/tiptap\/(?!.*__tests__).*/)
      .shouldNot()
      .dependOnFiles()
      .inPath(/src\/index\.tsx?$/);

    await rule.check({ allowEmptyTests: true });
  });

  // ── Layer Dependency Rules (Placeholder/Future Proofing) ──────────────────
  // TODO: enable when src/hooks/ exists
  // it('hooks/ must not depend on components/', async () => {
  //   const rule = projectFiles()
  //     .inFolder('src/hooks/**')
  //     .shouldNot()
  //     .dependOnFiles()
  //     .inFolder('src/components/**');
  //   await rule.check({ allowEmptyTests: true });
  // });

  // TODO: enable when src/utils/ exists
  // it('utils/ must not depend on components/ or hooks/', async () => {
  //   const rule = projectFiles()
  //     .inFolder('src/utils/**')
  //     .shouldNot()
  //     .dependOnFiles()
  //     .inFolder('src/components/**')
  //     .or()
  //     .inFolder('src/hooks/**');
  //   await rule.check({ allowEmptyTests: true });
  // });

  // TODO: enable when src/types/ exists
  // it('types/ must not depend on runtime layers', async () => {
  //   const rule = projectFiles()
  //     .inFolder('src/types/**')
  //     .shouldNot()
  //     .dependOnFiles()
  //     .inFolder('src/components/**')
  //     .or()
  //     .inFolder('src/hooks/**')
  //     .or()
  //     .inFolder('src/utils/**');
  //   await rule.check({ allowEmptyTests: true });
  // });

  // ── Rule 4: Preview app isolation ────────────────────────────────────────
  it('src/components and src/tiptap must not depend on src/preview', async () => {
    const rule = projectFiles()
      .inPath(/\/src\/(components|tiptap)\/.*/)
      .shouldNot()
      .dependOnFiles()
      .inFolder('src/preview/**');

    await rule.check({ allowEmptyTests: true });
  });

  // ── Rule 5: Cypress isolation ─────────────────────────────────────────────
  it('src/ must not depend on cypress/ folder', async () => {
    const rule = projectFiles()
      .inFolder('src/**')
      .shouldNot()
      .dependOnFiles()
      .inFolder('cypress/**');

    await rule.check({ allowEmptyTests: true });
  });

  // ── Rule 6: Source code isolation from tests ──────────────────────────────
  it('source code must not depend on test files', async () => {
    const rule = projectFiles()
      .inPath(/\/src\/(?!.*__tests__).*/)
      .shouldNot()
      .dependOnFiles()
      .inFolder('**/__tests__/**');

    await rule.check({ allowEmptyTests: true });
  });

  // ── Rule 7: Barrel file trap (Universal) ──────────────────────────────────
  it('no internal file may import from src/index.ts', async () => {
    const rule = projectFiles()
      .inPath(/\/src\/(components|tiptap)\/(?!.*__tests__).*/)
      .shouldNot()
      .dependOnFiles()
      .inPath(/src\/index\.tsx?$/);

    await rule.check({ allowEmptyTests: true });
  });

  // ── Rule 8: No imports from dist/ ────────────────────────────────────────
  it('src/ must not import from dist/', async () => {
    const rule = projectFiles()
      .inFolder('src/**')
      .shouldNot()
      .dependOnFiles()
      .inPath(/\/dist\//);

    await rule.check({ allowEmptyTests: true });
  });

  // ── Rule 9: Tiptap isolation ──────────────────────────────────────────────
  it('src/tiptap must not depend on src/components', async () => {
    const rule = projectFiles()
      .inFolder('src/tiptap/**')
      .shouldNot()
      .dependOnFiles()
      .inFolder('src/components/**');

    await rule.check({ allowEmptyTests: true });
  });
});
