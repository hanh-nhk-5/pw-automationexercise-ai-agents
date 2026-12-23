# Framework Guidelines

Source: framework-architect discovery (2026-12-18) + user-approved decisions. Planner, Generator, Healer and reviewers must follow this.

## Stack and constraints
- `@playwright/test` only; no new dependencies. `package.json` stays `"type": "commonjs"`; no `tsconfig.json` (Playwright transpiles TS). Use **relative imports** (no path aliases), no `import.meta`, no top-level `await`.
- `baseURL` = `https://automationexercise.com` — navigate with relative paths (`page.goto('/login')`).
- Chromium is the only active project; Firefox/WebKit kept commented out in config.
- 2-space indentation, single quotes, semicolons.

## Layout
```
fixtures/index.ts        single export of `test` and `expect` (extends base test)
fixtures/ad-blocker.ts   ad/tracker host block list + route handler (auto fixture)
pages/*.page.ts          one class per page/area (PascalCase classes, kebab-case files)
pages/components/*.ts    shared fragments (header nav)
test-data/user.factory.ts  unique user data via Node `crypto`
test-data/files/         static upload fixtures
tests/seed.spec.ts       seed used by Planner/Generator (blank state, custom fixtures)
tests/smoke/*.spec.ts    smoke suite, one scenario per file
specs/*.md               requirements, plans, guidelines
```

## Fixtures (from `fixtures/index.ts`)
| Fixture | Purpose |
|---|---|
| `blockAds` (auto) | Aborts requests to ad/tracker/consent hosts so overlays and vignettes don't intercept clicks. Never blocks automationexercise.com requests. |
| `homePage`, `loginPage`, `signupPage`, `accountStatusPage`, `productsPage`, `productDetailPage`, `cartPage`, `contactPage`, `checkoutPage`, `paymentPage`, `orderPlacedPage` | Page objects bound to `page`. |
| `header` | Shared top navigation component. |
| `newUser` | Fresh unique `UserData` (no side effects). |
| `registeredUser` | Registers a unique user through the UI, **logs out**, yields the data; teardown logs in if needed and deletes the account (runs even on failure; logs if cleanup fails). |

Other exports: `deleteThrowawayAccount(pages, user)` (best-effort cleanup for specs that register in-test; retries 3x with bounded waits to ride out the site's intermittent "queue full" page; on failure logs and adds a `cleanup-failed` annotation; use with `created`/`deleted` flags), `type Locator`, `parsePrice(text)`. Test data: `createUser()`, `createInvalidCredentials()` (`test-data/user.factory.ts`), `createPaymentCard()` (`test-data/payment.factory.ts`, fake card for the practice payment form).

Tags: `@smoke` (fast health check, `tests/smoke/`), `@regression` (deeper flows, `tests/regression/`).

## Spec rules (Generator / Healer)
- Import `{ test, expect }` **only** from the fixtures index (`'../../fixtures'` from `tests/smoke/`). Never from `@playwright/test`.
- Keep the `// spec:` and `// seed:` header comments. One test per file in a `test.describe` named after the plan's top-level section; test title = plan scenario name. Tag smoke tests `{ tag: '@smoke' }`.
- Wrap each plan step in `test.step('<plan step text>', ...)`.
- Use page-object methods and locators; add missing locators/methods to the relevant page object rather than inlining selectors in specs.
- Locator priority: `getByRole` (with name) → `getByLabel` / `getByPlaceholder` / `getByText` → `[data-qa="..."]` (the site exposes `data-qa` widely) → stable `id`. Avoid XPath, long CSS chains, positional `nth()` unless the scenario is explicitly "first product".
- **No** `waitForTimeout` / sleeps. Use web-first assertions (`toBeVisible`, `toHaveText`, `toHaveURL`, `toHaveCount`) and auto-waiting.
- URLs may gain a `#google_vignette` hash — assert URLs with regex.
- Assert meaningful outcomes (messages, headings, data). Never weaken assertions to pass.
- Data comes from fixtures/factory only: no hard-coded credentials or shared accounts.

## Commands
- `npm test` — full run (`playwright test`)
- `npm run test:smoke` — smoke suite only (`--grep @smoke`)
- `npm run test:regression` — regression suite only (`--grep @regression`)
- `npm run test:headed`
- `npm run report` — open HTML report
- Narrow: `npx playwright test tests/smoke/<file>.spec.ts`, `npx playwright test --grep @smoke`
- Compile/import sanity: `npx playwright test --list`

## Known debt (needs user approval to change)
- `tests/example.spec.ts` (stock sample targeting playwright.dev) still exists.
- CI workflow installs all browsers (`npx playwright install --with-deps`); could be narrowed to chromium.
- No real type-check (`tsconfig`/`typescript` not present).
