# Regression Suite - Checkout and Cart Test Plan

## Application Overview

Regression plan for https://automationexercise.com (baseURL configured; use relative paths) covering R8-R14 via scenarios S13, S15, S16, S17, S18, S19, S20 from specs/requirements-regression-checkout.md, following specs/framework-guidelines.md. Everything below was confirmed on the live site on 2026-12-23 with the seed's ad-blocking fixture active.

CONVENTIONS: import { test, expect, parsePrice } only from '../../fixtures'; one test per file inside test.describe('Regression Suite'); tag { tag: '@regression' }; wrap each plan step in test.step; page objects only (no inline selectors in specs); no sleeps; assert URLs with regex (a #google_vignette hash may appear); each scenario starts from a blank, logged-out context with an empty cart. Slow flows (S16, S17, S18, S20) may call test.slow().

CONFIRMED SITE FACTS
1. Product detail (/product_details/<id>): inside .product-information: h2 name; span > span 'Rs. 500' (price); label 'Quantity:'; input#quantity (type=number, name=quantity, min=1, default value '1'); hidden input#product_id; button.btn.cart with text 'Add to cart' (getByRole('button', { name: 'Add to cart' }) is unique on this page). Filling #quantity with '4' then clicking Add to cart shows #cartModal ('Added!', 'Your product has been added to cart.', link 'View Cart' -> /view_cart, button 'Continue Shopping').
2. Cart row (/view_cart, #cart_info_table tbody tr, id='product-<id>'): .cart_description h4 > a (name, href /product_details/<id>) plus p category; .cart_price p 'Rs. 500'; .cart_quantity contains <button class='disabled'>4</button> (not an input; text '4'; existing rowQuantity locator matches it and toHaveText('4') works); .cart_total p.cart_total_price 'Rs. 2000'; a.cart_quantity_delete. Blue Top Rs. 500 x 4 = Rs. 2000 confirmed.
3. Proceed To Checkout on /view_cart is `a.btn.btn-default.check_out` with NO href (JS-driven), text 'Proceed To Checkout' (getByText or getByRole('link' ... ) unreliable because no href; use locator('.check_out') or getByText('Proceed To Checkout')). Guest click opens #checkoutModal (class 'modal show', URL stays /view_cart): h4.modal-title 'Checkout'; text 'Register / Login account to proceed on checkout.'; link 'Register / Login' (href /login, text inside <u>); button 'Continue On Cart' (.close-checkout-modal). Logged-in click navigates straight to /checkout (no modal). Page title of /view_cart after click may read 'Automation Exercise - Checkout'.
4. Cart persistence CONFIRMED both ways: (a) guest cart (Blue Top qty 4) survived the modal -> /login -> signup -> Account Created -> Continue (lands on '/') and was still present on /view_cart with qty 4 and Rs. 2000. (b) guest cart with 3 products survived login of an existing user (login redirects to '/'; /view_cart showed the same 3 items). No requirement mismatch; O7 resolved.
5. /checkout (title 'Automation Exercise - Checkout'): h2 'Address Details' and h2 'Review Your Order'. Delivery block ul#address_delivery, billing block ul#address_invoice. Each block is a <ul> with these <li> in order (all fields rendered as plain text without labels, one line each): (1) li.address_title > h3 'Your delivery address' / 'Your billing address'; (2) li.address_firstname.address_lastname 'Mr. Pw Tester' (title + '.' + first + last name); (3) 'QA Automation' company; (4) address1 '1 Test Street'; (5) address2 'Suite 100' (company, address1 and address2 each have their own li with class 'address_address1 address_address2', so they cannot be told apart by class, only by order/text); (6) li.address_city.address_state_name.address_postcode 'Toronto Ontario\n M5V 2T6' (city, state, zip in one li, separated by spaces/newline whitespace; assert by substring per field or normalise whitespace); (7) li.address_country_name 'Canada'; (8) li.address_phone '4165550100'. Billing is identical to delivery for a fresh user. Order review table #cart_info (rows tr#product-<id> with .cart_description a, .cart_price, .cart_quantity button '4', .cart_total .cart_total_price) followed by a final row with h4 'Total Amount' and p.cart_total_price 'Rs. 2000' (last tr of the table, only row with b 'Total Amount'). Comment: div#ordermsg label 'If you would like to add a comment about your order, please write it in the field below.' and textarea.form-control[name=message] (no id, no data-qa; locator '#ordermsg textarea'). Place Order: a.btn.btn-default.check_out[href='/payment'] with text 'Place Order' (getByRole('link', { name: 'Place Order' }) works).
6. /payment (title 'Automation Exercise - Payment', h2 'Payment'): form#payment-form (POST /payment). Fields (all required, plain text inputs): [data-qa=name-on-card], [data-qa=card-number], [data-qa=cvc] (placeholder 'ex. 311'), [data-qa=expiry-month] (placeholder MM), [data-qa=expiry-year] (placeholder YYYY). Submit: button[data-qa=pay-button]#submit text 'Pay and Confirm Order'. Hidden div#success_message ('Your order has been placed successfully!') exists but is not shown; real result is a redirect. Test card used: name 'PW Planner', 4111111111111111, CVC 123, 12 / 2030 accepted (no card validation observed, O3 confirmed).
7. Confirmation: URL https://automationexercise.com/payment_done/<total> (e.g. /payment_done/2000 where the number is the order total in Rs.; assert with /\/payment_done\/\d+/), title 'Automation Exercise - Order Placed'. h2[data-qa=order-placed] DOM text 'Order Placed!' (inline style green); CSS text-transform: uppercase so innerText is 'ORDER PLACED!' (toHaveText with the DOM string 'Order Placed!' works; use /order placed!/i if innerText is used). Paragraph text 'Congratulations! Your order has been confirmed!'. Link a.btn.check_out 'Download Invoice' href='/download_invoice/<total>' (e.g. /download_invoice/2000; relative to site root). Link a[data-qa=continue-button] 'Continue' href '/' (lands on home, logged in).
8. Download Invoice: clicking fires a normal Playwright 'download' event (use Promise.all([page.waitForEvent('download'), link.click()])). suggestedFilename() === 'invoice.txt'; download.url() = https://automationexercise.com/download_invoice/<total>; page stays on /payment_done/<total>. Content is a single line of plain text, 59 bytes for total 2000, EXACT format: 'Hi <firstName> <lastName>, Your total purchase amount is <total>. Thank you' e.g. 'Hi Pw Tester, Your total purchase amount is 2000. Thank you'. Name comes from the account's first and last name (NOT the account display name 'PW User ...'); total is an integer without 'Rs.' prefix or thousands separator and equals the order Total Amount. No trailing newline observed (59 bytes).
9. Search for S15: search term 'saree' returns exactly 3 products, all with the term in the name, at /products?search=saree: 'Cotton Silk Hand Block Print Saree' (Rs. 3000), 'Rust Red Linen Saree' (Rs. 3500), 'Beautiful Peacock Blue Cotton Linen Saree' (Rs. 5000). The heading 'Searched Products' (DOM text; CSS uppercase). Alternatives: 'jeans' (3: Soft Stretch Jeans, Regular Fit Straight Jeans, Grunt Blue Slim Fit Jeans), 'unicorn' (2), 'maxi' (2). Use 'saree' but record names from the live result cards and assert against those (do not hard-code names); assert count >= 2 and <= 10 as a sanity guard. After each Add to cart click Continue Shopping and wait for #cartModal hidden.
10. Registration, account-created and delete flows behave exactly as documented in specs/smoke-test-plan.md (S02). Logged-in checkout flow: Proceed To Checkout goes straight to /checkout.

REQUIREMENT / SITE MISMATCHES: none blocking. Notes: (a) quantity in cart is a disabled button, not an input; (b) address blocks do not label fields and merge city/state/zip (and render company/address1/address2 as separate undifferentiated li); (c) invoice contains only first+last name and total (no products, no address, no 'Rs.'); (d) Proceed To Checkout has no href so role-based link lookup by name only is fragile; (e) order total is also exposed in the confirmation URL and invoice href; (f) orders cannot be deleted (accepted side effect).

## Test Scenarios

### 1. Regression Suite

**Seed:** `tests/seed.spec.ts`

#### 1.1. S13 Product quantity 4 is reflected in the cart

**File:** `tests/regression/product-quantity-4-is-reflected-in-the-cart.spec.ts`

**Steps:**
  1. Requirement R8 (P1). Seed: tests/seed.spec.ts. Precondition: blank guest state, empty cart. Fixtures: productsPage, productDetailPage, cartPage. New POM members: ProductDetailPage.quantityInput = '#quantity' (or info.locator('#quantity')), ProductDetailPage.addToCartButton = info.getByRole('button', { name: 'Add to cart' }) (equivalent: '.product-information button.cart'), ProductDetailPage.setQuantity(n) = quantityInput.fill(String(n)), ProductDetailPage.addToCart() = click addToCartButton. Modal locators (addedModal, viewCartLink, continueShoppingButton) already exist on ProductsPage: either move them into a shared component or expose them on ProductDetailPage with the same selectors (#cartModal, button 'Continue Shopping', link 'View Cart'). Navigate to /product_details/1 via productDetailPage.goto(1) (Blue Top) or open the first product from /products via viewProduct. Record name and unit price from productDetailPage.name and .price (observed Blue Top, Rs. 500).
    - expect: URL matches /\/product_details\/\d+/
    - expect: Name and price are non-empty; quantityInput has value '1' by default
  2. Set quantity to 4 (productDetailPage.setQuantity(4)) and click 'Add to cart'.
    - expect: quantityInput has value '4' before clicking
    - expect: #cartModal is visible with text 'Added!' and 'Your product has been added to cart.'
  3. Click 'View Cart' in the modal.
    - expect: URL matches /\/view_cart/
    - expect: #cart_info_table is visible with exactly 1 row; cartPage.row(name) has count 1
  4. Inspect the cart row with cartPage.rowPrice, rowQuantity, rowTotal and parsePrice.
    - expect: rowPrice equals the price recorded on the detail page (e.g. 'Rs. 500')
    - expect: rowQuantity has text '4' (it is a disabled <button> inside td.cart_quantity; existing locator works)
    - expect: parsePrice(rowTotal) === parsePrice(price) * 4 (observed Rs. 2000)

#### 1.2. S15 Searched products remain in cart after login

**File:** `tests/regression/searched-products-remain-in-cart-after-login.spec.ts`

**Steps:**
  1. Requirement R14 (P1). Seed: tests/seed.spec.ts. Precondition: registeredUser fixture provides a registered, logged-out user (fixture teardown deletes it; the spec must NOT delete it). Fixtures: registeredUser, productsPage, cartPage, loginPage, header. Navigate to /products and run productsPage.search('saree').
    - expect: URL matches /\/products\?search=saree/
    - expect: Heading 'Searched Products' is visible
    - expect: At least 2 and at most 10 cards (observed 3)
  2. Record every result name via productsPage.cardName(card) (loop over all cards, collecting names into an array; observed 'Cotton Silk Hand Block Print Saree', 'Rust Red Linen Saree', 'Beautiful Peacock Blue Cotton Linen Saree'). For each card click productsPage.addToCart(card), then productsPage.continueShoppingButton, and wait for addedModal to be hidden before the next card.
    - expect: Modal shows 'Added!' after each add and closes after Continue Shopping
  3. Open /view_cart (cartPage.goto()).
    - expect: Row count equals the number of recorded results
    - expect: Each recorded name has exactly one row (cartPage.row(name) toHaveCount(1)); order not asserted
    - expect: Each row quantity is '1'
  4. Navigate to /login (loginPage.goto()) and log in with registeredUser.email / password (loginPage.login).
    - expect: URL matches home page regex /^https:\/\/automationexercise\.com\/?(#.*)?$/
    - expect: Header shows 'Logged in as <registeredUser.name>' (header.loggedInAsUser)
  5. Open /view_cart again.
    - expect: Cart still contains exactly the same set of product names (confirmed: cart survives login)
    - expect: Row count unchanged; each row quantity still '1'

#### 1.3. S16 Place order registering during checkout

**File:** `tests/regression/place-order-registering-during-checkout.spec.ts`

**Steps:**
  1. Requirement R9 (P0). Seed: tests/seed.spec.ts. Precondition: blank guest state. Fixtures: newUser (data only; the test registers and deletes the account itself, do NOT use registeredUser), productsPage, cartPage, checkoutPage, paymentPage, orderPlacedPage, loginPage, signupPage, accountStatusPage, header. Use `let created = false; let deleted = false;` and in a finally block call deleteThrowawayAccount({ page, loginPage, header, accountStatusPage }, newUser) when created && !deleted (import it from fixtures; export it from fixtures/index.ts if not already exported to specs; it is already exported as a function in that file, so only a named export in the import line is needed). Set test.slow(). Navigate to /products, add the first two products (productsPage.card(0), card(1); record names and prices; use Continue Shopping between adds), click 'View Cart' in the modal.
    - expect: URL matches /\/view_cart/
    - expect: Cart has exactly 2 rows with recorded names and prices
  2. Click 'Proceed To Checkout' as a guest (cartPage.proceedToCheckout(); locator '.check_out' / text 'Proceed To Checkout', link without href).
    - expect: URL stays /view_cart
    - expect: #checkoutModal is visible, text 'Register / Login account to proceed on checkout.' visible, link 'Register / Login' has href '/login', button 'Continue On Cart' visible
  3. Click 'Register / Login' in the modal (cartPage.checkoutModalRegisterLoginLink).
    - expect: URL matches /\/login/
    - expect: Heading 'New User Signup!' is visible
  4. Register newUser: loginPage.startSignup(newUser.name, newUser.email), signupPage.fillAccountInformation(newUser), set created = true just after filling and before createAccount (same pattern as the registeredUser fixture), signupPage.createAccount().
    - expect: URL matches /\/account_created/
    - expect: [data-qa=account-created] text matches /account created!/i
  5. Click 'Continue' (accountStatusPage.continue()).
    - expect: Header shows 'Logged in as <newUser.name>'
    - expect: Home page URL regex matches
  6. Open /view_cart (cartPage.goto()) and verify the cart survived registration.
    - expect: Cart has the same 2 rows with the same names, prices and quantity '1' (confirmed on the live site)
  7. Click 'Proceed To Checkout' (cartPage.proceedToCheckout()).
    - expect: URL matches /\/checkout/ (no modal)
    - expect: Headings 'Address Details' and 'Review Your Order' are visible
    - expect: checkoutPage.deliveryAddress and billingAddress are visible
  8. Review the order on /checkout: for each recorded product check checkoutPage.row(name) (name, price, quantity '1', total) and read checkoutPage.totalAmount.
    - expect: Each product row price equals the cart price; each row total = price x 1
    - expect: 'Total Amount' value equals the sum of all row totals (parsePrice)
    - expect: Remember the total (observed format 'Rs. 2000')
  9. Type a comment into checkoutPage.commentInput (e.g. 'Regression order comment <timestamp>') and click 'Place Order' (checkoutPage.placeOrder()).
    - expect: URL matches /\/payment/
    - expect: Heading 'Payment' is visible
  10. Fill the payment form via paymentPage.fillCard(card) with the fake card from the test-data layer (see page-object notes: name on card, 4111111111111111, CVC 123, month 12, year = current year + 3 computed) and click 'Pay and Confirm Order' (paymentPage.pay()).
    - expect: URL matches /\/payment_done\/\d+/
    - expect: orderPlacedPage.heading ([data-qa=order-placed]) has text matching /order placed!/i (DOM text 'Order Placed!', rendered uppercase)
    - expect: 'Congratulations! Your order has been confirmed!' is visible
    - expect: 'Download Invoice' link and 'Continue' link are visible
  11. Click 'Delete Account' in the header (header.deleteAccount()) and set deleted = true once the heading is shown. Do NOT click Continue first; the header link is still present on the confirmation page.
    - expect: URL matches /\/delete_account/
    - expect: [data-qa=account-deleted] matches /account deleted!/i
    - expect: 'Your account has been permanently deleted!' is visible
  12. Click 'Continue' (accountStatusPage.continue()).
    - expect: Home page URL regex matches
    - expect: 'Signup / Login' link is visible; 'Logged in as' has count 0

#### 1.4. S17 Place order registering before checkout

**File:** `tests/regression/place-order-registering-before-checkout.spec.ts`

**Steps:**
  1. Requirement R10 (P0). Seed: tests/seed.spec.ts. Precondition: blank guest state. Fixtures: newUser, loginPage, signupPage, accountStatusPage, header, productsPage, cartPage, checkoutPage, paymentPage, orderPlacedPage. The test registers and deletes the account itself with the same created / deleted flags and deleteThrowawayAccount() safety net in finally as S16. test.slow(). Navigate to /login and register newUser (startSignup, fillAccountInformation, set created = true before createAccount, createAccount).
    - expect: URL matches /\/account_created/
    - expect: [data-qa=account-created] matches /account created!/i
  2. Click 'Continue'.
    - expect: Home URL regex matches
    - expect: Header shows 'Logged in as <newUser.name>'
  3. Navigate to /products, add the first product (record name and price, card(0)), click 'View Cart' in the modal.
    - expect: URL matches /\/view_cart/
    - expect: Cart has 1 row with recorded name, price and quantity '1'
  4. Click 'Proceed To Checkout' (logged in, so no modal).
    - expect: URL matches /\/checkout/
    - expect: #checkoutModal is not visible
    - expect: Delivery and billing address blocks and the order review row for the product are visible
    - expect: Total Amount equals the product price (parsePrice)
  5. Enter a comment and click 'Place Order'.
    - expect: URL matches /\/payment/
  6. Fill the fake card and click 'Pay and Confirm Order'.
    - expect: URL matches /\/payment_done\/\d+/
    - expect: [data-qa=order-placed] matches /order placed!/i
    - expect: 'Congratulations! Your order has been confirmed!' is visible
  7. Click 'Delete Account' in the header, then 'Continue'.
    - expect: /delete_account page shows [data-qa=account-deleted] matching /account deleted!/i
    - expect: After Continue the home page is shown with 'Signup / Login' visible

#### 1.5. S18 Place order after logging in

**File:** `tests/regression/place-order-after-logging-in.spec.ts`

**Steps:**
  1. Requirement R11 (P0). Seed: tests/seed.spec.ts. Precondition: registeredUser fixture provides a registered, logged-out user; fixture teardown deletes it (the spec must NOT delete the account; teardown logs back in if needed and deletes). Fixtures: registeredUser, loginPage, header, productsPage, cartPage, checkoutPage, paymentPage, orderPlacedPage. test.slow(). Navigate to /login and log in with registeredUser credentials.
    - expect: Home URL regex matches
    - expect: Header shows 'Logged in as <registeredUser.name>'
  2. Navigate to /products, add the first product (card(0)) and click 'View Cart'.
    - expect: URL matches /\/view_cart/
    - expect: Cart row for the product with quantity '1'
  3. Click 'Proceed To Checkout'.
    - expect: URL matches /\/checkout/
    - expect: Order review row and Total Amount equal the cart price
  4. Enter a comment and click 'Place Order'; fill the fake card and click 'Pay and Confirm Order'.
    - expect: URL matches /\/payment_done\/\d+/
    - expect: [data-qa=order-placed] matches /order placed!/i
    - expect: 'Congratulations! Your order has been confirmed!' is visible
  5. Click 'Continue' on the confirmation page.
    - expect: Home URL regex matches
    - expect: Header still shows 'Logged in as <registeredUser.name>'

#### 1.6. S19 Checkout addresses match registration details

**File:** `tests/regression/checkout-addresses-match-registration-details.spec.ts`

**Steps:**
  1. Requirement R12 (P0). Seed: tests/seed.spec.ts. DECISION: use the registeredUser fixture (fixture registers via UI with createUser() values, logs out and deletes on teardown; spec reads title, firstName, lastName, company, address, address2, city, state, zipcode, country, mobileNumber from the returned UserData). Rationale: the registration form is already exercised by S16/S17/S02, the fixture guarantees known data and cleanup, and no extra account/in-test cleanup logic is needed. Do not delete the account in the spec. This scenario stops before payment, so no order is created. Fixtures: registeredUser, loginPage, header, productsPage, cartPage, checkoutPage. Log in via /login with the fixture credentials.
    - expect: Header shows 'Logged in as <registeredUser.name>'
  2. Navigate to /products, add the first product, click 'View Cart', then click 'Proceed To Checkout'.
    - expect: URL matches /\/checkout/
    - expect: Heading 'Address Details' is visible
  3. Check the delivery address block (checkoutPage.deliveryAddress = ul#address_delivery). Assert each field separately by substring or by exact li text (checkoutPage.addressLines(block)): header 'Your delivery address'; line 1 contains `${title}. ${firstName} ${lastName}` (observed 'Mr. Pw Tester'; the factory title is 'Mr' and the site appends '.'); company line equals company ('QA Automation'); address line equals address ('1 Test Street'); address2 line equals address2 ('Suite 100'); city/state/zip li (li.address_city) contains city, state and zipcode (observed 'Toronto Ontario\n M5V 2T6'; normalise whitespace or assert each substring separately; do not assert the exact string); li.address_country_name equals country ('Canada'); li.address_phone equals mobileNumber ('4165550100').
    - expect: Every field above is present with the registration value in the delivery block
    - expect: The li order is: title, name, company, address1, address2, city/state/zip, country, phone
  4. Repeat the same per-field checks on the billing block (checkoutPage.billingAddress = ul#address_invoice; header 'Your billing address').
    - expect: Billing block contains the same values for every field, asserted separately from the delivery block
    - expect: No payment is made and the test ends on /checkout

#### 1.7. S20 Download invoice after purchase

**File:** `tests/regression/download-invoice-after-purchase.spec.ts`

**Steps:**
  1. Requirement R13 (P1). Seed: tests/seed.spec.ts. Precondition: registeredUser fixture provides a registered, logged-out user; teardown deletes it (spec must NOT delete). Fixtures: registeredUser, loginPage, header, productsPage, cartPage, checkoutPage, paymentPage, orderPlacedPage. test.slow(). Log in, add the first product (record name and price), View Cart, Proceed To Checkout, record checkoutPage.totalAmount (parsePrice, e.g. 500 for Rs. 500), Place Order, pay with the fake card.
    - expect: URL matches /\/payment_done\/\d+/
    - expect: [data-qa=order-placed] matches /order placed!/i
    - expect: orderPlacedPage.downloadInvoiceLink is visible and its href matches /\/download_invoice\/\d+/ (observed '/download_invoice/<total>')
  2. Click 'Download Invoice' and capture the download: `const [download] = await Promise.all([page.waitForEvent('download'), orderPlacedPage.downloadInvoiceLink.click()])` (wrap in an orderPlacedPage.downloadInvoice(): Promise<Download> method; Download type imported from '@playwright/test' with `import type`, which is allowed in page objects; specs still import runtime values only from fixtures). Save with download.saveAs(testInfo.outputPath('invoice.txt')) (use the `{}, testInfo` second test argument).
    - expect: A download event fires
    - expect: download.suggestedFilename() === 'invoice.txt' (confirmed)
    - expect: download.url() matches /\/download_invoice\/\d+/
    - expect: The page stays on /payment_done/<total>
  3. Read the saved file (fs.readFileSync via `import * as fs from 'fs'` in the spec; node built-ins are allowed) and verify its content.
    - expect: File is non-empty
    - expect: Content matches exactly `Hi ${registeredUser.firstName} ${registeredUser.lastName}, Your total purchase amount is ${total}. Thank you` (observed 'Hi Pw Tester, Your total purchase amount is 2000. Thank you', 59 bytes for total 2000; ok to use a regexp /^Hi Pw Tester, Your total purchase amount is (\d+)\. Thank you$/ built with the fixture values and trim() to tolerate a trailing newline)
    - expect: The total number in the invoice equals the numeric Total Amount recorded on /checkout (plain integer, no 'Rs.' prefix, no thousands separator)
    - expect: Do NOT assert product names or addresses; the invoice does not contain them
