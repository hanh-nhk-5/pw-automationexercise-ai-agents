# Requirements Analysis — automationexercise.com smoke suite (first pass)

Source: requirements-analyst agent, 2026-12-18. Expected texts are taken from the requirements and must be confirmed by the Planner against the live site.

## Requirements (user-approved scope)
- **R1** Home page loads with main navigation (Home, Products, Cart, Signup/Login, Test Cases, API Testing, Contact us).
- **R2** Register new user → "Account Created" → "Logged in as <name>" → delete account ("Account Deleted").
- **R3** Valid login shows "Logged in as <name>"; invalid credentials show "Your email or password is incorrect!"; logout returns to login page.
- **R4** Register with an existing email shows "Email Address already exist!".
- **R5** All Products lists products; product detail shows name, category, price, availability, condition, brand; search shows "Searched Products" with matching results.
- **R6** Add products to cart with correct price/quantity/total; remove product works.
- **R7** Contact us form (name, email, subject, message, file upload) shows success.

## Decisions
- Chromium only by default; `baseURL` = https://automationexercise.com.
- Each test needing a user creates a unique throwaway account (`pw_<uuid>@example.test`) and deletes it in teardown (runs even on failure).
- No new dependencies; unique data via Node `crypto`.
- Ads/consent: handled centrally in a fixture (ad-domain request blocking via `page.route`), no sleeps.

## Scenarios

| ID | Req | Title | Pri |
|---|---|---|---|
| S01 | R1 | Home page loads with main navigation | P0 |
| S02 | R2 | Register new user, verify logged in, delete account | P0 |
| S03 | R3 | Valid login shows "Logged in as <name>" | P0 |
| S04 | R3 | Logout returns to login page | P1 |
| S05 | R3 | Invalid login shows error | P0 |
| S06 | R4 | Register with existing email shows error | P1 |
| S07 | R5 | All Products page lists products | P0 |
| S08 | R5 | Product detail shows all attributes | P1 |
| S09 | R5 | Search returns matching results | P1 |
| S10 | R6 | Add products to cart: price, quantity, total correct | P0 |
| S11 | R6 | Remove product from cart | P1 |
| S12 | R7 | Contact us form submits with file upload | P2 |

### Scenario notes
- **S01** — assert title/URL; each nav link visible (role-based, partial name match; icons in labels).
- **S02** — full UI flow; teardown must delete account if test fails midway.
- **S03** — fixture registers user then logs out; test logs in; assert "Logged in as <name>", Logout and Delete Account links.
- **S04** — logged-in user clicks Logout → `/login`, "Login to your account" visible, "Logged in as" absent.
- **S05** — random non-existent credentials → error visible, stays on login page.
- **S06** — existing (fixture) email in signup form → "Email Address already exist!", account-info form not shown.
- **S07** — "All Products" heading; ≥1 product card with name and price (no exact count).
- **S08** — first product's View Product → name/category/price/availability/condition/brand non-empty; name matches list card.
- **S09** — search term → "Searched Products"; ≥1 result; result names contain term (matching rule to confirm).
- **S10** — guest adds 2 products (Continue Shopping / View Cart modal); rows show price, qty 1, total = price × qty; prices match list ("Rs. 500" parsing).
- **S11** — one product in cart → remove (x) → row gone, empty-cart message (text to confirm).
- **S12** — fill form, upload `test-data/files/upload.txt`, accept native `confirm` (register handler before click) → success message.

## Cross-cutting risks
1. Ads/consent/`#google_vignette` intercepting clicks — largest flake risk; centrally mitigated.
2. Parallel safety — UUID-based emails; teardown deletes accounts.
3. Public site slowness/availability — sensible timeouts, CI retries.
4. UI-based teardown can leave orphan accounts (`pw_` prefix makes them identifiable).
5. Exact text assertions depend on site wording (including grammar).

## Traceability
R1: S01 · R2: S02 · R3: S03, S04, S05 · R4: S06 · R5: S07, S08, S09 · R6: S10, S11 · R7: S12

## Out of scope (this pass)
Registration field validation, cart quantity changes/persistence, checkout/payment, categories/brands, subscription, reviews, API tests, accessibility, cross-browser.

## Open questions (non-blocking; assumptions applied)
- O1 User fixture registers via UI (assumed).
- O3 Search matching rule — Planner to observe.
- O4 Quantity > 1 not in smoke (assumed).
- O5 Exact texts for empty cart / contact success / logout URL — Planner to confirm.
- O7 Contact form doesn't need login (assumed).
- O8 `example.test` emails accepted by site — verify on first run.
