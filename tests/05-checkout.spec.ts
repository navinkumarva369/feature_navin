import { test, expect, Page } from '@playwright/test';

const AD_DOMAIN_PATTERN =
  /googlesyndication\.com|doubleclick\.net|adservice\.google\.com|googleadservices\.com|fundingchoicesmessages\.google\.com/i;

const USER_EMAIL = process.env.AE_EMAIL ?? 'navin.kumar1@zensar.com';
const USER_PASSWORD = process.env.AE_PASSWORD ?? 'digital123';

async function blockAds(page: Page): Promise<void> {
  await page.route(AD_DOMAIN_PATTERN, (route) => route.abort());
}

async function clearCartIfNeeded(page: Page): Promise<void> {
  await page.goto('/view_cart');
  const deleteButtons = page.locator('#cart_info_table tbody a.cart_quantity_delete');
  while ((await deleteButtons.count()) > 0) {
    await deleteButtons.first().click();
    await page.waitForTimeout(400);
  }
}

test.describe('5. Checkout: Login -> Add products -> Checkout -> Place order', () => {
  // Run serially so both scenarios using the same account do not collide on server-side cart state
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await blockAds(page);
  });

  test('Scenario 1: Login, add a single product, review checkout details, and place order', async ({
    page,
  }) => {
    // Login locators
    const loginEmailInput = page.locator('[data-qa="login-email"]');
    const loginPasswordInput = page.locator('[data-qa="login-password"]');
    const loginButton = page.locator('[data-qa="login-button"]');
    const headerLoggedInText = page.locator('header .shop-menu ul.nav li a:has(b)');

    // Products & Cart modal locators
    const blueTopAddToCartBtn = page.locator(
      '.features_items .productinfo a.add-to-cart[data-product-id="1"]',
    );
    const cartModal = page.locator('#cartModal');
    const cartModalViewCartLink = cartModal.locator('.modal-body a[href="/view_cart"]');

    // Cart & Checkout locators
    const proceedToCheckoutBtn = page.locator('a.btn.btn-default.check_out');
    const deliveryAddressBox = page.locator('ul#address_delivery');
    const billingAddressBox = page.locator('ul#address_invoice');
    const checkoutRowProduct1 = page.locator('#cart_info tbody tr#product-1');
    const checkoutTotalAmount = page
      .locator('#cart_info tbody tr')
      .last()
      .locator('p.cart_total_price');
    const orderCommentTextarea = page.locator('textarea[name="message"]');
    const placeOrderLink = page.locator('a.btn.btn-default.check_out[href="/payment"]');

    // Payment & Confirmation locators
    const nameOnCardInput = page.locator('[data-qa="name-on-card"]');
    const cardNumberInput = page.locator('[data-qa="card-number"]');
    const cvcInput = page.locator('[data-qa="cvc"]');
    const expiryMonthInput = page.locator('[data-qa="expiry-month"]');
    const expiryYearInput = page.locator('[data-qa="expiry-year"]');
    const payButton = page.locator('[data-qa="pay-button"]');
    const orderPlacedHeading = page.locator('[data-qa="order-placed"]');
    const orderConfirmedText = page.locator('p', {
      hasText: 'Congratulations! Your order has been confirmed!',
    });
    const continueButton = page.locator('[data-qa="continue-button"]');

    // Step 1: Login
    await page.goto('/login');
    await loginEmailInput.fill(USER_EMAIL);
    await loginPasswordInput.fill(USER_PASSWORD);
    await loginButton.click();
    await expect(headerLoggedInText).toContainText('Logged in as');

    // Ensure clean starting cart
    await clearCartIfNeeded(page);

    // Step 2: Add single product (Blue Top - Rs. 500)
    await page.goto('/products');
    await blueTopAddToCartBtn.click();
    await expect(cartModal).toBeVisible();
    await cartModalViewCartLink.click();

    // Step 3: Proceed to Checkout and verify address + order review
    await expect(page).toHaveURL(/\/view_cart$/);
    await proceedToCheckoutBtn.click();

    await expect(page).toHaveURL(/\/checkout$/);
    await expect(deliveryAddressBox).toBeVisible();
    await expect(billingAddressBox).toBeVisible();
    await expect(checkoutRowProduct1).toBeVisible();
    await expect(checkoutTotalAmount).toHaveText('Rs. 500');

    await orderCommentTextarea.fill('Single product E2E test order');
    await placeOrderLink.click();

    // Step 4: Enter payment details and place order
    await expect(page).toHaveURL(/\/payment$/);
    await nameOnCardInput.fill('Navin Kumar');
    await cardNumberInput.fill('4111111111111111');
    await cvcInput.fill('311');
    await expiryMonthInput.fill('12');
    await expiryYearInput.fill('2028');
    await payButton.click();

    // Step 5: Verify Order Placed confirmation
    await expect(page).toHaveURL(/\/payment_done\/\d+$/);
    await expect(orderPlacedHeading).toHaveText(/Order Placed!/i);
    await expect(orderConfirmedText).toBeVisible();
    await continueButton.click();
    await expect(page).toHaveURL(/automationexercise\.com\/?$/);
  });

  test('Scenario 2: Login, add multiple products, verify combined checkout total, and place order', async ({
    page,
  }) => {
    // Login locators
    const loginEmailInput = page.locator('[data-qa="login-email"]');
    const loginPasswordInput = page.locator('[data-qa="login-password"]');
    const loginButton = page.locator('[data-qa="login-button"]');
    const headerLoggedInText = page.locator('header .shop-menu ul.nav li a:has(b)');

    // Products & Cart modal locators
    const blueTopAddToCartBtn = page.locator(
      '.features_items .productinfo a.add-to-cart[data-product-id="1"]',
    );
    const menTshirtAddToCartBtn = page.locator(
      '.features_items .productinfo a.add-to-cart[data-product-id="2"]',
    );
    const cartModal = page.locator('#cartModal');
    const continueShoppingBtn = cartModal.locator('button.close-modal');
    const cartModalViewCartLink = cartModal.locator('.modal-body a[href="/view_cart"]');

    // Cart & Checkout locators
    const cartRowProduct1 = page.locator('#cart_info_table tbody tr#product-1');
    const cartRowProduct2 = page.locator('#cart_info_table tbody tr#product-2');
    const proceedToCheckoutBtn = page.locator('a.btn.btn-default.check_out');
    const deliveryAddressBox = page.locator('ul#address_delivery');
    const billingAddressBox = page.locator('ul#address_invoice');
    const checkoutRowProduct1 = page.locator('#cart_info tbody tr#product-1');
    const checkoutRowProduct2 = page.locator('#cart_info tbody tr#product-2');
    const checkoutTotalAmount = page
      .locator('#cart_info tbody tr')
      .last()
      .locator('p.cart_total_price');
    const orderCommentTextarea = page.locator('textarea[name="message"]');
    const placeOrderLink = page.locator('a.btn.btn-default.check_out[href="/payment"]');

    // Payment & Confirmation locators
    const nameOnCardInput = page.locator('[data-qa="name-on-card"]');
    const cardNumberInput = page.locator('[data-qa="card-number"]');
    const cvcInput = page.locator('[data-qa="cvc"]');
    const expiryMonthInput = page.locator('[data-qa="expiry-month"]');
    const expiryYearInput = page.locator('[data-qa="expiry-year"]');
    const payButton = page.locator('[data-qa="pay-button"]');
    const orderPlacedHeading = page.locator('[data-qa="order-placed"]');
    const downloadInvoiceLink = page.locator('a[href*="/download_invoice"]');
    const continueButton = page.locator('[data-qa="continue-button"]');

    // Step 1: Login
    await page.goto('/login');
    await loginEmailInput.fill(USER_EMAIL);
    await loginPasswordInput.fill(USER_PASSWORD);
    await loginButton.click();
    await expect(headerLoggedInText).toContainText('Logged in as');

    // Ensure clean starting cart
    await clearCartIfNeeded(page);

    // Step 2: Add two different products (Blue Top Rs. 500 + Men Tshirt Rs. 400)
    await page.goto('/products');
    await blueTopAddToCartBtn.click();
    await expect(cartModal).toBeVisible();
    await continueShoppingBtn.click();
    await expect(cartModal).toBeHidden();

    await menTshirtAddToCartBtn.click();
    await expect(cartModal).toBeVisible();
    await cartModalViewCartLink.click();

    // Step 3: Verify both items in cart and proceed to checkout
    await expect(page).toHaveURL(/\/view_cart$/);
    await expect(cartRowProduct1).toBeVisible();
    await expect(cartRowProduct2).toBeVisible();
    await proceedToCheckoutBtn.click();

    // Step 4: Verify addresses, both products, and combined total (Rs. 900)
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(deliveryAddressBox).toBeVisible();
    await expect(billingAddressBox).toBeVisible();
    await expect(checkoutRowProduct1).toBeVisible();
    await expect(checkoutRowProduct2).toBeVisible();
    await expect(checkoutTotalAmount).toHaveText('Rs. 900');

    await orderCommentTextarea.fill('Multi-product checkout E2E test order');
    await placeOrderLink.click();

    // Step 5: Complete payment and verify confirmation + invoice link
    await expect(page).toHaveURL(/\/payment$/);
    await nameOnCardInput.fill('Navin Kumar');
    await cardNumberInput.fill('4111111111111111');
    await cvcInput.fill('422');
    await expiryMonthInput.fill('11');
    await expiryYearInput.fill('2029');
    await payButton.click();

    await expect(page).toHaveURL(/\/payment_done\/\d+$/);
    await expect(orderPlacedHeading).toHaveText(/Order Placed!/i);
    await expect(downloadInvoiceLink).toBeVisible();
    await continueButton.click();
    await expect(page).toHaveURL(/automationexercise\.com\/?$/);
  });
});
