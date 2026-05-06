// ***********************************************************
// This example support/e2e.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands'

// App-level benign error frequently triggered by ResizeObserver in React apps.
// We ignore only this exact class of error so real exceptions still fail tests.
Cypress.on('uncaught:exception', (err) => {
  const msg = err?.message || ''
  if (msg.includes('ResizeObserver loop completed with undelivered notifications')) {
    return false
  }
})