# AutomationExercise Playwright TypeScript Test Package

Standalone Playwright TypeScript test package covering the 6 end-to-end specifications for `https://automationexercise.com/`.
Each specification has its own self-contained `.spec.ts` file with all element locators kept directly inside that file (ready to refactor into Page Object Model later).

## Test Suites & Scenario Coverage

| # | Spec File | Scenarios | End-to-End Flow |
|---|---|---|---|
| 1 | `tests/01-user-registration.spec.ts` | 1 | Register -> Verify account -> Login |
| 2 | `tests/02-authentication.spec.ts` | 1 | Login -> Validate session -> Logout |
| 3 | `tests/03-product-search.spec.ts` | 2 | Search product -> View details -> Verify results |
| 4 | `tests/04-shopping-cart.spec.ts` | 2 | Select product -> Add to cart -> Update quantity |
| 5 | `tests/05-checkout.spec.ts` | 2 | Login -> Add products -> Checkout -> Place order |
| 6 | `tests/06-account-management.spec.ts` | 1 | Login -> Delete account -> Verify confirmation |

> **Account safety note:** Suites `01` and `06` generate fresh unique disposable test accounts on every run so your existing account (`navin.kumar1@zensar.com`) is never deleted.

## Setup

```powershell
cd "C:\Users\Navin Kumar\Downloads\automationexercise-playwright"
npm install
npx playwright install chromium
```

## Run Each Suite Individually

```powershell
npm run test:01
npm run test:02
npm run test:03
npm run test:04
npm run test:05
npm run test:06
```

To watch a suite run in a visible browser window, append `:headed`:

```powershell
npm run test:01:headed
npm run test:03:headed
```

## Run All 6 Suites & View Report

```powershell
npm test
npm run report
```
