# Inventory Page Test Plan (uncovered behaviour)

## Application Overview

Target: https://www.saucedemo.com/inventory.html, user standard_user / secret_sauce. Behaviour below was observed live on 2026-12-25.

**Existing coverage in tests/inventory/inventory.spec.ts (excluded from this plan)**
- After login the page title is "Products" and 6 products are listed.
- Sorting by "Price (low to high)" puts prices in ascending order.

**Conventions**
- "Fresh session" means a new browser context (empty cookies and localStorage), then logging in as standard_user / secret_sauce and landing on /inventory.html. Every scenario starts this way and is independent.
- Priority: P1 = core shopping or access control, P2 = important secondary behaviour, P3 = minor or cosmetic.
- Where a scenario describes a known defect, the expected result is the correct behaviour and the observed behaviour is stated next to it. Such a test should fail today (for example, mark it with test.fail).

**Product reference (default order)**

| Product | Price | id |
|---|---|---|
| Sauce Labs Backpack | $29.99 | 4 |
| Sauce Labs Bike Light | $9.99 | 0 |
| Sauce Labs Bolt T-Shirt | $15.99 | 1 |
| Sauce Labs Fleece Jacket | $49.99 | 5 |
| Sauce Labs Onesie | $7.99 | 2 |
| Test.allTheThings() T-Shirt (Red) | $15.99 | 3 |

**Out of scope:** behaviour of the product detail, cart, checkout, Dynamic Catalog and external pages. Links are checked for destination only.


**Status (25.12.2026)**
- Selected for generation: 1.2, 1.3, 2.1, 2.3, 4.6 (reviewed)
- All other scenarios: backlog, not yet reviewed


## Test Scenarios

### 1. Product listing and sorting

**Seed:** `tests/seed.spec.ts`

#### 1.1. [P2] Default sort is Name (A to Z) and each card shows complete, correct data

**File:** `tests/inventory/product-cards.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: The sort dropdown shows 'Name (A to Z)'
    - expect: The options are, in order: Name (A to Z), Name (Z to A), Price (low to high), Price (high to low)
  2. Read the name and price of every card in display order.
    - expect: Names and prices match the product reference table, in the order listed there
  3. Inspect each card's description, image and button.
    - expect: Each card has a non-empty description
    - expect: Each image has alt text equal to the product name, loads (naturalWidth > 0), and the six image sources are all different
    - expect: Each card has an 'Add to cart' button
    - expect: No cart badge is shown

#### 1.2. [P1] Sort by Name (Z to A), then back to Name (A to Z)

**File:** `tests/inventory/sort-by-name.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: The product list is not empty
  2. Read the name and price of every card from the page. Compute the expected orders from these names; do not hardcode them.
  3. Select 'Name (Z to A)'.
    - expect: The displayed names equal the names from step 2 sorted descending
    - expect: The dropdown label reads 'Name (Z to A)' and the URL is unchanged
    - expect: Each product keeps the price read in step 2
  4. Select 'Name (A to Z)'.
    - expect: The displayed names equal the names from step 2 sorted ascending

#### 1.3. [P1] Sort by Price (high to low)

**File:** `tests/inventory/sort-by-price-desc.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: The product list is not empty
  2. Read all prices from the page. Compute the expected order from these prices; do not hardcode it.
  3. Select 'Price (high to low)'.
    - expect: The displayed prices equal the prices from step 2 sorted descending (numerically); the order of equally priced products is not checked
    - expect: The dropdown label reads 'Price (high to low)'

#### 1.4. [P3] Sort selection resets after a page reload or a visit to a product page

**File:** `tests/inventory/sort-reset.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: Default order is shown
  2. Select 'Price (high to low)' and reload the page.
    - expect: The dropdown returns to 'Name (A to Z)' and the default order is shown
  3. Select 'Name (Z to A)', click the 'Sauce Labs Backpack' title, then click 'Back to products'.
    - expect: The dropdown shows 'Name (A to Z)' and the default order is shown
    - expect: This records current behaviour; whether the sort should persist is a product decision

### 2. Cart controls on the inventory page

