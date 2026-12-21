import { test, expect, Page } from '@playwright/test';

const AD_DOMAIN_PATTERN =
  /googlesyndication\.com|doubleclick\.net|adservice\.google\.com|googleadservices\.com|fundingchoicesmessages\.google\.com/i;

const USER_EMAIL = process.env.AE_EMAIL ?? 'navin.kumar1@zensar.com';
const USER_PASSWORD = process.env.AE_PASSWORD ?? 'digital123';

async function blockAds(page: Page): Promise<void> {
  await page.route(AD_DOMAIN_PATTERN, (route) => route.abort());
}

test.describe('2. Authentication: Login -> Validate session -> Logout', () => {
  test.beforeEach(async ({ page }) => {
    await blockAds(page);
  });

  test('Scenario 1: Login with valid credentials, validate persistent session, and logout cleanly', async ({
    page,
  }) => {
    // Page-level locators (kept directly in this script)
    const headerSignupLoginLink = page.locator('header .shop-menu ul.nav li a[href="/login"]');
    const headerProductsLink = page.locator('header .shop-menu ul.nav li a[href="/products"]');
    const headerLogoutLink = page.locator('header .shop-menu ul.nav li a[href="/logout"]');
    const headerLoggedInText = page.locator('header .shop-menu ul.nav li a:has(b)');

    const loginHeading = page.locator('.login-form h2');
    const loginEmailInput = page.locator('[data-qa="login-email"]');
    const loginPasswordInput = page.locator('[data-qa="login-password"]');
    const loginButton = page.locator('[data-qa="login-button"]');
    const allProductsHeading = page.locator('.features_items h2.title');

    // Step 1: Open Login page and authenticate
    await page.goto('/login');
    await expect(loginHeading).toHaveText('Login to your account');

    await loginEmailInput.fill(USER_EMAIL);
    await loginPasswordInput.fill(USER_PASSWORD);
    await loginButton.click();

    // Step 2: Validate authenticated session on Home page
    await expect(page).toHaveURL(/automationexercise\.com\/?$/);
    await expect(headerLoggedInText).toBeVisible();
    await expect(headerLoggedInText).toContainText('Logged in as');
    await expect(headerLogoutLink).toBeVisible();
    await expect(headerSignupLoginLink).toBeHidden();

    // Step 3: Validate session persists across page navigation and browser reload
    await headerProductsLink.click();
    await expect(page).toHaveURL(/\/products$/);
    await expect(allProductsHeading).toHaveText(/All Products/i);
    await expect(headerLoggedInText).toContainText('Logged in as');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(headerLoggedInText).toContainText('Logged in as');
    await expect(headerLogoutLink).toBeVisible();

    // Step 4: Logout and validate session termination
    await headerLogoutLink.click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(loginHeading).toHaveText('Login to your account');
    await expect(headerSignupLoginLink).toBeVisible();
    await expect(headerLogoutLink).toBeHidden();
  });
});
