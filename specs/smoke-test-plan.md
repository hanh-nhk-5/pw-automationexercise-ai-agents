# Smoke Suite Test Plan

## Application Overview

Smoke test plan for https://automationexercise.com (baseURL configured; navigate with relative paths). Covers requirements R1-R7 via scenarios S01-S12 from specs/requirements-smoke.md, following specs/framework-guidelines.md. All texts, URLs and behaviours below were confirmed against the live site on 2026-12-18 with the seed's ad-blocking auto fixture active. Conventions: import { test, expect } only from '../../fixtures'; one test per file inside test.describe('Smoke Suite'); tag @smoke; wrap each step in test.step; use page objects (pages/*.ts); no sleeps; assert URLs with regex (a #google_vignette hash may appear). Every scenario starts from a blank, logged-out browser context (new context per test, empty cart). Confirmed site facts: (1) Headings such as ACCOUNT CREATED! / ACCOUNT DELETED! / SEARCHED PRODUCTS are CSS text-transform uppercase; DOM text is 'Account Created!', 'Account Deleted!'. Playwright toHaveText/getByRole name matching uses DOM text, so mixed case works; prefer case-insensitive regex if innerText is used. (2) Header nav (#header .shop-menu) has 8 links logged out: Home, Products, Cart, Signup / Login, Test Cases, API Testing, Video Tutorials (external YouTube), Contact us. Logged in it becomes Home, Products, Cart, Logout, Delete Account, Test Cases, API Testing, Video Tutorials, Contact us plus a 'Logged in as <name>' item. (3) Logout lands on /login. (4) Emails at @example.test are accepted at signup. (5) Search (/products?search=<term>) is case-insensitive and matches product name OR category (and not only name), so 'top' returns 14 items and 'dress' returns 9 items, including items whose name lacks the term; an unmatched term (e.g. zzzzqq) shows the 'Searched Products' heading with zero cards. (6) Add to cart shows modal #cartModal with 'Added!' / 'Your product has been added to cart.' and buttons 'View Cart' (link to /view_cart) and 'Continue Shopping'. (7) Cart rows: .cart_description link (name), .cart_price 'Rs. 500', .cart_quantity '1', .cart_total 'Rs. 500'. Removing the last row shows #empty_cart: 'Cart is empty! Click here to buy products.' (link 'here' to /products); #cart_info_table stays in DOM but becomes hidden. (8) Contact form works for guests; submit shows native confirm dialog 'Press OK to proceed!'; after accepting, the page stays at /contact_us and shows 'Success! Your details have been submitted successfully.' in '.status.alert-success'. Upload fixture lives at test-data/files/upload.txt (not test-data/upload.txt). Product catalog (stable at time of exploration): 34 products on /products, first products 'Blue Top' Rs. 500 (/product_details/1, Category: Women > Tops, Availability: In Stock, Condition: New, Brand: Polo) and 'Men Tshirt' Rs. 400 (/product_details/2).

## Test Scenarios

### 1. Smoke Suite

**Seed:** `tests/seed.spec.ts`

#### 1.1. S01 Home page loads with main navigation

**File:** `tests/smoke/home-page-loads-with-main-navigation.spec.ts`

