import { test, expect, Page } from '@playwright/test';

const AD_DOMAIN_PATTERN =
  /googlesyndication\.com|doubleclick\.net|adservice\.google\.com|googleadservices\.com|fundingchoicesmessages\.google\.com/i;

async function blockAds(page: Page): Promise<void> {
  await page.route(AD_DOMAIN_PATTERN, (route) => route.abort());
}
//Update by Navin on Dec 21

test.describe('4. Shopping Cart: Select product -> Add to cart -> Update quantity', () => {
  test.beforeEach(async ({ page }) => {
    await blockAds(page);
  });

  test('Scenario 1: Select product, set quantity to 4 on details page, add to cart, and verify cart totals', async ({
    page,
  }) => {
    // Products & Product Details locators
    const blueTopViewLink = page.locator('.features_items .choose a[href="/product_details/1"]');
    const productTitle = page.locator('.product-information h2');
    const quantityInput = page.locator('input#quantity');
    const addToCartDetailButton = page.locator('button.btn.btn-default.cart');

    // Cart Modal locators
    const cartModal = page.locator('#cartModal');
    const cartModalTitle = cartModal.locator('.modal-title');
    const cartModalViewCartLink = cartModal.locator('.modal-body a[href="/view_cart"]');

    // Cart page locators
    const cartRowProduct1 = page.locator('#cart_info_table tbody tr#product-1');
    const cartRowName = cartRowProduct1.locator('td.cart_description h4 a');
    const cartRowPrice = cartRowProduct1.locator('td.cart_price p');
    const cartRowQuantity = cartRowProduct1.locator('td.cart_quantity button.disabled');
    const cartRowTotal = cartRowProduct1.locator('td.cart_total p.cart_total_price');

    // Step 1: Select product from Products page
    await page.goto('/products');
    await blueTopViewLink.click();
    await expect(page).toHaveURL(/\/product_details\/1$/);
    await expect(productTitle).toHaveText('Blue Top');

    // Step 2: Update quantity to 4 and add to cart
    await quantityInput.fill('4');
    await addToCartDetailButton.click();

    await expect(cartModal).toBeVisible();
    await expect(cartModalTitle).toHaveText('Added!');
    await cartModalViewCartLink.click();

    // Step 3: Verify product, updated quantity, and calculated total in Cart
    await expect(page).toHaveURL(/\/view_cart$/);
    await expect(cartRowProduct1).toBeVisible();
    await expect(cartRowName).toHaveText('Blue Top');
    await expect(cartRowPrice).toHaveText('Rs. 500');
    await expect(cartRowQuantity).toHaveText('4');
    await expect(cartRowTotal).toHaveText('Rs. 2000');
  });

  test('Scenario 2: Add product to cart (qty 1), then add additional quantity (2) to update cart quantity to 3', async ({
    page,
  }) => {
    // Products page locator (scoped to .productinfo to avoid duplicate hover overlay button)
    const menTshirtAddToCartBtn = page.locator(
      '.features_items .productinfo a.add-to-cart[data-product-id="2"]',
    );

    // Product Details locators
    const quantityInput = page.locator('input#quantity');
    const addToCartDetailButton = page.locator('button.btn.btn-default.cart');

    // Cart Modal locators
    const cartModal = page.locator('#cartModal');
    const cartModalViewCartLink = cartModal.locator('.modal-body a[href="/view_cart"]');

    // Cart page locators
    const cartRowProduct2 = page.locator('#cart_info_table tbody tr#product-2');
    const cartRowName = cartRowProduct2.locator('td.cart_description h4 a');
    const cartRowPrice = cartRowProduct2.locator('td.cart_price p');
    const cartRowQuantity = cartRowProduct2.locator('td.cart_quantity button.disabled');
    const cartRowTotal = cartRowProduct2.locator('td.cart_total p.cart_total_price');

    // Step 1: Select and add Men Tshirt (qty 1) from Products page
    await page.goto('/products');
    await menTshirtAddToCartBtn.click();

    await expect(cartModal).toBeVisible();
    await cartModalViewCartLink.click();

    // Verify initial cart state (qty 1, total Rs. 400)
    await expect(page).toHaveURL(/\/view_cart$/);
    await expect(cartRowName).toHaveText('Men Tshirt');
    await expect(cartRowPrice).toHaveText('Rs. 400');
    await expect(cartRowQuantity).toHaveText('1');
    await expect(cartRowTotal).toHaveText('Rs. 400');

    // Step 2: Open product details and add 2 more units to update cart quantity
    await page.goto('/product_details/2');
    await quantityInput.fill('2');
    await addToCartDetailButton.click();

    await expect(cartModal).toBeVisible();
    await cartModalViewCartLink.click();

    // Step 3: Verify cart quantity incremented to 3 and total updated to Rs. 1200
    await expect(page).toHaveURL(/\/view_cart$/);
    await expect(cartRowQuantity).toHaveText('3');
    await expect(cartRowTotal).toHaveText('Rs. 1200');
  });
});
