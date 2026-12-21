import { test, expect, Page } from '@playwright/test';

const AD_DOMAIN_PATTERN =
  /googlesyndication\.com|doubleclick\.net|adservice\.google\.com|googleadservices\.com|fundingchoicesmessages\.google\.com/i;

async function blockAds(page: Page): Promise<void> {
  await page.route(AD_DOMAIN_PATTERN, (route) => route.abort());
}

test.describe('6. Account Management: Login -> Delete account -> Verify confirmation', () => {
  test.beforeEach(async ({ page }) => {
    await blockAds(page);
  });

  test('Scenario 1: Login with a disposable test account, delete the account, and verify deletion confirmation', async ({
    page,
  }) => {
    // Uses a fresh disposable user on every run so your main account (navin.kumar1@zensar.com) is never deleted
    const uniqueId = Date.now();
    const userName = `QA DelUser ${uniqueId}`;
    const userEmail = `qa.del.${uniqueId}@example.com`;
    const userPassword = 'DeleteMe@123';

    // Header locators
    const headerSignupLoginLink = page.locator('header .shop-menu ul.nav li a[href="/login"]');
    const headerLogoutLink = page.locator('header .shop-menu ul.nav li a[href="/logout"]');
    const headerDeleteAccountLink = page.locator(
      'header .shop-menu ul.nav li a[href="/delete_account"]',
    );
    const headerLoggedInText = page.locator('header .shop-menu ul.nav li a:has(b)');

    // Signup / Registration locators (for disposable account setup)
    const signupNameInput = page.locator('[data-qa="signup-name"]');
    const signupEmailInput = page.locator('[data-qa="signup-email"]');
    const signupButton = page.locator('[data-qa="signup-button"]');
    const titleMrRadio = page.locator('#id_gender1');
    const passwordInput = page.locator('[data-qa="password"]');
    const firstNameInput = page.locator('[data-qa="first_name"]');
    const lastNameInput = page.locator('[data-qa="last_name"]');
    const address1Input = page.locator('[data-qa="address"]');
    const countrySelect = page.locator('[data-qa="country"]');
    const stateInput = page.locator('[data-qa="state"]');
    const cityInput = page.locator('[data-qa="city"]');
    const zipcodeInput = page.locator('[data-qa="zipcode"]');
    const mobileNumberInput = page.locator('[data-qa="mobile_number"]');
    const createAccountButton = page.locator('[data-qa="create-account"]');
    const accountCreatedHeading = page.locator('[data-qa="account-created"]');

    // Login locators
    const loginEmailInput = page.locator('[data-qa="login-email"]');
    const loginPasswordInput = page.locator('[data-qa="login-password"]');
    const loginButton = page.locator('[data-qa="login-button"]');
    const loginErrorText = page.locator('.login-form p', {
      hasText: 'Your email or password is incorrect!',
    });

    // Account deleted confirmation locators (/delete_account)
    const accountDeletedHeading = page.locator('[data-qa="account-deleted"]');
    const accountDeletedMessage = page.locator('p', {
      hasText: 'Your account has been permanently deleted!',
    });
    const continueButton = page.locator('[data-qa="continue-button"]');

    // Pre-step: Create a disposable user and logout so the main test begins at Login
    await page.goto('/login');
    await signupNameInput.fill(userName);
    await signupEmailInput.fill(userEmail);
    await signupButton.click();

    await expect(page).toHaveURL(/\/signup$/);
    await titleMrRadio.check();
    await passwordInput.fill(userPassword);
    await firstNameInput.fill('Temp');
    await lastNameInput.fill('User');
    await address1Input.fill('456 Cleanup Ave');
    await countrySelect.selectOption('India');
    await stateInput.fill('Karnataka');
    await cityInput.fill('Bengaluru');
    await zipcodeInput.fill('560001');
    await mobileNumberInput.fill('9988776655');
    await createAccountButton.click();

    await expect(accountCreatedHeading).toHaveText(/Account Created!/i);
    await continueButton.click();
    await expect(headerLoggedInText).toContainText(`Logged in as ${userName}`);

    await headerLogoutLink.click();
    await expect(page).toHaveURL(/\/login$/);

    // Step 1: Login with the test account
    await loginEmailInput.fill(userEmail);
    await loginPasswordInput.fill(userPassword);
    await loginButton.click();
    await expect(headerLoggedInText).toContainText(`Logged in as ${userName}`);

    // Step 2: Delete account
    await expect(headerDeleteAccountLink).toBeVisible();
    await headerDeleteAccountLink.click();

    // Step 3: Verify account deletion confirmation
    await expect(page).toHaveURL(/\/delete_account$/);
    await expect(accountDeletedHeading).toHaveText(/Account Deleted!/i);
    await expect(accountDeletedMessage).toBeVisible();
    await continueButton.click();

    // Step 4: Verify user is logged out and deleted credentials can no longer log in
    await expect(headerSignupLoginLink).toBeVisible();
    await headerSignupLoginLink.click();

    await loginEmailInput.fill(userEmail);
    await loginPasswordInput.fill(userPassword);
    await loginButton.click();
    await expect(loginErrorText).toBeVisible();
  });
});
