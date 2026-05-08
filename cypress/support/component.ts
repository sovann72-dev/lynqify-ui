import './commands';
import { mount } from 'cypress/react';
// eslint-disable-next-line import/no-unresolved
// @ts-ignore
import installLogsCollector from 'cypress-terminal-report/src/installLogsCollector';

installLogsCollector();

beforeEach(() => {
  cy.log(`Test: ${Cypress.currentTest.title}`);
});

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      mount: typeof mount;
    }
  }
}

Cypress.Commands.add('mount', (jsx, options, rerenderKey) => {
  return mount(jsx, options, rerenderKey);
});
