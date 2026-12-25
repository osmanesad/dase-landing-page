/* Set DASE_PLAYWRIGHT_PATH to an installed playwright 1.66.1 module directory.
   Example install: npm install --prefix .audit-tools --no-save --package-lock=false playwright@1.66.1 */
const {chromium} = require(process.env.DASE_PLAYWRIGHT_PATH || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
(async () => {
  const root = path.resolve(__dirname,'..');
  const out = path.join(root,'.audit-tools/books'); fs.mkdirSync(out,{recursive:true});
  const browser = await chromium.launch({channel:'chrome',headless:true});
  const page = await browser.newPage();
  const errors = [], failed = [], checks = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400) failed.push(r.url());});
  await page.route('https://catalog.test/**',async route=>{
    let relative = decodeURIComponent(new URL(route.request().url()).pathname).slice(1);
    if (!relative || relative.endsWith('/')) relative += 'index.html';
    const file = path.resolve(root,relative);
    if (!file.startsWith(root+path.sep) || !fs.existsSync(file)) return route.fulfill({status:404,body:'Not found'});
    const type = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf'}[path.extname(file)];
    return route.fulfill({body:fs.readFileSync(file),contentType:type});
  });
  for (const width of [320,360,390,600,768,1024,1440,1920]) {
    await page.setViewportSize({width,height:900});
    await page.goto('https://catalog.test/books/');
    await page.evaluate(()=>document.fonts.ready);
    for (const lang of ['tr','en']) {
      if (await page.locator('html').getAttribute('lang') !== lang) await page.locator(`[data-books-lang="${lang}"]`).click();
      assert.equal(await page.locator('article').count(),24);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`catalog overflow ${width} ${lang}`);
      await page.locator('#publisher').selectOption('Can Sanat Yayınları');
      await page.locator('#sort').selectOption('price-desc');
      assert((await page.locator('article .publisher').allTextContents()).every(v=>v==='Can Sanat Yayınları'));
      await page.locator('#query').fill('1984');
      assert.equal(await page.locator('article').count(),1);
      await page.locator('#clear').click();
      assert.equal(await page.locator('article').count(),24);
      const firstIsbn=await page.locator('article .isbn').first().textContent();
      await page.locator('#pagination a[href="?page=2"]').first().click();
      assert.equal(await page.locator('article').count(),24);
      assert.notEqual(await page.locator('article .isbn').first().textContent(),firstIsbn);
      assert.equal(await page.locator('#pagination [aria-current]').textContent(),'2');
      await page.reload();
      assert.equal(await page.locator('#pagination [aria-current]').textContent(),'2');
      await page.goBack();
      assert.equal(await page.locator('#pagination [aria-current]').textContent(),'1');
      await page.goForward();
      assert.equal(await page.locator('#pagination [aria-current]').textContent(),'2');
      await page.locator('#query').fill('9789750718533');
      const href = await page.locator('.book-link').getAttribute('href');
      assert.equal(href,'9789750718533/');
      await page.locator('.book-link').focus();
      const catalogUrl=page.url();
      const scrollBefore=await page.evaluate(()=>scrollY);
      await page.keyboard.press('Enter');
      await page.locator('#book-dialog').waitFor({state:'visible'});
      assert.equal(new URL(page.url()).pathname,'/books/');
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(await page.locator('#book-title').textContent(),'1984');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`detail overflow ${width} ${lang}`);
      assert(await page.locator('#book-dialog').evaluate(e=>e.scrollWidth<=e.clientWidth));
      assert.equal(await page.locator('#book-dialog a').count(),0);
      const broken = await page.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src));
      assert.deepEqual(broken,[]);
      if ([390,1440].includes(width)) await page.screenshot({path:path.join(out,`detail-${width}-${lang}.png`),fullPage:true});
      await page.keyboard.press('Escape');
      await page.waitForURL(catalogUrl);
      assert.equal(await page.evaluate(()=>scrollY),scrollBefore);
      assert.equal(await page.locator('.book-link').evaluate(e=>e===document.activeElement),true);
      await page.goForward();
      await page.locator('#book-dialog').waitFor({state:'visible'});
      await page.locator('#book-close').click();
      await page.waitForURL(catalogUrl);
      assert.equal(await page.locator('#query').inputValue(),'9789750718533');
      await page.locator('#clear').click();
      assert.equal(await page.locator('.site-nav a').count(),5);
      assert(await page.locator('a[href]').evaluateAll(links=>links.every(a=>a.origin===location.origin||a.href==='mailto:info@dasecoffee.co')));
      if ([390,1440].includes(width)) {
        await page.evaluate(async()=>{
          const images=[...document.images];images.forEach(i=>i.loading='eager');
          await Promise.all(images.map(i=>i.complete?Promise.resolve():new Promise(r=>{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true});})));
        });
        await page.screenshot({path:path.join(out,`catalog-${width}-${lang}.png`),fullPage:true});
      }
      checks.push({width,lang,catalog:true,details:true,keyboard:true,overflow:false});
    }
  }
  await page.goto('https://catalog.test/books/?page=2#book=9789750718533');
  await page.locator('#book-dialog').waitFor({state:'visible'});
  await page.locator('#book-close').click();
  assert.equal(new URL(page.url()).search,'?page=2');
  assert.equal(new URL(page.url()).hash,'');
  await page.locator('.book-link').first().click();
  await page.mouse.click(1,1);
  await page.waitForFunction(()=>!document.getElementById('book-dialog').open);
  assert.equal(new URL(page.url()).pathname,'/books/');
  // Direct links are complete without JS; image fallback and denied storage also work.
  const nojs = await browser.newContext({javaScriptEnabled:false});
  const nojsPage = await nojs.newPage();
  // Reuse the same static file handler through a real local page route.
  await nojsPage.route('https://catalog.test/**',async route=>{
    let relative = new URL(route.request().url()).pathname.slice(1); if(relative.endsWith('/')) relative+='index.html';
    const file=path.join(root,relative);
    await route.fulfill({body:fs.readFileSync(file),contentType:file.endsWith('.html')?'text/html; charset=utf-8':undefined});
  });
  await nojsPage.goto('https://catalog.test/books/9789750718533/');
  assert.equal(await nojsPage.locator('h1').textContent(),'1984');
  assert(await nojsPage.locator('#detail-price').textContent());
  await nojs.close();
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('Storage denied');}}));
  await page.route('**/books/covers/9789750718533.webp',route=>route.abort());
  await page.goto('https://catalog.test/books/9789750718533/');
  await page.waitForFunction(()=>!document.getElementById('cover-fallback').hidden);
  await page.locator('#language').click();
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert(await page.locator('#detail-notice').textContent().then(t=>t.includes('in store')));
  assert.deepEqual(errors,[]); assert.deepEqual(failed,[]);
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({checks,noJavaScript:true,deniedStorage:true,brokenCoverFallback:true,errors,failed},null,2));
  await browser.close();
  console.log(`Passed ${checks.length} desktop/mobile/language scenarios, keyboard navigation and no-JS detail page.`);
})().catch(e=>{console.error(e);process.exit(1);});
