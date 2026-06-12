const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://rahulshettyacademy.com/client/#/auth/login');
  await page.fill('#userEmail', 'Kkiranyadav007@gmail.com');
  await page.fill('#userPassword', 'Kiran@12345');
  await page.click('#login');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  const adidas = page.locator('text=ADIDAS ORIGINAL').first();
  await adidas.waitFor({ state: 'visible', timeout: 30000 });
  const productCard = adidas.locator('xpath=ancestor::div[contains(@class, "card")]').first();
  const addToCartButton = productCard.locator('button:has-text("Add to Cart")').first();
  await addToCartButton.click();
  await page.waitForTimeout(2000);

  const cartButton = page.locator('button:has-text("Cart")').first();
  await cartButton.click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);

  const checkoutButton = page.locator('button:has-text("Checkout")').first();
  await checkoutButton.click();
  await page.waitForSelector('input[placeholder*="Country"]', { state: 'visible', timeout: 30000 });

  const countryInput = page.locator('input[placeholder*="Country"]');
  await countryInput.click();
  await countryInput.fill('');
  await page.keyboard.type('ind', { delay: 150 });

  const dropdown = page.locator('.ta-results');
  await dropdown.waitFor({ state: 'visible', timeout: 30000 });
  await dropdown.locator('button:has-text("India")').first().click();
  await page.waitForTimeout(2000);

  const buttons = await page.$$eval('button', els => els
    .filter(e => e.offsetParent !== null)
    .map(e => ({
      text: e.innerText.trim(),
      class: e.className,
      outerHTML: e.outerHTML.slice(0, 200)
    }))
  );
  console.log('visible buttons:', JSON.stringify(buttons, null, 2));

  const placeOrderElements = await page.$$eval('*', els => els
    .filter(e => e.innerText && e.innerText.trim().includes('PLACE ORDER'))
    .map(e => ({
      tagName: e.tagName,
      text: e.innerText.trim(),
      class: e.className,
      outerHTML: e.outerHTML.slice(0, 200)
    }))
  );
  console.log('elements containing PLACE ORDER:', JSON.stringify(placeOrderElements, null, 2));

  const bodyText = await page.locator('body').innerText();
  console.log('body text snippet:', bodyText.slice(0, 2000));
  await browser.close();
})();
