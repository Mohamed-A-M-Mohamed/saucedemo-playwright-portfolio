# Saucedemo Playwright Portfolio

![Playwright Tests](https://github.com/Mohamed-A-M-Mohamed/saucedemo-playwright-portfolio/actions/workflows/playwright.yml/badge.svg)

🎥 **Video walkthrough:** [Watch on YouTube](https://youtu.be/FL6dsYsi6Xk)

End-to-end test framework for [saucedemo.com](https://www.saucedemo.com), built with **Playwright** and **TypeScript**.
It is a small public demo of how I structure UI test automation: Page Object Model, fixtures, a CI pipeline and a deliberate approach to flaky tests.

## What is covered

- **Login:** valid login, locked-out user error
- **Inventory:** product list, sorting by price
- **Cart:** add and remove a product
- **Checkout:** complete purchase, validation of required fields

## Tech stack

- Playwright Test and TypeScript
- GitHub Actions (runs on every push, in Chromium, Firefox and WebKit)

## Project structure

```
src/
  pages/            page objects (BasePage, LoginPage, InventoryPage, CartPage, ...)
    components/     shared components (Header)
  fixtures/         appFixture: logged-in state and page objects for the tests
  data/             test users
tests/
  login/  inventory/  cart/  checkout/
playwright.config.ts
.github/workflows/  CI pipeline
```

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npx playwright install
```

| Command | What it does |
|---|---|
| `npm test` | Chrome only, headless |
| `npm run test:demo` | Chrome, visible and slowed down (local only) |
| `npm run test:ui` | Playwright UI mode with a step timeline |
| `npm run test:all` | Chromium, Firefox and WebKit |

Run a single folder: `npm test -- tests/checkout`

## Design decisions

- **Page Object Model:** pages expose actions like `login()` or `addToCart()`. Tests read like user stories and contain no selectors.
- **Fixtures:** `inventoryPage` logs in before the test starts, and every page object comes from the same fixture file.
- **Projects:** `chromium` is the default. `chromium-demo` is a slow, visible Chrome for watching or recording. It is not registered in CI.

## Locator strategy & flakiness handling

### Locators
1. Prefer stable test attributes (`data-test`) and accessible roles over CSS classes or XPath.
2. Scope instead of indexing: find the row or card by its text, then act inside it
   (`items.filter({ hasText: name }).getByRole('button', ...)`). No `.nth(2)`.
3. All locators live in page objects, never in tests.

### Waiting
4. No fixed sleeps. Web-first assertions such as `expect(locator).toHaveText(...)` retry until the page is ready.

### Isolation
5. Every test gets a fresh browser context and its own login through the fixture. Tests do not depend on each other or on order.

### How I analyse a flaky test
1. Reproduce it: `npx playwright test <file> --repeat-each=10 --workers=1`
2. Watch it: `npm run test:demo` or `npm run test:ui`, and open the screenshot or trace of the failure.
3. Name the cause, then fix the cause, not the symptom. No blind retries or bigger timeouts.

| Typical cause | What it looks like | Fix |
|---|---|---|
| Overlay (cookie banner, popup) | Click times out, screenshot shows the dialog | Handle it in one central place, for example with `page.addLocatorHandler` |
| Locator matches the wrong element | "element is not enabled" while waiting | Narrow it down: scope by row text, use `:enabled` |
| UI changed | "element(s) not found" | Update the locator in one page object |
| Page or backend did not load | Timeout on the first element | Wait for a specific state, check the backend |
| Leftover or shared test data | Passes alone, fails in the suite | Make tests independent, avoid hardcoded data |

These are causes I have fixed in a larger company project. The demo keeps the same habits at a small scale.

## Roadmap

- [ ] `@step` decorator for readable report steps
- [ ] ESLint, Prettier and a pre-commit hook
- [ ] Environment configuration (base URL per stage)
- [ ] Table tests (ag-Grid example)
- [ ] Tests for the other demo users