**Seed:** `tests/seed.spec.ts`

#### 2.1. [P1] Adding and removing a product toggles its button and the cart badge

**File:** `tests/inventory/add-remove.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: No cart badge; the cart control's accessible name is 'Cart, empty'
  2. Click 'Add to cart' on Sauce Labs Backpack.
    - expect: Only that card's button changes to 'Remove'
    - expect: Badge shows 1; the cart accessible name is 'Cart, 1 items'
  3. Click 'Add to cart' on Sauce Labs Onesie.
    - expect: Badge shows 2
  4. Click 'Remove' on Sauce Labs Onesie.
    - expect: That button reads 'Add to cart' again and the badge shows 1
  5. Click 'Remove' on Sauce Labs Backpack.
    - expect: The badge disappears (no '0' is shown) and the accessible name is 'Cart, empty'

#### 2.2. [P2] All six products can be added

**File:** `tests/inventory/add-all.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: No cart badge
  2. Click 'Add to cart' on all six cards.
    - expect: The badge increases by 1 per click and ends at 6
    - expect: All six buttons read 'Remove'

#### 2.3. [P1] Cart state follows the product through sorting and survives a reload

**File:** `tests/inventory/cart-state.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: No cart badge
  2. Add Sauce Labs Backpack and Sauce Labs Onesie.
    - expect: Badge shows 2
  3. Select 'Price (low to high)', then 'Name (Z to A)'.
    - expect: After each sort only Backpack and Onesie show 'Remove'; badge stays 2
  4. Reload the page.
    - expect: Badge stays 2 and the same two products show 'Remove'

### 3. Navigation links

**Seed:** `tests/seed.spec.ts`

#### 3.1. [P1] Product title and image open the matching product page

**File:** `tests/inventory/product-links.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: Six products are listed
  2. For each product, click its title, check the destination, then go back. Repeat with its image.
    - expect: URL is /inventory-item.html?id=<id from the reference table>
    - expect: The product name on the destination matches the one clicked
    - expect: Going back returns to /inventory.html
  3. Select 'Price (low to high)' and click the first title.
    - expect: The URL has id=2 (Onesie), so links follow the product and not its position

#### 3.2. [P2] Cart icon opens the cart page

**File:** `tests/inventory/cart-link.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: Cart control is visible
  2. Click the cart icon.
    - expect: URL is /cart.html

#### 3.3. [P3] Footer social links open in a new tab

**File:** `tests/inventory/footer.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: Footer shows X, Facebook and LinkedIn links and the text '(c) <current year> Sauce Labs. All Rights Reserved. Terms of Service | Privacy Policy' (displayed with the copyright symbol)
  2. Check each link's href, target and rel.
    - expect: X: https://x.com/saucelabs
    - expect: Facebook: https://www.facebook.com/saucelabs
    - expect: LinkedIn: https://www.linkedin.com/company/sauce-labs/
    - expect: All have target=_blank and rel=noreferrer
    - expect: Terms of Service and Privacy Policy are plain text, not links
  3. Click the X link.
    - expect: A new tab opens at https://x.com/saucelabs and the original tab stays on /inventory.html (assert the URL only; do not depend on the external site loading)

### 4. Side menu

**Seed:** `tests/seed.spec.ts`

#### 4.1. [P2] Menu opens with the expected items and closes

**File:** `tests/inventory/menu-open-close.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: The menu is closed
  2. Click 'Open Menu'.
    - expect: Items shown: All Items, Dynamic Catalog, About, Logout, Reset App State, and a Close Menu button
  3. Click 'Close Menu'.
    - expect: The menu is hidden (aria-hidden=true)
  4. Open the menu again and press Escape.
    - expect: The menu is hidden

#### 4.2. [P3] All Items stays on the inventory page and keeps the sort

**File:** `tests/inventory/menu-all-items.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: Default order is shown
  2. Select 'Name (Z to A)', open the menu and click 'All Items'.
    - expect: URL stays /inventory.html with title 'Products'
    - expect: Sort remains 'Name (Z to A)'
    - expect: The menu remains open (observed; intent unknown)

