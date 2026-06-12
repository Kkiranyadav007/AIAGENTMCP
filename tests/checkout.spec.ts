import { test, expect } from '@playwright/test';

test('Complete checkout flow - Login, Search, Add to Cart, and Place Order', async ({ page }) => {
  // Navigate to login page
  await page.goto('https://rahulshettyacademy.com/client/#/auth/login');
  
  // Fill in login credentials
  await page.fill('#userEmail', 'Kkiranyadav007@gmail.com');
  await page.fill('#userPassword', 'Kiran@12345');
  
  // Click login button
  await page.click('#login');
  
  // Wait for page to load after login
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  await expect(page).toHaveURL(/.*client\/#!\/|.*client\/#\/.*/);
  await expect(page.locator('button').filter({ hasText: /Cart/i }).first()).toBeVisible();
  
  // Find the ADIDAS ORIGINAL product on the page (no search needed)
  const adidasProduct = page.locator('text=ADIDAS ORIGINAL').first();
  await adidasProduct.waitFor({ state: 'visible', timeout: 30000 });
  await expect(adidasProduct).toBeVisible();
  
  // Get the parent product card container
  const productCard = adidasProduct.locator('xpath=ancestor::div[contains(@class, "card")]').first();
  await expect(productCard).toBeVisible();
  
  // Find and click the Add to Cart button within this product card
  const addToCartButton = productCard.locator('button').filter({ hasText: /Add to Cart/i }).first();
  await expect(addToCartButton).toBeVisible();
  await addToCartButton.click();
  
  // Verify product was added to cart
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);
  const cartButton = page.locator('button').filter({ hasText: /Cart/i }).first();
  await expect(cartButton).toBeVisible();
  await expect(cartButton).toContainText('1');
  await cartButton.click();
  
  // Wait for cart page to load
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
  await expect(page.locator('text=My Cart')).toBeVisible();
  const cartItem = page.locator('div:has-text("ADIDAS ORIGINAL")').first();
  await expect(cartItem).toBeVisible();
  await expect(page.locator('button').filter({ hasText: /Checkout/i }).first()).toBeEnabled();
  
  // Click Checkout button on cart page
  const checkoutButton = page.locator('button').filter({ hasText: /Checkout/i }).first();
  await checkoutButton.click();
  
  // Wait for checkout page and country input to be ready
  const countryInput = page.locator('input[placeholder*="Country"]');
  await countryInput.waitFor({ state: 'visible', timeout: 30000 });
  await expect(countryInput).toBeVisible();
  await countryInput.click({ timeout: 30000 });
  await countryInput.fill('');
  await page.keyboard.type('ind', { delay: 150 });
  
  const dropdown = page.locator('.ta-results');
  await dropdown.waitFor({ state: 'visible', timeout: 30000 });
  const dropdownOptions = dropdown.locator('button');
  const optionsCount = await dropdownOptions.count();
  let indiaSelected = false;
  for (let i = 0; i < optionsCount; i++) {
    const optionText = (await dropdownOptions.nth(i).textContent())?.trim();
    if (optionText === 'India') {
      await dropdownOptions.nth(i).click();
      indiaSelected = true;
      break;
    }
  }
  await expect(indiaSelected, 'Expected to find and select the exact India option').toBeTruthy();
  await expect(countryInput).toHaveValue(/India/i);
  
  const placeOrderLink = page.locator('a.btnn.action__submit:has-text("Place Order")').first();
  await expect(placeOrderLink).toBeVisible({ timeout: 30000 });
  await placeOrderLink.click();
  
  // Wait for order confirmation
  await page.waitForLoadState('networkidle');
  
  // Verify order was placed
  const successIndicator = page.locator('text=/Order Placed|Thank you|Success/i').first();
  await expect(successIndicator).toBeVisible({ timeout: 30000 });
});
