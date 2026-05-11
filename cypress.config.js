import { defineConfig } from 'cypress';
import installLogsPrinter from 'cypress-terminal-report/src/installLogsPrinter.js';

export default defineConfig({
  component: {
    devServer: {
      framework: 'react',
      bundler: 'vite',
      viteConfig: {
        build: {
          lib: false,
        },
      },
    },
    specPattern: 'src/**/*.component.integration.cy.{js,jsx,ts,tsx}',
    indexHtmlFile: 'cypress/support/component-index.html',
    setupNodeEvents(on, config) {
      installLogsPrinter(on, {
        printLogsToConsole: 'always',
      });
      return config;
    },
  },
  e2e: {
    specPattern: 'src/**/*.e2e.integration.cy.{js,jsx,ts,tsx}',
    setupNodeEvents(on, config) {
      installLogsPrinter(on, {
        printLogsToConsole: 'always',
      });
      return config;
    },
    supportFile: false,
  },
});
