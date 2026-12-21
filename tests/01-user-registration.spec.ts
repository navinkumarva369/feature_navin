import { test, expect, Page } from '@playwright/test';

const AD_DOMAIN_PATTERN =
  /googlesyndication\.com|doubleclick\.net|adservice\.google\.com|googleadservices\.com|fundingchoicesmessages\.google\.com/i;

async function blockAds(page: Page): Promise<void> {
  await page.route(AD_DOMAIN_PATTERN, (route) => route.abort());
}

test.describe('1. User Registration: Register -> Verify account -> Login', () => {
  test.beforeEach(async ({ page }) => {
    await blockAds(page);
  });

  test('Scenario 1: Register a new user, verify account creation, and login with the new credentials', async ({
    page,
  }) => {
    const uniqueId = Date.now();
    const userName = `QA RegUser ${uniqueId}`;
    const userEmail = `qa.reg.${uniqueId}@example.com`;
    const userPassword = 'TestPassword@123';

    // Page-level locators (kept directly in this script)
    const headerSignupLoginLink = page.locator('header .shop-menu ul.nav li a[href="/login"]');
    const headerLogoutLink = page.locator('header .shop-menu ul.nav li a[href="/logout"]');
    const headerLoggedInText = page.locator('header .shop-menu ul.nav li a:has(b)');

    // Signup form locators (/login)
    const signupHeading = page.locator('.signup-form h2');
    const signupNameInput = page.locator('[data-qa="signup-name"]');
    const signupEmailInput = page.locator('[data-qa="signup-email"]');
    const signupButton = page.locator('[data-qa="signup-button"]');

    // Account information form locators (/signup)
    const accountInfoHeading = page.locator('h2.title', { hasText: 'Enter Account Information' });
    const titleMrRadio = page.locator('#id_gender1');
    const passwordInput = page.locator('[data-qa="password"]');
    const dobDaySelect = page.locator('[data-qa="days"]');
    const dobMonthSelect = page.locator('[data-qa="months"]');
    const dobYearSelect = page.locator('[data-qa="years"]');
    const newsletterCheckbox = page.locator('#newsletter');
    const offersCheckbox = page.locator('#optin');
    const firstNameInput = page.locator('[data-qa="first_name"]');
    const lastNameInput = page.locator('[data-qa="last_name"]');
    const companyInput = page.locator('[data-qa="company"]');
    const address1Input = page.locator('[data-qa="address"]');
    const address2Input = page.locator('[data-qa="address2"]');
    const countrySelect = page.locator('[data-qa="country"]');
    const stateInput = page.locator('[data-qa="state"]');
    const cityInput = page.locator('[data-qa="city"]');
    const zipcodeInput = page.locator('[data-qa="zipcode"]');
    const mobileNumberInput = page.locator('[data-qa="mobile_number"]');
    const createAccountButton = page.locator('[data-qa="create-account"]');

    // Account created confirmation locators (/account_created)
    const accountCreatedHeading = page.locator('[data-qa="account-created"]');
    const continueButton = page.locator('[data-qa="continue-button"]');

    // Login form locators (/login)
    const loginHeading = page.locator('.login-form h2');
    const loginEmailInput = page.locator('[data-qa="login-email"]');
    const loginPasswordInput = page.locator('[data-qa="login-password"]');
    const loginButton = page.locator('[data-qa="login-button"]');

    // Step 1: Open Home page and navigate to Signup / Login
    await page.goto('/');
    await expect(headerSignupLoginLink).toBeVisible();
    await headerSignupLoginLink.click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(signupHeading).toHaveText('New User Signup!');

    // Step 2: Start new user registration
    await signupNameInput.fill(userName);
    await signupEmailInput.fill(userEmail);
    await signupButton.click();

    await expect(page).toHaveURL(/\/signup$/);
    await expect(accountInfoHeading).toBeVisible();

    // Step 3: Fill Account & Address Information and create account
    await titleMrRadio.check();
    await passwordInput.fill(userPassword);
    await dobDaySelect.selectOption('15');
    await dobMonthSelect.selectOption('6');
    await dobYearSelect.selectOption('1995');
    await newsletterCheckbox.check();
    await offersCheckbox.check();

    await firstNameInput.fill('QA');
    await lastNameInput.fill('Tester');
    await companyInput.fill('Automation Practice Corp');
    await address1Input.fill('123 Playwright Street');
    await address2Input.fill('Suite 400');
    await countrySelect.selectOption('India');
    await stateInput.fill('Maharashtra');
    await cityInput.fill('Pune');
    await zipcodeInput.fill('411001');
    await mobileNumberInput.fill('9876543210');

    await createAccountButton.click();

    // Step 4: Verify Account Created confirmation and active session
    await expect(page).toHaveURL(/\/account_created$/);
    await expect(accountCreatedHeading).toHaveText(/Account Created!/i);
    await continueButton.click();

    await expect(headerLoggedInText).toContainText(`Logged in as ${userName}`);
    await expect(headerLogoutLink).toBeVisible();

    // Step 5: Logout and verify Login with the newly registered account
    await headerLogoutLink.click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(loginHeading).toHaveText('Login to your account');

    await loginEmailInput.fill(userEmail);
    await loginPasswordInput.fill(userPassword);
    await loginButton.click();

    await expect(headerLoggedInText).toContainText(`Logged in as ${userName}`);
    await expect(headerLogoutLink).toBeVisible();
  });
});
