# Saucedemo Playwright Portfolio

![Playwright Tests](https://github.com/Mohamed-A-M-Mohamed/saucedemo-playwright-portfolio/actions/workflows/playwright.yml/badge.svg)

🎥 **Video walkthrough:** [Watch on YouTube](https://youtu.be/FL6dsYsi6Xk)

End-to-end test framework for [saucedemo.com](https://www.saucedemo.com), built with **Playwright** and **TypeScript**.
It is a small public demo of how I structure UI test automation: Page Object Model, fixtures, a CI pipeline and a deliberate approach to flaky tests.

## What is covered

- **Login:** valid login, locked-out user error
- **Inventory:** product list, sorting by name and price (both directions), add/remove with cart badge, cart state across sorting and reload, a known Reset App State defect (`test.fail`)
- **Cart:** add and remove a product
- **Checkout:** complete purchase, validation of required fields

## Tech stack

- **AI-assisted testing:** Playwright test agents (planner, generator) in Claude Code, with human review of every plan, test and file change
- Playwright Test and TypeScript
- GitHub Actions (runs on every push, in Chromium, Firefox and WebKit)
- ESLint (with the Playwright plugin), Prettier, husky + lint-staged pre-commit hook
- dotenv for per-stage configuration

## Project structure

```
src/
  pages/            page objects (BasePage, LoginPage, InventoryPage, CartPage, ...)
    components/     shared components (Header, SidebarMenu)
  fixtures/         appFixture: logged-in state and page objects for the tests
  data/             test users
  utils/            @step decorator for report steps
tests/
  login/  inventory/  cart/  checkout/
specs/              reviewed test plans (from the planner agent)
docs/               AI review log, original planner output
env/                per-stage settings (.env.prod, .env.example)
playwright.config.ts
.github/workflows/  CI pipeline
```

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npx playwright install
```

| Command             | What it does                                 |
| ------------------- | -------------------------------------------- |
| `npm test`          | Chrome only, headless                        |
| `npm run test:demo` | Chrome, visible and slowed down (local only) |
| `npm run test:ui`   | Playwright UI mode with a step timeline      |
| `npm run test:all`  | Chromium, Firefox and WebKit                 |

Run a single folder: `npm test -- tests/checkout`

### Environments

Settings per stage live in `env/.env.<stage>` and are loaded with dotenv. `TEST_ENV` selects the stage (default: `prod`):

```bash
$env:TEST_ENV="staging"; npm test   # PowerShell
TEST_ENV=staging npm test           # bash
```

Saucedemo has only one environment, so only `env/.env.prod` exists; `env/.env.example` documents the variables.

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

| Typical cause                     | What it looks like                           | Fix                                                                       |
| --------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------- |
| Overlay (cookie banner, popup)    | Click times out, screenshot shows the dialog | Handle it in one central place, for example with `page.addLocatorHandler` |
| Locator matches the wrong element | "element is not enabled" while waiting       | Narrow it down: scope by row text, use `:enabled`                         |
| UI changed                        | "element(s) not found"                       | Update the locator in one page object                                     |
| Page or backend did not load      | Timeout on the first element                 | Wait for a specific state, check the backend                              |
| Leftover or shared test data      | Passes alone, fails in the suite             | Make tests independent, avoid hardcoded data                              |

These are causes I have fixed in a larger company project. The demo keeps the same habits at a small scale.

**Real example from this repo:** the WebKit checkout test failed about 1 in 25 runs.
`--repeat-each=50` reproduced it, the trace showed the form had reset itself (empty fields, "First Name is required"),
and the fix retries fill + Continue until the overview page opens. Verified with 200/200 green runs.

## AI-assisted test planning (human in the loop)

I use [Playwright's test agents](https://playwright.dev/docs/test-agents) (planner and generator) in Claude Code, with a human review at every step.
Agents propose; I decide.

**How it works in this repo**

1. The **planner** explores the live page and writes a test plan in Markdown.
2. I **review the plan**: choose what's worth automating, remove hardcoded data and assertions that aren't requirements.
3. The **generator** turns the reviewed scenarios into Playwright tests, which I review, refactor into the page objects and merge into the feature's spec file.
4. Every file change needs my **approval**; edits to existing files are reviewed as **diffs** before they're applied.

**Evidence**

- [Planner's original plan](docs/inventory-plan-original.md) vs [my reviewed plan](specs/inventory.md)
- [AI review log](docs/ai-review-log.md): what the agents suggested, what I decided, and why

**Example decisions from the review**

- Replaced hardcoded product orders with orders computed from the page data
- Dropped an assertion on the order of two equally priced items (an observation, not a requirement)
- Kept a real defect the planner found (Reset App State) as a `test.fail` test
- Moved locators the generator had written inline into `InventoryPage` and `SidebarMenu`
- Made all cart-button actions match the exact product name, and check the button label before clicking

<img width="934" height="494" alt="Reviewing an agent's change to the test plan as a diff" src="https://github.com/user-attachments/assets/06560b30-0909-453e-a737-968a95c91a7b" />

**Result:** 5 new inventory tests, all 42 runs green across Chromium, Firefox and WebKit, without a `CLAUDE.md`. The main agent inferred the repo's conventions from the code and the review log.

## Roadmap

- [x] `@step` decorator for readable report steps
- [x] ESLint, Prettier and a pre-commit hook
- [x] Environment configuration (base URL per stage)
- [ ] Tests for the other demo users
