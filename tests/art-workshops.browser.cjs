/* Set DASE_PLAYWRIGHT_PATH to the installed Playwright module directory. */
const {chromium}=require(process.env.DASE_PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
  const root=path.resolve(__dirname,'..','public'),out=path.join(root,'../.audit-tools/workshops');fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const page=await browser.newPage({acceptDownloads:true});
  const errors=[],failed=[],requests=[],checks=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if(response.status()>=400)failed.push(response.url());});
  page.on('request',request=>requests.push(request.url()));
  async function checkFooter(){
    const geometry=await page.evaluate(()=>{
      const footer=document.querySelector('body>footer').getBoundingClientRect();
      const panel=document.querySelector('[role=tabpanel]:not([hidden])').getBoundingClientRect();
      return {bottom:footer.bottom+scrollY,documentHeight:Math.max(innerHeight,document.documentElement.scrollHeight),afterPanel:footer.top>=panel.bottom-1};
    });
    assert(Math.abs(geometry.bottom-geometry.documentHeight)<2 && geometry.afterPanel,'Footer must finish the page without a trailing gap or overlapping content');
  }
  await page.route('https://dase.test/**',async route=>{
    let relative=decodeURIComponent(new URL(route.request().url()).pathname).slice(1);if(!relative||relative.endsWith('/'))relative+='index.html';
    const file=path.resolve(root,relative);
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:'Not found'});
    const contentType={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf'}[path.extname(file)];
    return route.fulfill({body:fs.readFileSync(file),contentType});
  });
  for(const width of [320,390,600,768,1024,1440,1920])for(const lang of ['tr','en']) {
    await page.setViewportSize({width,height:950});
    await page.goto('https://dase.test/art/');
    await page.locator(`[data-lang="${lang}"]`).click();
    assert.equal(await page.locator('.artist-profile').count(),2);
    assert.equal(await page.locator('.product-card').count(),4);
    assert.equal(await page.locator('[role=tabpanel]:visible').count(),1);
    assert(await page.locator('#koleksiyon').isVisible());
    assert(await page.locator('#sanatci').isHidden());
    await checkFooter();
    const layout=await page.evaluate(()=>({
      mainWidth:document.querySelector('main').getBoundingClientRect().width,
      pageWidth:document.documentElement.clientWidth,
      columns:getComputedStyle(document.querySelector('.product-grid')).gridTemplateColumns.split(' ').length
    }));
    assert(Math.abs(layout.mainWidth-layout.pageWidth)<2,'Art must use the full page width');
    assert.equal(layout.columns,width>1100?4:2,'Four preview artworks must form complete rows');
    if([390,1440].includes(width))await page.screenshot({path:path.join(out,`tabs-${width}-${lang}.png`),fullPage:true});
    await page.locator('.art-navigation a[href="#sanatci"]').click();
    const preview=await page.locator('.artist-featured').first().boundingBox();
    const artistCopy=await page.locator('.artist-profile-copy').first().boundingBox();
    assert(preview.height<=420,'Artist preview must not dominate the profile');
    if(width>600)assert(artistCopy.x>=preview.x+preview.width-2,'Desktop profile must place image and text side by side');
    else assert(preview.height<=180 && artistCopy.y>=preview.y+preview.height-2,'Mobile preview must stay compact above the text');
    assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
    const proportions=await page.evaluate(()=>{
      const grid=document.querySelector('.artist-profiles').getBoundingClientRect();
      const notice=document.querySelector('.handmade-teaser').getBoundingClientRect();
      return {aligned:Math.abs(grid.left-notice.left)<2&&Math.abs(grid.right-notice.right)<2,noticeHeight:notice.height};
    });
    assert(proportions.aligned && proportions.noticeHeight<170,'New artist announcement must stay aligned and secondary');
    await checkFooter();
    if([390,1440].includes(width))await page.screenshot({path:path.join(out,`artists-${width}-${lang}.png`),fullPage:true});
    assert(!(await page.locator('body').textContent()).includes('Ayşegül'));
    await page.locator('#sanatci-beyza .artist-workshop').click();
    assert.equal(await page.locator('#workshop-interest-artist').inputValue(),'beyza');
    assert.equal(await page.locator('.calendar-day.has-workshop').count(),0);
    assert(await page.locator('#calendar-prev').isDisabled());
    const month=await page.locator('#calendar-month').textContent();
    await page.locator('#calendar-next').click();
    assert.notEqual(await page.locator('#calendar-month').textContent(),month);
    await page.locator('#calendar-prev').click();
    assert.equal(await page.locator('#calendar-month').textContent(),month);
    const first=page.locator('.calendar-day:not(:disabled)').first();
    const date=await first.getAttribute('data-date');await first.click();
    assert.equal(await page.locator('#workshop-interest-date').inputValue(),date);
    assert.equal(await page.locator('#workshop-partner-date').inputValue(),date);
    assert.equal(await page.locator('.calendar-day.is-preferred').count(),1);
    const current=new Date(date+'T12:00:00Z');
    const lastDay=new Date(Date.UTC(current.getUTCFullYear(),current.getUTCMonth()+1,0,12)).toISOString().slice(0,10);
    await page.locator('#workshop-interest-date').fill(lastDay);
    await page.locator('.calendar-day.is-preferred').focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
    const following=new Date(lastDay+'T12:00:00Z');following.setUTCDate(following.getUTCDate()+1);
    assert.equal(await page.locator('#workshop-interest-date').inputValue(),following.toISOString().slice(0,10));
    await page.locator('#calendar-today').click();await page.locator('.calendar-day:not(:disabled)').first().click();
    const interest=page.locator('#workshop-interest-form');
    await interest.locator('[name=name]').fill('Test Participant');await interest.locator('[name=email]').fill('participant@example.test');
    await interest.locator('button[type=submit]').click();
    assert(await page.locator('#interest-review').isVisible());
    assert((await page.locator('#interest-review [data-draft-text]').inputValue()).includes('Beyza'));
    await interest.locator('[name=notes]').fill('Changed preference');assert(await page.locator('#interest-review').isHidden());
    const form=page.locator('#workshop-partner-form');
    await page.locator('.art-navigation a[href="#workshop-basvuru"]').click();
    const title='Test – Çömlek ve üretim, İstanbul';
    await form.locator('[name=name]').fill('Test Host');await form.locator('[name=email]').fill('host@example.test');
    await form.locator('[name=social]').fill('@testartist');await form.locator('[name=title]').fill(title);
    await form.locator('[name=plan]').fill('İstanbul’da el emeği ve birlikte üretim için test workshop planı. '.repeat(25));
    await form.locator('[name=participants]').fill('8');
    await form.locator('button[type=submit]').click();
    assert(await page.locator('#partner-review').isVisible());
    const downloadEvent=page.waitForEvent('download');await form.locator('[data-draft-download]').click();
    const download=await downloadEvent;const saved=path.join(out,`proposal-${width}-${lang}.eml`);await download.saveAs(saved);
    const eml=fs.readFileSync(saved,'utf8');assert(eml.includes('To: info@dasecoffee.co\r\n'));
    const subject=eml.match(/Subject: ([^\r\n]*(?:\r\n [^\r\n]*)*)/)[1];
    const decoded=[...subject.matchAll(/=\?UTF-8\?B\?([^?]+)\?=/g)].map(match=>Buffer.from(match[1],'base64').toString('utf8')).join('');
    assert(decoded.includes(title),'Subject must preserve UTF-8 characters across header folding');
    const body=Buffer.from(eml.split('\r\n\r\n')[1],'base64').toString('utf8');
    assert(body.includes('@testartist')&&body.includes('host@example.test')&&body.includes('İstanbul’da'));
    await form.locator('[name=plan]').fill('Updated plan');assert(await page.locator('#partner-review').isHidden());
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
    assert(!overflow,`horizontal overflow at ${width} ${lang}`);
    assert(await page.evaluate(()=>Object.keys(localStorage).every(key=>!JSON.stringify(localStorage.getItem(key)).includes('host@example.test'))));
    if([390,1440].includes(width)) {
      await page.locator('.art-navigation a[href="#workshops"]').click();
      await page.locator('#workshops').screenshot({path:path.join(out,`calendar-${width}-${lang}.png`)});
      await page.locator('.art-navigation a[href="#workshop-basvuru"]').click();
      await page.locator('#workshop-basvuru').screenshot({path:path.join(out,`proposal-${width}-${lang}.png`)});
    }
    checks.push({width,lang,calendar:true,dateRequest:true,emailDraft:true,keyboard:true,overflow:false});
    await page.locator('.art-navigation a[href="#ozel-siparis"]').click();
    assert(await page.locator('#commission-form').isVisible());
    assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
    if([390,1440].includes(width))await page.screenshot({path:path.join(out,`commission-${width}-${lang}.png`),fullPage:true});
  }
  await page.goto('https://dase.test/art/#work=A01');assert(await page.locator('#product-dialog').evaluate(element=>!element.open));
  await page.locator('.art-navigation a[href="#workshops"]').click();
  await page.evaluate(()=>{
    const date=document.querySelector('.calendar-day:not(:disabled)').dataset.date;
    window.DASE_WORKSHOPS.events=[{id:'approved-test',artistId:'irem',date,time:'14:00',status:'confirmed',title:{tr:'Test workshop',en:'Test workshop'}}];
  });
  await page.locator('#calendar-today').click();assert.equal(await page.locator('.calendar-day.has-workshop').count(),1);
  assert.equal(await page.locator('.calendar-event').count(),1);
  await page.locator('#workshop-interest-date').fill('2000-01-01');assert(await page.locator('#workshop-interest-date').evaluate(element=>!element.checkValidity()));
  assert(!requests.some(url=>url.includes('/photos/aysegul/')));
  assert(requests.every(url=>new URL(url).origin==='https://dase.test'));
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({checks,confirmedPinFixture:true,pastDatesRejected:true,noPersonalDataStored:true,noExternalRequests:true,errors,failed},null,2));
  await browser.close();console.log(`Passed ${checks.length} workshop scenarios, UTF-8 email drafts, keyboard month boundaries and confirmed calendar pins.`);
})().catch(error=>{console.error(error);process.exit(1);});
