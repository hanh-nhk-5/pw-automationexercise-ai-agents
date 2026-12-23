# Requirements Analysis — regression batch: checkout & cart (second pass)

Source: requirements-analyst agent, 2026-12-23. Expected texts must be confirmed by the Planner on the live site. Conventions and decisions from [requirements-smoke.md](requirements-smoke.md) and [framework-guidelines.md](framework-guidelines.md) apply.

## Requirements (site's official Test Cases)
- **R8 (TC13)** Product quantity in cart: product detail → quantity 4 → add → cart shows qty 4, total = price × 4.
- **R9 (TC14)** Place order, register while checking out (guest → Proceed To Checkout → Register/Login modal → register → back to cart → checkout → comment → Place Order → payment → "Order Placed!" → delete account).
- **R10 (TC15)** Place order, register before checkout.
- **R11 (TC16)** Place order, login before checkout (existing user).
- **R12 (TC23)** Delivery and billing addresses on checkout match registration data.
- **R13 (TC24)** Download invoice after purchase and verify it.
- **R14 (TC20)** Search products, add all results to cart, log in, cart still holds the same products.

## Decisions
- Tag `@regression`; location `tests/regression/`; one scenario per file.
- Throwaway users only. Scenarios that register in-test (S16, S17) delete the account themselves, with `created`/`deleted` flags and `deleteThrowawayAccount()` as safety net (same pattern as S02). Existing-user scenarios use `registeredUser` and must not delete the account themselves.
- Payment data: fake test card in the test-data layer (no inline card data in specs); expiry year computed in the future. The site's payment form is a practice form; no real charge.
- Products are picked from the live page and compared against the page (no hard-coded prices).
- **Known side effect:** orders placed on the public site cannot be deleted; each run leaves fake orders attached to (deleted) throwaway accounts.
- Out of scope this pass: S14 (folded into S13), S21 guest-checkout-modal-only (covered by S16's steps), S22 empty payment form (beyond requirements).

## Scenarios

| ID | Req | Title | Pri |
|---|---|---|---|
| S13 | R8 | Product quantity 4 is reflected in the cart | P1 |
| S15 | R14 | Searched products remain in cart after login | P1 |
| S16 | R9 | Place order registering during checkout | P0 |
| S17 | R10 | Place order registering before checkout | P0 |
| S18 | R11 | Place order after logging in | P0 |
| S19 | R12 | Checkout addresses match registration details | P0 |
| S20 | R13 | Download invoice after purchase | P1 |

### Scenario notes
- **S13** — guest; detail page price recorded; quantity set to 4; cart row qty `4`, unit price matches, total = price × 4.
- **S15** — `registeredUser` (logged out); search a term with a small stable result set; add every result; cart contains exactly those names; log in; cart still contains the same set (order not asserted).
- **S16** — guest adds products → Proceed To Checkout → modal → Register/Login → register `newUser` → "Account Created!" → "Logged in as" → cart → checkout: address + order review (products, prices, total) → comment → Place Order → payment → "Order Placed!" + "Congratulations! Your order has been confirmed!" → delete account → "Account Deleted!".
- **S17** — register `newUser` first, then shop and complete checkout as S16 (no modal); delete account at end.
- **S18** — `registeredUser` logs in, shops, completes checkout; fixture teardown deletes the account.
- **S19** — register via fixture data with known values; add product; checkout; both delivery and billing blocks contain title + first/last name, company, address1, address2, city/state/zipcode, country, mobile. Assert per field (substring), each block separately. Stops before payment.
- **S20** — `registeredUser` logs in, places an order, clicks Download Invoice; a download event occurs, filename non-empty, file saved under the test's output dir is non-empty and content mentions stable data (e.g. user name / total — Planner to confirm format).

## Risks
1. Ads/vignette overlays on heavier checkout/payment pages (central ad blocking applies).
2. Long flows on a slow public site → may need per-test `test.slow()` rather than global timeout changes.
3. Cart must survive registration/login redirects (S15, S16) — Planner to confirm.
4. Orphan accounts if UI cleanup fails (`pw_` prefix) and undeletable orders (accepted side effect).
5. Invoice downloads saved to per-test paths (`testInfo.outputPath`) for parallel safety.

## Traceability
R8: S13 · R9: S16 · R10: S17 · R11: S18 · R12: S19 · R13: S20 · R14: S15

## Open questions (non-blocking; assumptions applied)
- O2 Quantity 0/negative/non-numeric out of scope.
- O3 Card validation assumed absent.
- O4 Invoice content assertions — Planner to observe actual content.
- O7 Cart survival across register/login — Planner to confirm.