**Steps:**
  1. Requirement R1 (P0). Seed: tests/seed.spec.ts. Precondition: blank, logged-out state. Fixtures: homePage, header. Navigate to '/' via homePage.goto().
    - expect: Page title is 'Automation Exercise' (assert with toHaveTitle regex /Automation Exercise/)
    - expect: URL matches /^https:\/\/automationexercise\.com\/?(#.*)?$/
    - expect: Logo image (alt 'Website for automation practice') is visible
    - expect: Heading 'Features Items' is visible
  2. Verify each main navigation link in the header (header.nav) is visible: Home, Products, Cart, Signup / Login, Test Cases, API Testing, Contact us (partial role name match, link labels contain an icon prefix).
    - expect: All seven links are visible
    - expect: Products link href ends with /products, Cart with /view_cart, Signup / Login with /login, Test Cases with /test_cases, API Testing with /api_list, Contact us with /contact_us
  3. Verify logged-out state of the header.
    - expect: 'Signup / Login' link is visible
    - expect: 'Logout', 'Delete Account' links and 'Logged in as' text are not present (toHaveCount(0))

#### 1.2. S02 Register new user, verify logged in, delete account

**File:** `tests/smoke/register-new-user-verify-logged-in-delete-account.spec.ts`

**Steps:**
  1. Requirement R2 (P0). Seed: tests/seed.spec.ts. Precondition: blank, logged-out state. Fixtures: newUser (data only, nothing created), loginPage, signupPage, accountStatusPage, header. The test itself registers and deletes the account (do NOT use registeredUser). Navigate to /login with loginPage.goto().
    - expect: Headings 'Login to your account' and 'New User Signup!' are visible
    - expect: Page title matches /Signup \/ Login/
  2. Enter newUser.name and newUser.email in the 'New User Signup!' form and click 'Signup' (loginPage.startSignup). Note: the @example.test domain is accepted.
    - expect: URL matches /\/signup/
    - expect: Heading 'Enter Account Information' is visible
    - expect: Name and email fields on the page are prefilled with the entered values
  3. Fill the account information form via signupPage.fillAccountInformation(newUser) (title radio 'Mr.', password, birth day/month/year, first/last name, company, address, address2, country, state, city, zipcode, mobile number) and click 'Create Account'.
    - expect: URL matches /\/account_created/
    - expect: [data-qa=account-created] has text matching /account created!/i (DOM text 'Account Created!', displayed uppercase)
    - expect: 'Continue' button is visible
  4. Click 'Continue'.
    - expect: URL matches /^https:\/\/automationexercise\.com\/?(#.*)?$/ (lands on home page)
    - expect: Header shows 'Logged in as <newUser.name>' (header.loggedInAsUser)
    - expect: 'Logout' and 'Delete Account' links are visible; 'Signup / Login' is not present
  5. Click 'Delete Account' in the header (header.deleteAccount).
    - expect: URL matches /\/delete_account/
    - expect: [data-qa=account-deleted] has text matching /account deleted!/i (DOM text 'Account Deleted!')
    - expect: Body text 'Your account has been permanently deleted!' is visible
  6. Click 'Continue'.
    - expect: URL matches home page regex
    - expect: 'Signup / Login' link is visible again; 'Logged in as' is not present
  7. Cleanup note for generator: if the test fails after the account was created and before deletion, the account is orphaned (pw_ prefix identifies it). Optionally wrap the post-creation steps in try/finally that deletes the account via login + Delete Account.
    - expect: No account is left behind on a passing run

#### 1.3. S03 Valid login shows Logged in as name

**File:** `tests/smoke/valid-login-shows-logged-in-as-name.spec.ts`

**Steps:**
  1. Requirement R3 (P0). Seed: tests/seed.spec.ts. Precondition: the registeredUser fixture provides a registered, logged-out user (UserData with name, email, password); fixture teardown logs in if needed and deletes it. Fixtures: registeredUser, loginPage, header. Navigate to /login.
    - expect: Heading 'Login to your account' is visible
    - expect: Header shows 'Signup / Login' and no 'Logged in as'
  2. Enter registeredUser.email and registeredUser.password in the login form and click 'Login' (loginPage.login).
    - expect: URL matches home page regex /^https:\/\/automationexercise\.com\/?(#.*)?$/ (login redirects to '/')
    - expect: Header shows 'Logged in as <registeredUser.name>' (header.loggedInAsUser)
    - expect: 'Logout' and 'Delete Account' links are visible
    - expect: 'Signup / Login' link is not present
    - expect: 'Your email or password is incorrect!' is not visible

#### 1.4. S04 Logout returns to login page

**File:** `tests/smoke/logout-returns-to-login-page.spec.ts`

**Steps:**
  1. Requirement R3 (P1). Seed: tests/seed.spec.ts. Precondition: the registeredUser fixture provides a registered, logged-out user; teardown deletes it (it logs back in if the test ends logged out). Fixtures: registeredUser, loginPage, header. Navigate to /login and log in with registeredUser credentials.
    - expect: Header shows 'Logged in as <registeredUser.name>'
    - expect: 'Logout' link is visible
  2. Click 'Logout' in the header (header.logout).
    - expect: URL matches /\/login/ (confirmed: https://automationexercise.com/login)
    - expect: Heading 'Login to your account' is visible
    - expect: Header 'Logged in as' text has count 0
    - expect: 'Signup / Login' link is visible; 'Logout' and 'Delete Account' are not present

#### 1.5. S05 Invalid login shows error

**File:** `tests/smoke/invalid-login-shows-error.spec.ts`

**Steps:**
  1. Requirement R3 (P0). Seed: tests/seed.spec.ts. Precondition: blank, logged-out state; no account is created. Fixtures: loginPage, header. Credentials from createInvalidCredentials() in test-data/user.factory.ts (random non-existent email and password); the generator may call it directly in the spec or expose it via a fixture. Navigate to /login.
    - expect: Heading 'Login to your account' is visible
  2. Enter the non-existent email and wrong password in the login form and click 'Login'.
    - expect: Text 'Your email or password is incorrect!' is visible (loginPage.loginError; shown in red below the login form)
    - expect: URL still matches /\/login/
    - expect: Heading 'Login to your account' is still visible
    - expect: Header 'Logged in as' text has count 0

#### 1.6. S06 Register with existing email shows error

**File:** `tests/smoke/register-with-existing-email-shows-error.spec.ts`

**Steps:**
  1. Requirement R4 (P1). Seed: tests/seed.spec.ts. Precondition: the registeredUser fixture provides a registered, logged-out user; teardown deletes it. Fixtures: registeredUser, loginPage, signupPage. Navigate to /login.
    - expect: Heading 'New User Signup!' is visible
  2. In the 'New User Signup!' form enter any name (e.g. 'Duplicate Tester') and registeredUser.email, then click 'Signup' (loginPage.startSignup).
    - expect: Text 'Email Address already exist!' is visible (loginPage.signupError; note site grammar 'exist')
    - expect: URL matches /\/signup/ (confirmed: the failed POST stays on /signup and re-renders the login/signup page, not /login)
    - expect: Heading 'New User Signup!' is still visible
    - expect: Heading 'Enter Account Information' has count 0 (signupPage.accountInfoHeading not shown)

#### 1.7. S07 All Products page lists products

**File:** `tests/smoke/all-products-page-lists-products.spec.ts`

**Steps:**
  1. Requirement R5 (P0). Seed: tests/seed.spec.ts. Precondition: blank, logged-out state. Fixtures: productsPage. Navigate to /products with productsPage.goto().
    - expect: URL matches /\/products/
    - expect: Page title matches /All Products/
    - expect: Heading 'All Products' is visible
  2. Inspect the product cards (productsPage.productCards).
    - expect: At least one card is visible (do not assert an exact count; 34 observed)
    - expect: The first card has a non-empty name (observed 'Blue Top') and a price matching /^Rs\. \d+/ (observed 'Rs. 500')
    - expect: Search input and search button are visible

#### 1.8. S08 Product detail shows all attributes

**File:** `tests/smoke/product-detail-shows-all-attributes.spec.ts`

**Steps:**
  1. Requirement R5 (P1). Seed: tests/seed.spec.ts. Precondition: blank, logged-out state. Fixtures: productsPage, productDetailPage. Navigate to /products and record the name and price of the first product card (this is the explicit 'first product' use of nth(0)).
    - expect: First card name and price are non-empty
  2. Click 'View Product' on the first card (productsPage.viewProduct).
    - expect: URL matches /\/product_details\/\d+/ (observed /product_details/1)
    - expect: Page title matches /Product Details/
  3. Read the product information block (productDetailPage.info).
    - expect: Product name (h2) equals the name recorded from the list card
    - expect: Price text (span > span) equals the list card price
    - expect: Text matching /Category:\s*\S+/ is visible (observed 'Category: Women > Tops')
    - expect: Text matching /Availability:\s*\S+/ is visible (observed 'Availability: In Stock')
    - expect: Text matching /Condition:\s*\S+/ is visible (observed 'Condition: New')
    - expect: Text matching /Brand:\s*\S+/ is visible (observed 'Brand: Polo')

#### 1.9. S09 Search returns matching results

**File:** `tests/smoke/search-returns-matching-results.spec.ts`

**Steps:**
  1. Requirement R5 (P1). Seed: tests/seed.spec.ts. Precondition: blank, logged-out state. Fixtures: productsPage. Navigate to /products and count the product cards (all-products count, 34 observed).
    - expect: All Products heading is visible and count >= 1
  2. Enter the term 'dress' in the search input (#search_product) and click the search button (#submit_search) via productsPage.search('dress'). Use 'dress' (or 'top'); matching is case-insensitive.
    - expect: URL matches /\/products\?search=dress/
    - expect: Heading 'Searched Products' is visible (displayed uppercase; DOM 'Searched Products')
    - expect: At least one product card is shown (observed 9 for 'dress', 14 for 'top')
    - expect: The result count is lower than the all-products count
    - expect: At least one result name contains the term case-insensitively (e.g. 'Sleeveless Dress', 'Stylish Dress'); a known product such as 'Stylish Dress' is visible
    - expect: DO NOT assert that every result name contains the term: the site also matches on category, e.g. 'Sleeves Top and Short - Blue & Pink' appears for 'dress' and 'Little Girls Mr. Panda Shirt' appears for 'top'

#### 1.10. S10 Add products to cart with correct price, quantity and total

**File:** `tests/smoke/add-products-to-cart-price-quantity-total.spec.ts`

**Steps:**
  1. Requirement R6 (P0). Seed: tests/seed.spec.ts. Precondition: blank, logged-out (guest) state with an empty cart. Fixtures: productsPage, cartPage. Navigate to /products. Record name and price of the first two cards (explicit nth(0) and nth(1); observed 'Blue Top' Rs. 500 and 'Men Tshirt' Rs. 400).
    - expect: Both names and prices recorded and non-empty
  2. Click the static 'Add to cart' of the first card (productsPage.addToCart, which targets .productinfo, not the hover overlay).
    - expect: Modal #cartModal is visible with text 'Added!' and 'Your product has been added to cart.'
    - expect: Buttons 'Continue Shopping' and link 'View Cart' are visible
  3. Click 'Continue Shopping', then click 'Add to cart' on the second card.
    - expect: Modal closes after Continue Shopping (not visible) before the second add
    - expect: Modal is visible again after the second add
  4. Click 'View Cart' in the modal.
    - expect: URL matches /\/view_cart/
    - expect: Cart table #cart_info_table is visible with exactly 2 rows (toHaveCount(2))
  5. Check each cart row using cartPage.row(name), rowPrice, rowQuantity, rowTotal and parsePrice().
    - expect: Each row's product name link matches the list card name
    - expect: Each row price equals the list card price (e.g. 'Rs. 500', 'Rs. 400')
    - expect: Each row quantity is '1'
    - expect: Each row total equals price x quantity (parsePrice(price) * 1 === parsePrice(total))

#### 1.11. S11 Remove product from cart

**File:** `tests/smoke/remove-product-from-cart.spec.ts`

**Steps:**
  1. Requirement R6 (P1). Seed: tests/seed.spec.ts. Precondition: blank, logged-out (guest) state with an empty cart. Fixtures: productsPage, cartPage. Navigate to /products, record the first card name, click its 'Add to cart', then click 'View Cart' in the modal.
    - expect: URL matches /\/view_cart/
    - expect: Cart has exactly 1 row for the recorded product (cartPage.row(name) has count 1)
  2. Click the remove (x, .cart_quantity_delete) button on that row (cartPage.removeRow).
    - expect: The row for the product is gone (toHaveCount(0)) using auto-waiting assertions; the removal is an AJAX fade-out, so do not add a sleep
    - expect: Empty-cart message is visible: #empty_cart (cartPage.emptyCartMessage) contains text 'Cart is empty!' (full text 'Cart is empty! Click here to buy products.')
    - expect: The 'here' link inside the message points to /products
    - expect: The cart table #cart_info_table is no longer visible (it stays in the DOM but hidden)

#### 1.12. S12 Contact us form submits with file upload

**File:** `tests/smoke/contact-us-form-submits-with-file-upload.spec.ts`

**Steps:**
  1. Requirement R7 (P2). Seed: tests/seed.spec.ts. Precondition: blank, logged-out state (the form works for guests). Fixtures: contactPage. Navigate to /contact_us with contactPage.goto().
    - expect: URL matches /\/contact_us/
    - expect: Heading 'Get In Touch' is visible
    - expect: Name, email, subject, message fields, file input (input[name=upload_file]) and 'Submit' button are visible/present; name and email are empty for a guest
  2. Fill name, email (unique, e.g. pw_contact_<uuid>@example.test), subject and message, and attach test-data/files/upload.txt (resolve with path.resolve/path.join from the spec; contactPage.fill with filePath). The requirements doc says test-data/upload.txt, the real location is test-data/files/upload.txt.
    - expect: Field values equal the typed values
    - expect: The file input holds upload.txt (verify via evaluate on input.files[0].name or skip this assertion if not trivial)
  3. Register the dialog handler BEFORE clicking Submit, then click 'Submit' (contactPage.submitAndConfirm: page.once('dialog', d => d.accept())). The site shows a native confirm dialog.
    - expect: A dialog of type 'confirm' with message 'Press OK to proceed!' appears and is accepted (assert type and message inside the handler or capture and assert after)
    - expect: The page stays at /contact_us (no navigation)
    - expect: Success message is visible in '.status.alert-success' (contactPage.successMessage) with text 'Success! Your details have been submitted successfully.'
    - expect: A 'Home' button inside #form-section is visible (contactPage.homeButton) and links to '/'