#### 4.3. [P2] Dynamic Catalog expands a submenu with three working links

**File:** `tests/inventory/menu-dynamic-catalog.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: Menu is closed
  2. Open the menu and click 'Dynamic Catalog'.
    - expect: The button becomes expanded and shows Lazy Load, Spinner and Slider; the URL is unchanged
  3. Click each submenu item in turn, going back and reopening the menu and submenu between items.
    - expect: Lazy Load goes to /dynamic-catalog-lazy-load.html
    - expect: Spinner goes to /dynamic-catalog-spinner.html
    - expect: Slider goes to /dynamic-catalog-slider.html
    - expect: Going back returns to /inventory.html

#### 4.4. [P3] About goes to the Sauce Labs site

**File:** `tests/inventory/menu-about.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: Menu is closed
  2. Open the menu and check, then click, 'About'.
    - expect: href is https://saucelabs.com/ with no new-tab target
    - expect: The same tab navigates to https://saucelabs.com/

#### 4.5. [P2] Reset App State empties the cart

**File:** `tests/inventory/reset-badge.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: No cart badge
  2. Add two products, then open the menu and click 'Reset App State'.
    - expect: The badge disappears immediately and localStorage 'cart-contents' is removed
    - expect: The menu stays open and the user stays logged in on /inventory.html
  3. Reload the page.
    - expect: No badge and all six buttons read 'Add to cart'

#### 4.6. [P1] KNOWN DEFECT: Reset App State should restore 'Add to cart' buttons without a reload

**File:** `tests/inventory/reset-buttons.spec.ts`

**Implementation note:** mark this test with `test.fail`. Assert the expected (correct) behaviour in step 3, not the observed behaviour.

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: No cart badge
  2. Add Sauce Labs Backpack and Sauce Labs Bike Light.
    - expect: Badge shows 2 and both buttons read 'Remove'
  3. Open the menu, click 'Reset App State', then close the menu.
    - expect: Expected: all six buttons read 'Add to cart'
    - expect: Observed: the badge clears but both buttons still read 'Remove' until the page is reloaded

### 5. Session and access control

**Seed:** `tests/seed.spec.ts`

#### 5.1. [P1] Logout ends the session and blocks return to the inventory

**File:** `tests/inventory/logout.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: Products are listed
  2. Open the menu and click 'Logout'.
    - expect: The login page (/) is shown and the session-username cookie is removed
  3. Use browser Back.
    - expect: The login page shows: Epic sadface: You can only access '/inventory.html' when you are logged in.
    - expect: No products are shown

#### 5.2. [P1] Direct access without login is rejected

**File:** `tests/inventory/direct-access.spec.ts`

**Steps:**
  1. Starting state: new browser context, NOT logged in (exception to the fresh session convention).
    - expect: No session cookie
  2. Navigate to https://www.saucedemo.com/inventory.html.
    - expect: The login page is shown with: Epic sadface: You can only access '/inventory.html' when you are logged in.
    - expect: No products are shown
    - expect: Note: the server may answer this deep link with a non-200 status while the app still renders; assert on the UI, not the response status

#### 5.3. [P2] Cart contents persist across logout and login in the same browser

**File:** `tests/inventory/cart-persists-login.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html.
    - expect: No cart badge
  2. Add Sauce Labs Backpack, then log out from the menu.
    - expect: Login page is shown
  3. Log in again as standard_user.
    - expect: Badge shows 1 and Backpack shows 'Remove' (current behaviour; confirm with the product owner that it is intended)

### 6. Layout

**Seed:** `tests/seed.spec.ts`

#### 6.1. [P3] Inventory is usable on a narrow mobile viewport

**File:** `tests/inventory/mobile-layout.spec.ts`

**Steps:**
  1. Starting state: fresh session on /inventory.html with viewport 375x667.
    - expect: No horizontal overflow (document scrollWidth <= window width)
    - expect: Six products, the sort dropdown, menu button and cart icon are visible or reachable by vertical scrolling
  2. Add a product.
    - expect: The button reads 'Remove' and the badge shows 1
