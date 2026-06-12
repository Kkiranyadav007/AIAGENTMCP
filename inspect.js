const { chromium } = require('@playwright/test');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://rahulshettyacademy.com/client/#/auth/login');
  await page.waitForLoadState('networkidle');
  const inputs = await page.$$eval('input', els => els.map(e => ({type:e.type,name:e.name,id:e.id,placeholder:e.placeholder,outerHTML:e.outerHTML})));
  const buttons = await page.$$eval('button', els => els.map(e => ({text:e.innerText.trim(),outerHTML:e.outerHTML})));
  const spans = await page.$$eval('span,div,label', els => els.map(e => ({tag:e.tagName,text:e.innerText.trim(),class:e.className,outerHTML:e.outerHTML})).filter(x => x.text));
  console.log(JSON.stringify({inputs,buttons,spans}, null, 2));
  await browser.close();
})();
