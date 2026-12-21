import { test, expect, Page } from '@playwright/test';

const AD_DOMAIN_PATTERN =
  /googlesyndication\.com|doubleclick\.net|adservice\.google\.com|googleadservices\.com|fundingchoicesmessages\.google\.com/i;

async function blockAds(page: Page): Promise<void> {
  await page.route(AD_DOMAIN_PATTERN, (route) => route.abort());
}

test.describe('3. Product Search: Search product -> View details -> Verify results', () => {
  test.beforeEach(async ({ page }) => {
    await blockAds(page);
  });

  test('Scenario 1: Search exact product ("Blue Top"), open product details, and verify all details', async ({
    page,
  }) => {
    // Products page locators
    const productsHeading = page.locator('.features_items h2.title');
    const searchInput = page.locator('#search_product');
    const searchButton = page.locator('#submit_search');
    const productCards = page.locator('.features_items .col-sm-4');
    const blueTopCard = productCards.filter({ hasText: 'Blue Top' }).first();
    const blueTopViewProductLink = blueTopCard.locator('.choose a[href="/product_details/1"]');

    // Product details page locators
    const productInfoSection = page.locator('.product-information');
    const productTitle = productInfoSection.locator('h2');
    const productCategory = productInfoSection.locator('p', { hasText: 'Category:' });
    const productPrice = productInfoSection.locator('span span');
    const productAvailability = productInfoSection.locator('p', { hasText: 'Availability:' });
    const productCondition = productInfoSection.locator('p', { hasText: 'Condition:' });
    const productBrand = productInfoSection.locator('p', { hasText: 'Brand:' });

    // Step 1: Navigate to Products page and search for "Blue Top"
    await page.goto('/products');
    await expect(productsHeading).toHaveText(/All Products/i);

    await searchInput.fill('Blue Top');
    await searchButton.click();

    // Step 2: Verify search results
    await expect(page).toHaveURL(/\/products\?search=Blue(%20|\+)Top/i);
    await expect(productsHeading).toHaveText(/Searched Products/i);
    await expect(productCards).toHaveCount(1);
    await expect(blueTopCard.locator('.productinfo p')).toHaveText('Blue Top');

    // Step 3: View product details and verify complete metadata
    await blueTopViewProductLink.click();
    await expect(page).toHaveURL(/\/product_details\/1$/);
    await expect(productTitle).toHaveText('Blue Top');
    await expect(productCategory).toContainText('Women > Tops');
    await expect(productPrice).toHaveText('Rs. 500');
    await expect(productAvailability).toContainText('In Stock');
    await expect(productCondition).toContainText('New');
    await expect(productBrand).toContainText('Polo');
  });

  test('Scenario 2: Search keyword ("Jeans"), verify multiple matching results, and inspect product details', async ({
    page,
  }) => {
    // Products page locators
    const productsHeading = page.locator('.features_items h2.title');
    const searchInput = page.locator('#search_product');
    const searchButton = page.locator('#submit_search');
    const productCards = page.locator('.features_items .col-sm-4');

    // Product details page locators
    const productInfoSection = page.locator('.product-information');
    const productTitle = productInfoSection.locator('h2');
    const productCategory = productInfoSection.locator('p', { hasText: 'Category:' });
    const productPrice = productInfoSection.locator('span span');
    const productAvailability = productInfoSection.locator('p', { hasText: 'Availability:' });
    const productCondition = productInfoSection.locator('p', { hasText: 'Condition:' });
    const productBrand = productInfoSection.locator('p', { hasText: 'Brand:' });

    // Step 1: Navigate to Products page and search for "Jeans"
    await page.goto('/products');
    await expect(productsHeading).toHaveText(/All Products/i);

    await searchInput.fill('Jeans');
    await searchButton.click();

    // Step 2: Verify multiple relevant search results are returned
    await expect(page).toHaveURL(/\/products\?search=Jeans/i);
    await expect(productsHeading).toHaveText(/Searched Products/i);

    const resultCount = await productCards.count();
    expect(resultCount).toBeGreaterThanOrEqual(2);

    for (let i = 0; i < resultCount; i++) {
      const cardTitle = (await productCards.nth(i).locator('.productinfo p').innerText()).trim();
      expect(cardTitle.toLowerCase()).toContain('jeans');
    }

    // Capture first matching product's name and price before opening details
    const firstCard = productCards.first();
    const expectedName = (await firstCard.locator('.productinfo p').innerText()).trim();
    const expectedPrice = (await firstCard.locator('.productinfo h2').innerText()).trim();

    // Step 3: Click View Product and verify details match search card
    await firstCard.locator('.choose a[href^="/product_details/"]').click();
    await expect(page).toHaveURL(/\/product_details\/\d+$/);

    await expect(productTitle).toHaveText(expectedName);
    await expect(productPrice).toHaveText(expectedPrice);
    await expect(productCategory).toContainText(/Jeans/i);
    await expect(productAvailability).toContainText('In Stock');
    await expect(productCondition).toContainText('New');
    await expect(productBrand).toContainText(/Brand:\s*\S+/i);
  });
});
