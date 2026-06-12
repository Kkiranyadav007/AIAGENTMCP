const { chromium } = require('@playwright/test');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://rahulshettyacademy.com/client/#/auth/login');
  await page.fill('#userEmail', 'Kkiranyadav007@gmail.com');
  await page.fill('#userPassword', 'Kiran@12345');
  await page.click('#login');
  await page.waitForLoadState('networkidle');
  await page.waitForSelector('input[placeholder]');
  const info = {
    currentURL: page.url(),
    title: await page.title(),
    searchInputs: await page.$$eval('input[placeholder]', els => els.map(e => ({placeholder:e.placeholder, id:e.id, name:e.name, class:e.className, outerHTML:e.outerHTML}))),
    buttons: await page.$$eval('button, input[type=submit], input[type=button]', els => els.map(e => ({tag:e.tagName, type:e.type, text:e.innerText.trim(), value:e.value, id:e.id, class:e.className, outerHTML:e.outerHTML}))),
    productCards: await page.$$eval('.card', els => els.slice(0,20).map(e => ({text:e.innerText.trim(), class:e.className, outerHTML:e.outerHTML}))),
    anchors: await page.$$eval('a', els => els.map(e => ({text:e.innerText.trim(), href:e.href, class:e.className})).slice(0,40))
  };
  console.log(JSON.stringify(info, null, 2));
  await browser.close();
})();