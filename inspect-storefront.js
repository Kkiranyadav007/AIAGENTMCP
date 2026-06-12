const { chromium } = require('@playwright/test');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://rahulshettyacademy.com/client/#/auth/login');
  await page.fill('#userEmail', 'Kkiranyadav007@gmail.com');
  await page.fill('#userPassword', 'Kiran@12345');
  await page.click('#login');
  await page.waitForURL('**/dashboard', { timeout: 60000 }).catch(() => {});
  await page.waitForSelector('input[placeholder="search"]', { state: 'visible', timeout: 60000 });
  const relevant = await page.$$eval('button, input[type=button], input[type=submit], a, span, div', els =>
    els
      .filter(e => /cart|checkout|place order|add to cart|add to cart|search|product|order/i.test(e.innerText))
      .map(e => ({tag:e.tagName, text:e.innerText.trim(), class:e.className, outerHTML:e.outerHTML}))
      .slice(0, 80)
  );
  const searchInput = await page.$('input[placeholder="search"]');
  console.log(JSON.stringify({url: page.url(), title: await page.title(), searchInput: searchInput ? true : false, relevant}, null, 2));
  await browser.close();
})();
