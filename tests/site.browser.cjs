/* Full-page navigation and visual consistency across the shared DASE shell. */
const {chromium}=require(process.env.DASE_PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const root=path.resolve(__dirname,'..'),out=path.join(root,'.audit-tools/site');fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const context=await browser.newContext();
 await context.route('https://dase.test/**',async route=>{
  let relative=decodeURIComponent(new URL(route.request().url()).pathname).slice(1);if(!relative||relative.endsWith('/'))relative+='index.html';
  const file=path.resolve(root,relative);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:'Missing'});
  const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf'};
  return route.fulfill({body:fs.readFileSync(file),contentType:types[path.extname(file)]});
 });
 const page=await context.newPage(),errors=[],failures=[],checks=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failures.push(r.url());});
 for(const width of [320,390,600,768,1024,1440,1920])for(const lang of ['tr','en']){
  await page.setViewportSize({width,height:950});await page.goto('https://dase.test/');
  await page.locator(`[data-lang=${lang}]`).click();
  const metrics=[];
  for(const [name,href] of [['home',null],['books','books/'],['art','art/'],['detail','books/9789750718533/']]){
   if(href)await page.goto('https://dase.test/'+href);
   await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.locator('html').getAttribute('lang'),lang,'Language must persist across pages');
   assert.equal(await page.locator('.dase-header .site-nav a:visible').count(),5);
   assert(await page.locator('.dase-header .lang').isVisible());
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Page overflow: '+name+' '+width);
   const metric=await page.evaluate(()=>{
    const header=document.querySelector('.dase-header'),brand=header.querySelector('.brand'),nav=header.querySelector('nav'),lang=header.querySelector('.lang');
    const rect=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
    const style=getComputedStyle(header);
    return {header:rect(header),brand:rect(brand),nav:rect(nav),lang:rect(lang),background:style.backgroundColor,font:getComputedStyle(brand).fontSize,body:getComputedStyle(document.body).backgroundColor};
   });metrics.push(metric);
   for(const link of await page.locator('.dase-header .site-nav a').all()){
    const r=await link.boundingBox();assert(r.x>=0&&r.x+r.width<=width,'Navigation clipped');
   }
   if([390,1440].includes(width))await page.screenshot({path:path.join(out,`${name}-${width}-${lang}.png`),fullPage:true});
  }
  for(const metric of metrics.slice(1)){
   for(const key of ['x','y','height'])assert(Math.abs(metric.header[key]-metrics[0].header[key])<1,'Header jumps between pages: '+key+' '+width);
   assert.equal(metric.background,metrics[0].background);assert.equal(metric.body,metrics[0].body);assert.equal(metric.font,metrics[0].font);
   assert(Math.abs(metric.brand.x-metrics[0].brand.x)<1);assert(Math.abs(metric.nav.x-metrics[0].nav.x)<1);assert(Math.abs(metric.lang.x-metrics[0].lang.x)<1);
  }
  // Follow actual menu links instead of testing each page in isolation.
  await page.locator('.dase-header .site-nav a[data-nav=art]').click();
  assert(await page.locator('#koleksiyon').isVisible());
  await page.locator('.dase-header .site-nav a[href="#workshops"]').click();
  assert(await page.locator('#workshops').isVisible());
  await page.locator('.dase-header .site-nav a[data-copy=books]').click();
  await page.locator('.book-link').first().click();assert(await page.locator('#book-dialog').isVisible());
  await page.locator('#book-close').click();assert(await page.locator('#book-dialog').isHidden());
  await page.locator('.dase-header .brand').click();
  assert(await page.locator('.home-page .hero').isVisible());
  assert.equal(await page.locator('html').getAttribute('lang'),lang);
  checks.push({width,lang,pages:4,sharedShell:true,navigation:true});
 }
 assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({checks,errors,failures},null,2));
 await browser.close();console.log(`Passed ${checks.length} cross-page scenarios across home, books, art and ISBN details.`);
})().catch(error=>{console.error(error);process.exit(1);});
