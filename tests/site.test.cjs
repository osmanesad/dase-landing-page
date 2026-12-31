const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM, VirtualConsole } = require('jsdom');
const root = path.resolve(__dirname, '..', 'public');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function page(file, options = {}) {
  const errors = [];
  const console = new VirtualConsole();
  console.on('jsdomError', error => errors.push(error));
  const dom = new JSDOM(read(file), {
    url: options.url || 'https://example.test/subdirectory/' + file,
    runScripts: 'outside-only', virtualConsole: console
  });
  const w = dom.window;
  // JSDOM has no layout or native dialog implementation. Test interaction
  // handlers with minimal platform shims; these are not visual browser tests.
  w.HTMLElement.prototype.scrollIntoView = function () { this.scrolled = true; };
  w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  w.HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  if (options.saved) w.localStorage.setItem('dase-language', options.saved);
  if (options.basket) w.localStorage.setItem('dase-art-basket-v1', options.basket);
  if (options.storageBlocked) Object.defineProperty(w, 'localStorage', { get() { throw Error('blocked'); } });
  if (file === 'art/index.html') {
    w.eval(read('art/catalog.js'));
    if (options.configure) options.configure(w.DASE_ART);
    w.eval(read('art/data.js'));
    w.eval(read('art/shop.js'));
    w.eval(read('art/workshop-data.js'));
    if(options.configureWorkshops)options.configureWorkshops(w.DASE_WORKSHOPS);
    w.TextEncoder=TextEncoder;
    w.eval(read('art/workshops.js'));
    w.eval(read('art/sections.js'));
  } else {
    for (const script of w.document.querySelectorAll('script:not([src]):not([type="application/ld+json"])')) w.eval(script.textContent);
  }
  return { dom, w, d: w.document, errors };
}
const click = (d, selector) => { const node = d.querySelector(selector); assert(node, selector); node.click(); return node; };
const available = p => Object.assign(p, {
  status: 'available', name: { tr: 'Test eseri', en: 'Test artwork' },
  image: 'photos/test.webp', images: ['photos/detail.webp', 'photos/test.webp'],
  priceKurus: 45000, stock: 2, priceApproved: true, saleApproved: true,
  publicationStatus: 'published', paymentUrl: 'https://checkout.example.test/item'
});

test('art tabs: one panel, keyboard navigation, URL entry and form state survive language changes', () => {
  const {w,d,errors}=page('art/index.html',{url:'https://example.test/art/#workshop-basvuru'});
  const visible=()=>[...d.querySelectorAll('[role=tabpanel]')].filter(panel=>!panel.hidden);
  assert.equal(visible().length,1);assert.equal(visible()[0].id,'workshop-basvuru');
  d.querySelector('#workshop-partner-form [name=name]').value='Draft host';
  click(d,'.art-navigation a[href="#sanatci"]');
  assert.equal(visible()[0].id,'sanatci');
  const tab=d.querySelector('.art-navigation [aria-selected=true]');
  tab.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
  assert.equal(visible()[0].id,'workshops');
  click(d,'[data-lang="en"]');
  assert.equal(visible().length,1);assert.equal(visible()[0].id,'workshops');
  assert.equal(d.querySelector('#all-works-link').textContent,'Artworks');
  click(d,'.art-navigation a[href="#workshop-basvuru"]');
  assert.equal(d.querySelector('#workshop-partner-form [name=name]').value,'Draft host');
  assert.equal(errors.length,0);w.close();
});

test('workshops: empty programme, month navigation and date preferences never imply a reservation', () => {
  const {w,d,errors}=page('art/index.html');
  assert.equal(w.DASE_WORKSHOPS.events.length,0);
  assert.equal(d.querySelectorAll('.calendar-day.has-workshop').length,0);
  assert(d.querySelector('#calendar-status').textContent.includes('henüz'));
  assert(d.querySelector('#calendar-prev').disabled);
  const month=d.querySelector('#calendar-month').textContent;
  click(d,'#calendar-next');assert.notEqual(d.querySelector('#calendar-month').textContent,month);
  click(d,'#calendar-prev');assert.equal(d.querySelector('#calendar-month').textContent,month);
  const day=d.querySelector('.calendar-day:not(:disabled)');day.click();
  const date=day.dataset.date;
  for(const form of d.querySelectorAll('.workshop-form'))assert.equal(form.elements.date.value,date);
  assert.equal(d.querySelectorAll('.calendar-day.is-preferred').length,1);
  assert.equal(d.querySelector('.calendar-day.is-preferred').dataset.date,date);
  assert(d.querySelector('#calendar-status').textContent.includes('Tercih'));
  assert(d.querySelector('#workshops').textContent.includes('rezervasyon değildir'));
  click(d,'[data-lang="en"]');
  assert.equal(d.querySelector('#workshop-interest-date').value,date);
  assert(d.querySelector('#calendar-status').textContent.includes('preferred'));
  assert.equal(d.querySelector('#workshop-interest-artist').options.length,3);
  assert.equal(errors.length,0);w.close();
});

test('workshops: only confirmed events from active artists receive calendar pins', () => {
  const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
  const {w,d,errors}=page('art/index.html',{configureWorkshops(data){
    data.events=[
      {id:'beyza-confirmed',artistId:'beyza',date,time:'14:00',status:'confirmed',title:{tr:'Test atölyesi',en:'Test workshop'}},
      {id:'unconfirmed',artistId:'irem',date,status:'draft',title:{tr:'Taslak etkinlik'}},
      {id:'withdrawn',artistId:'aysegul',date,status:'confirmed',title:{tr:'Kaldırılan sanatçı'}},
      {id:'bad-date',artistId:'irem',date:'2026-02-31',status:'confirmed',title:{tr:'Geçersiz tarih'}}
    ];
  }});
  assert.equal(d.querySelectorAll('.calendar-day.has-workshop').length,1);
  assert.equal(d.querySelectorAll('.calendar-event').length,1);
  assert(d.querySelector('.calendar-day.has-workshop').getAttribute('aria-label').includes('Beyza'));
  assert(!d.querySelector('#calendar-events').textContent.includes('Taslak etkinlik'));
  click(d,'[data-lang="en"]');
  assert.equal(d.querySelector('.calendar-event h4').textContent,'Test workshop');
  assert.equal(errors.length,0);w.close();
});

test('workshops: email drafts are reviewable, private, validated and invalidated after edits', () => {
  const {w,d,errors}=page('art/index.html',{storageBlocked:true});
  click(d,'[data-lang="en"]');
  click(d,'.calendar-day:not(:disabled)');
  const interest=d.querySelector('#workshop-interest-form');
  interest.elements.name.value='Test participant';interest.elements.email.value='participant@example.test';interest.elements.artist.value='beyza';
  const submit=form=>form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  submit(interest);
  assert(!d.querySelector('#interest-review').hidden);
  const link=d.querySelector('#interest-review [data-draft-mail]');
  assert.equal(new URL(link.href).protocol,'mailto:');assert.equal(new URL(link.href).pathname,'info@dasecoffee.co');
  assert(d.querySelector('#interest-review textarea').value.includes('Beyza'));
  assert(d.querySelector('#interest-review textarea').value.includes('not a reservation'));
  interest.elements.notes.value='Changed';interest.elements.notes.dispatchEvent(new w.Event('input',{bubbles:true}));
  assert(d.querySelector('#interest-review').hidden);assert(!link.hasAttribute('href'));
  interest.elements.date.value='2000-01-01';submit(interest);assert(d.querySelector('#interest-review').hidden);
  const partner=d.querySelector('#workshop-partner-form');
  partner.elements.name.value='Test host';partner.elements.email.value='host@example.test';
  partner.elements.title.value='Üretim atölyesi';partner.elements.plan.value='<script>window.injection=true</script> Kendi workshop planım.';
  partner.elements.social.value='@testworkshop';partner.elements.participants.value='-1';
  partner.elements.date.value='';submit(partner);assert(d.querySelector('#partner-review').hidden);
  partner.elements.participants.value='8';submit(partner);
  assert(!d.querySelector('#partner-review').hidden);
  const text=d.querySelector('#partner-review textarea').value;
  assert(text.includes('@testworkshop')&&text.includes('Kendi workshop planım.'));
  assert.equal(w.injection,undefined);assert(!d.querySelector('#partner-review script'));
  click(d,'[data-lang="tr"]');
  assert(d.querySelector('#partner-review').hidden);
  assert(partner.elements.plan.value.includes('Kendi workshop'));
  assert.equal(errors.length,0);w.close();
});

test('offers remain approval-gated and use the active artist identity', () => {
  const {w,d,errors}=page('art/index.html',{configure(data){available(data.products[0]);data.products[0].status='open-to-offers';}});
  const opened=[];w.open=url=>opened.push(url);
  for(const language of ['tr','en']) {
    click(d,`[data-lang="${language}"]`);click(d,'[data-product-id="M01"] button');
    assert(!d.querySelector('#work-offer').hidden);
    assert(!d.querySelector('#product-instagram').textContent.includes('Ayşegül'));
    const amount=d.querySelector('#offer-amount');
    for(const value of ['',0,-1]){amount.value=value;click(d,'#offer-send');}
    const before=opened.length;amount.value='1234';click(d,'#offer-send');
    assert.equal(opened.length,before+1);
    const message=new URL(opened.at(-1)).searchParams.get('text');
    assert(message.includes('İrem')&&message.includes('#work=M01'));
    assert(d.querySelector('#product-payment').hidden);
  }
  assert.equal(errors.length,0);w.close();
});

test('both pages: links, assets, IDs, accessible references and JavaScript syntax', () => {
  for (const file of ['index.html', 'art/index.html']) {
    const { dom, d, errors } = page(file);
    const ids = [...d.querySelectorAll('[id]')].map(n => n.id);
    assert.equal(new Set(ids).size, ids.length, 'duplicate IDs');
    for (const node of d.querySelectorAll('[aria-labelledby]')) {
      for (const id of node.getAttribute('aria-labelledby').split(/\s+/)) assert(d.getElementById(id), id);
    }
    for (const node of d.querySelectorAll('[href], [src]')) {
      const value = node.getAttribute('href') || node.getAttribute('src');
      if (!value) continue;
      if (/^(https?:|mailto:)/.test(value)) {
        if (node.target === '_blank') assert(node.rel.includes('noopener'), value);
        continue;
      }
      const url = new URL(value, 'https://example.test/' + file);
      let target = url.pathname.replace(/^\//, '') || file;
      if (target.endsWith('/')) target += 'index.html';
      assert(fs.existsSync(path.join(root, target)), value);
      if (url.hash) {
        const destination = target === file ? d : new JSDOM(read(target)).window.document;
        assert(destination.getElementById(decodeURIComponent(url.hash.slice(1))), value);
      }
    }
    for (const script of d.querySelectorAll('script')) new vm.Script(script.src ? read(script.getAttribute('src').startsWith('art/') ? script.getAttribute('src').split('?')[0] : path.posix.join(path.posix.dirname(file), script.getAttribute('src').split('?')[0])) : script.textContent);
    for (const css of [file === 'index.html' ? d.querySelector('style').textContent : read('art/art.css')]) {
      for (const match of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) assert(fs.existsSync(path.resolve(root, path.dirname(file), match[1])), match[1]);
    }
    assert.equal(errors.length, 0);
    dom.window.close();
  }
});

test('home: all three Art entry points, translations and malformed saved language', () => {
  for (const saved of ['tr', 'en', 'toString', 'constructor', 'invalid']) {
    const { dom, d, errors } = page('index.html', { saved });
    assert.equal(d.documentElement.lang, saved === 'en' ? 'en' : 'tr');
    assert.equal(d.querySelectorAll('a[href="art/"]').length, 3);
    assert.equal(d.querySelectorAll('a[href="books/"]').length, 3);
    {
      const card = d.getElementById('coffee');
      assert.equal(card.tagName, 'ARTICLE');
      assert(card.querySelector('.pending-signal'));
      assert(card.querySelector('.pending-copy').textContent.trim());
      assert(!card.querySelector('.arrow-icon'));
    }
    const track = d.querySelector('.ticker-track');
    const animation = d.defaultView.getComputedStyle(track).animation.split(/\s+/).sort();
    assert.deepEqual(animation, ['ticker-scroll', '22s', 'linear', 'infinite'].sort());
    const groups = track.querySelectorAll('.ticker-group');
    assert.equal(groups.length, 2);
    assert.equal(groups[0].textContent, groups[1].textContent);
    assert.equal(groups[1].getAttribute('aria-hidden'), 'true');
    const reducedMotion = [...d.styleSheets[0].cssRules].filter(rule => rule.conditionText?.replace(/\s/g, '') === '(prefers-reduced-motion:reduce)');
    assert(reducedMotion.some(media => [...media.cssRules].some(rule => rule.selectorText === '.ticker-track' && rule.style.getPropertyValue('animation-duration') === '66s')));
    assert.equal(track.style.animationPlayState, 'running');
    click(d, '#ticker-toggle');
    assert.equal(track.style.animationPlayState, 'paused');
    assert.equal(d.querySelector('#ticker-toggle').getAttribute('aria-pressed'), 'true');
    for (const lang of ['en', 'tr']) {
      click(d, `[data-lang="${lang}"]`);
      assert.equal(d.documentElement.lang, lang);
      for (const node of d.querySelectorAll('[data-i18n]')) assert(node.textContent.trim());
      assert.equal(d.querySelector('#coffee [data-i18n="preparing"]').textContent, lang === 'en' ? 'COMING SOON' : 'HAZIRLANIYOR');
      assert.equal(track.style.animationPlayState, 'paused');
      assert.equal(d.querySelector('#ticker-toggle').textContent, lang === 'en' ? 'PLAY' : 'OYNAT');
    }
    click(d, '#ticker-toggle');
    assert.equal(track.style.animationPlayState, 'running');
    assert.equal(errors.length, 0);
    dom.window.close();
  }
});

test('art: profiles, 12 products, filtering, all dialogs, recommendations and profile return', () => {
  const { dom, w, d, errors } = page('art/index.html');
  assert.equal(d.querySelectorAll('.artist-profile').length, 2);
  assert.equal(d.querySelector('.preparation-notice'), null);
  assert.equal(w.DASE_ART.ordersEnabled, false);
  const initial = new JSDOM(read('art/index.html')).window.document;
  assert(initial.querySelector('.art-navigation').textContent.includes('Workshop'));
  const instagramProfiles = { beyza: 'lartedibeyz', irem: 'atelier.tue' };
  for (const [id, handle] of Object.entries(instagramProfiles)) {
    const link = d.querySelector(`#sanatci-${id} .artist-instagram`);
    assert.equal(link.href, `https://www.instagram.com/${handle}/`);
    assert.equal(link.target, '_blank');
    assert(link.rel.includes('noopener'));
    const photo = d.querySelector(`#sanatci-${id} .artist-avatar`);
    assert(photo);
    assert(fs.existsSync(path.join(root, 'art', photo.getAttribute('src'))));
    photo.dispatchEvent(new w.Event('error'));
    assert(!d.querySelector(`#sanatci-${id} .artist-avatar`));
  }
  assert.equal(d.querySelectorAll('.product-card').length, 4);
  const mixedOrder = [...d.querySelectorAll('.product-card')].map(card => card.dataset.productId);
  assert.equal(new Set(mixedOrder).size, 4);
  for (const artist of w.DASE_ART.artists) {
    assert.equal(mixedOrder.filter(id => w.DASE_ART.products.find(p => p.id === id).artistId === artist.id).length, 2);
    assert.equal(w.DASE_ART.products.filter(product => product.artistId === artist.id).length, {irem: 8, beyza: 4}[artist.id]);
  }
  for (let index = 0; index < mixedOrder.length; index += 2) {
    const artistIds = mixedOrder.slice(index, index + 2).map(id => w.DASE_ART.products.find(p => p.id === id).artistId);
    assert.equal(new Set(artistIds).size, 2, 'each pair represents both artists');
  }
  assert.equal(new Set(w.DASE_ART.products.map(p => p.id)).size, 12);
  for (const artist of w.DASE_ART.artists) {
    click(d, `#sanatci-${artist.id} button`);
    assert.equal(d.activeElement.id, 'collection-title');
    assert.equal(d.querySelectorAll('.product-card').length, {irem: 8, beyza: 4}[artist.id]);
    assert(d.querySelector('#collection-empty').hidden);
    for (const button of d.querySelectorAll('.product-card h3 button')) {
      button.click();
      assert(d.querySelector('#product-dialog').open);
      assert.equal(d.querySelector('#product-artist').hash, '#sanatci-' + artist.id);
      assert(d.querySelector('#product-description').textContent.trim());
      assert(d.querySelector('#product-payment').hidden);
      assert(d.querySelector('#product-add').hidden);
      const contact = d.querySelector('#product-whatsapp');
      const code = d.querySelector('#product-code').textContent;
      if (w.DASEArtData.getWork(code).status === 'sold') {
        assert(contact.hidden && !contact.hasAttribute('href'));
      } else {
        const message = new URL(contact.href).searchParams.get('text');
        assert(message.includes(artist.name));
        assert(message.includes(code));
      }
      const current = d.querySelector('#product-title').textContent;
      click(d, '#related-products button');
      assert.notEqual(d.querySelector('#product-title').textContent, current);
      assert.equal(d.querySelector('#product-artist').hash, '#sanatci-' + artist.id);
    }
    click(d, '#product-artist');
    assert(!d.querySelector('#product-dialog').open);
    assert.equal(d.activeElement.id, 'sanatci-' + artist.id);
  }
  click(d, '#all-works-link');
  const filter = d.querySelector('[data-artist-filter="beyza"]');
  filter.focus(); filter.click();
  assert.equal(d.activeElement.dataset.artistFilter, 'beyza');
  click(d, '.product-card button'); click(d, '#browse-collection');
  assert.equal(d.querySelectorAll('.product-card').length, 4);
  assert.deepEqual([...d.querySelectorAll('.product-card')].map(card => card.dataset.productId), mixedOrder);
  for (const link of d.querySelectorAll('#commission-links a')) {
    assert(new URL(link.href).searchParams.get('text').includes(link.textContent));
  }
  for (const lang of ['en', 'tr']) {
    click(d, `[data-lang="${lang}"]`);
    assert(d.querySelector('#title').textContent.includes(lang === 'en' ? 'Art at DASE' : 'DASE’de sanat'));
    for (const node of d.querySelectorAll('[data-copy]')) assert(node.textContent.trim(), node.dataset.copy);
    assert.equal(d.documentElement.lang, lang);
  }
  assert.equal(errors.length, 0);
  dom.window.close();
});

test('gallery and broken image fallback; disabled sales keep checkout hidden', () => {
  const { dom, d, w, errors } = page('art/index.html', { configure(data) { available(data.products[0]); } });
  click(d, '[data-product-id="M01"] button');
  assert.equal(d.querySelectorAll('#product-gallery button').length, 2);
  click(d, '#product-gallery button:nth-child(2)');
  assert.equal(d.querySelector('#product-image img').getAttribute('src'), 'photos/detail.webp');
  assert.equal(d.querySelector('#product-gallery button:nth-child(2)').getAttribute('aria-pressed'), 'true');
  d.querySelector('#product-image img').dispatchEvent(new w.Event('error'));
  assert(d.querySelector('#product-image .image-error'));
  assert(d.querySelector('#product-visual-note').textContent.includes('yüklenemedi'));
  assert(d.querySelector('#product-payment').hidden);
  click(d, '#product-gallery button:first-child');
  assert.equal(d.querySelector('#product-visual-note').textContent, '');
  assert.equal(d.querySelector('#product-image img').getAttribute('src'), 'photos/test.webp');
  assert.equal(errors.length, 0);
  dom.window.close();
});

test('enabled sales: stock, basket totals, persistence, quantity bounds and WhatsApp order', () => {
  const { dom, w, d, errors } = page('art/index.html', { configure(data) { data.ordersEnabled = true; available(data.products[0]); } });
  click(d, '[data-product-id="M01"] button');
  assert(!d.querySelector('#product-payment').hidden);
  assert.equal(d.querySelector('#product-payment').href, 'https://checkout.example.test/item');
  click(d, '#product-add'); click(d, '#basket-open');
  assert.equal(d.querySelector('#basket-count').textContent, '1');
  click(d, '[data-control="M01-plus"]');
  assert.equal(d.querySelector('#basket-count').textContent, '2');
  assert(d.querySelector('[data-control="M01-plus"]').disabled);
  assert.equal(JSON.parse(w.localStorage.getItem('dase-art-basket-v1')).M01, 2);
  assert.equal(w.eval('setQuantity("M01", 3)'), false);
  assert.equal(w.eval('setQuantity("M01", -1)'), false);
  assert.equal(w.eval('setQuantity("M01", 1.5)'), false);
  assert.equal(w.eval('setQuantity("M01", NaN)'), false);
  const message = new URL(d.querySelector('#order-link').href).searchParams.get('text');
  assert(message.includes('M01')); assert(message.includes('İrem')); assert(message.includes('900'));
  click(d, '[data-control="M01-minus"]'); click(d, '[data-control="M01-minus"]');
  assert.equal(d.querySelector('#basket-count').textContent, '0');
  assert(d.querySelector('#basket-summary').hidden);
  assert(!d.querySelector('#order-link').hasAttribute('href'));
  assert.equal(errors.length, 0);
  dom.window.close();
});

test('payment rejects unsafe URLs and unavailable stock; restore handles stale and malformed storage', () => {
  for (const paymentUrl of ['javascript:alert(1)', 'http://checkout.example', 'https://user:pass@checkout.example', 'broken']) {
    const { dom, d } = page('art/index.html', { configure(data) { data.ordersEnabled = true; available(data.products[0]); data.products[0].paymentUrl = paymentUrl; } });
    click(d, '[data-product-id="M01"] button'); assert(d.querySelector('#product-payment').hidden); dom.window.close();
  }
  for (const status of ['sold', 'available']) {
    const { dom, d } = page('art/index.html', { configure(data) { data.ordersEnabled = true; available(data.products[0]); Object.assign(data.products[0], { status, stock: 0 }); } });
    click(d, '[data-product-id="M01"] button'); assert(d.querySelector('#product-add').hidden); assert(d.querySelector('#product-payment').hidden);
    assert.equal(d.querySelector('#product-price').textContent, 'Satıldı'); dom.window.close();
  }
  for (const saved of ['broken', 'null', '{"M01":99,"unknown":4,"B01":2}', '{"M01":-2}', '{"M01":1.5}']) {
    const { dom, d, errors } = page('art/index.html', { basket: saved, configure(data) { data.ordersEnabled = true; available(data.products[0]); } });
    assert.equal(d.querySelector('#basket-count').textContent, saved.includes('99') ? '2' : '0'); assert.equal(errors.length, 0); dom.window.close();
  }
});

test('both pages remain usable when localStorage is unavailable', () => {
  for (const file of ['index.html', 'art/index.html']) {
    const { dom, d, errors } = page(file, { storageBlocked: true });
    click(d, '[data-lang="en"]'); assert.equal(d.documentElement.lang, 'en');
    if (file.startsWith('art/')) { click(d, '[data-product-id="M01"] button'); assert(d.querySelector('#product-dialog').open); }
    assert.equal(errors.length, 0); dom.window.close();
  }
});

test('art directory and legacy index URLs resolve the same assets and home links', () => {
  for (const url of ['https://example.test/art/', 'https://example.test/art/index.html', 'https://example.test/subdirectory/art/']) {
    const { dom, d, errors } = page('art/index.html', { url });
    const directory = new URL('./', url);
    for (const script of d.querySelectorAll('script[src]')) {
      assert.equal(new URL(script.src).pathname, directory.pathname + script.getAttribute('src').split('?')[0]);
      assert(new URL(script.src).searchParams.has('v'));
    }
    assert.equal(d.querySelector('nav [aria-current="page"]').href, directory.href);
    assert.equal(new URL(d.querySelector('.brand').href).pathname, new URL('../index.html', url).pathname);
    assert.equal(d.querySelectorAll('.artist-profile').length, 2);
    assert.equal(errors.length, 0);
    dom.window.close();
  }
});


test('in-store mosaics: actual photos, bilingual prices and availability inquiries', () => {
  const { dom, w, d, errors } = page('art/index.html');
  const mosaics = w.DASE_ART.products.filter(p => p.artistId === 'irem');
  assert.equal(mosaics.length, 8);
  assert(!w.DASE_ART.products.some(p => p.id === 'M04'));
  click(d, '[data-artist-filter="irem"]');
  click(d, '[data-product-id="M03"] button');
  assert.equal(d.querySelectorAll('#product-gallery button').length, 2);
  click(d, '#product-gallery button:nth-child(2)');
  assert.equal(d.querySelector('#product-image img').getAttribute('src'), 'photos/irem/m04.jpg');
  for (const language of ['tr', 'en']) {
    click(d, `[data-lang="${language}"]`);
    click(d, '[data-artist-filter="irem"]');
    for (const product of mosaics) {
      assert(fs.existsSync(path.join(root, 'art', product.image)), product.image);
      click(d, `[data-product-id="${product.id}"] button`);
      const price = d.querySelector('#product-price');
      const card = d.querySelector('[data-product-id="' + product.id + '"]');
      if (['M03', 'M05', 'M07', 'M10'].includes(product.id)) {
        const label = language === 'tr' ? 'SATILDI' : 'SOLD';
        assert.equal(card.querySelector('.sold-badge').textContent, label);
        assert.equal(d.querySelector('#product-image .sold-badge').textContent, label);
        assert(price.classList.contains('sold-price'));
        assert(d.querySelector('#product-whatsapp').hidden);
        assert(!w.DASEArtData.isAvailable(product));
        continue;
      }
      assert.equal(product.status, 'in-store');
      assert(!card.querySelector('.sold-badge'));
      assert(!price.classList.contains('sold-price'));
      assert(price.querySelector('s').textContent.includes('450'));
      assert(price.querySelector('.store-price').textContent.includes('300'));
      assert(d.querySelector('#product-add').hidden);
      assert(d.querySelector('#product-payment').hidden);
      assert(!d.querySelector('#product-whatsapp').hidden);
      const message = new URL(d.querySelector('#product-whatsapp').href).searchParams.get('text');
      assert(message.includes(product.id));
      assert(message.includes(language === 'tr' ? 'dükkândan' : 'in store'));
      assert(d.querySelector('#product-payment-note').textContent.includes(language === 'tr' ? 'dükkândan' : 'in-store'));
    }
  }
  assert.equal(errors.length, 0);
  dom.window.close();
});

test('Beyza watercolours retain confirmed store prices and inquiries in both languages', () => {
  const {dom,w,d,errors}=page('art/index.html',{configure(data){data.ordersEnabled=true;}});
  for(const language of ['tr','en']) {
    click(d,`[data-lang="${language}"]`);click(d,'[data-artist-filter="beyza"]');
    for(const work of w.DASE_ART.products.filter(p=>p.artistId==='beyza')) {
      click(d,`[data-product-id="${work.id}"] button`);
      assert(d.querySelector('#product-add').hidden && d.querySelector('#product-payment').hidden);
      assert(d.querySelector('#work-offer').hidden);
      assert.equal(d.querySelector('#product-image img').getAttribute('src'),work.image);
      const body=new URL(d.querySelector('#product-whatsapp').href).searchParams.get('text');
      const money=new Intl.NumberFormat(language==='tr'?'tr-TR':'en-GB',{style:'currency',currency:'TRY'}).format(work.priceKurus/100);
      assert(body.includes(work.id)&&body.includes('Beyza')&&body.includes(work.name[language])&&body.includes(money));
      assert(d.querySelector('#product-price').textContent.includes(money));
      assert.equal(d.querySelector('#product-instagram').href,'https://www.instagram.com/lartedibeyz/');
    }
  }
  assert.equal(errors.length,0);dom.window.close();
});

test('all/available collections preserve artist filters and sold portfolios; unpublished works are excluded from views', () => {
  const { dom, w, d, errors } = page('art/index.html', { configure(data) {
    data.products.find(p => p.id === 'M01').status = 'sold';
    data.products.find(p => p.id === 'M02').publicationStatus = 'draft';
  } });
  click(d, '[data-selection="all"]');
  assert.equal(d.querySelectorAll('.product-card').length, 11);
  assert(d.querySelector('[data-product-id="M01"]'));
  assert(!d.querySelector('[data-product-id="M02"]'));
  click(d, '[data-selection="available"]');
  assert.equal(d.querySelectorAll('.product-card').length, 6);
  assert(!d.querySelector('[data-product-id="M01"]'));
  click(d, '[data-artist-filter="irem"]');
  assert.equal(d.querySelectorAll('.product-card').length, 2);
  click(d, '[data-selection="all"]');
  assert.equal(d.querySelectorAll('.product-card').length, 7);
  click(d, '[data-product-id="M01"] button');
  assert(!d.querySelector('#related-products [data-product-id="M02"]'));
  assert(![...d.querySelectorAll('#related-products img')].some(img => img.getAttribute('src') === w.DASE_ART.products.find(p => p.id === 'M02').image));
  assert.equal(w.DASEArtData.getWork('M02'), undefined);
  click(d, '[data-lang="en"]');
  assert.equal(d.querySelector('[data-selection="all"]').getAttribute('aria-pressed'), 'true');
  assert.equal(d.querySelector('[data-artist-filter="irem"]').getAttribute('aria-pressed'), 'true');
  assert.equal(errors.length, 0); dom.window.close();
});

test('bilingual sale statuses permit approved WhatsApp requests without enabling payment', () => {
  for (const status of ['coming-soon', 'available', 'reserved', 'sold', 'display-only']) {
    const { dom, w, d, errors } = page('art/index.html', { configure(data) {
      const work = data.products.find(p => p.id === 'M01'); available(work); work.status = status;
    } });
    click(d, '[data-artist-filter="irem"]');
    for (const language of ['tr', 'en']) {
      click(d, `[data-lang="${language}"]`);
      click(d, '[data-product-id="M01"] button');
      const price = d.querySelector('#product-price').textContent;
      const expected = { 'coming-soon': ['Yakında', 'Coming Soon'], available: ['Satışta', 'Available'], reserved: ['Rezerve', 'Reserved'], sold: ['Satıldı', 'Sold'], 'display-only': ['Satılık değil', 'Not for sale'] };
      assert(price.includes(expected[status][language === 'tr' ? 0 : 1]));
      const request = d.querySelector('#product-whatsapp');
      assert(d.querySelector('#product-payment').hidden);
      assert(!d.querySelector('#product-payment').hasAttribute('href'));
      assert(d.querySelector('#product-add').hidden);
      if (status === 'available') {
        assert(!request.hidden);
        const url = new URL(request.href);
        assert.equal(url.hostname, 'wa.me');
        assert.equal(url.pathname, '/' + w.DASE_ART.whatsapp);
        const message = url.searchParams.get('text');
        for (const part of ['M01', 'İrem', '450', d.querySelector('#product-title').textContent, 'https://example.test/subdirectory/art/#work=M01']) assert(message.includes(part), part);
      } else {
        assert(!d.querySelector('#product-price').textContent.includes('450'));
        assert(d.querySelector('#product-approved-price').hidden);
        if (status === 'reserved' || status === 'sold') {
          assert(request.hidden); assert(!request.hasAttribute('href'));
        } else assert(!request.textContent.includes(language === 'tr' ? 'Satın alma' : 'purchase'));
      }
    }
    assert.equal(errors.length, 0); dom.window.close();
  }
});

test('approval gates reject incomplete prices, permissions, stock and unpublished sale records', () => {
  const cases = [{ priceApproved: false }, { saleApproved: false }, { stock: 0 }, { stock: -1 }, { stock: 1.5 }, { priceKurus: 0 }, { priceKurus: -10 }, { priceKurus: 450.5 }, { image: '' }, { publicationStatus: 'draft' }];
  for (const overrides of cases) {
    const { dom, w, d } = page('art/index.html', { configure(data) { const work = data.products.find(p => p.id === 'M01'); available(work); Object.assign(work, overrides); data.ordersEnabled = true; } });
    const work = w.DASE_ART.products.find(p => p.id === 'M01');
    assert.equal(w.DASEArtData.canRequestPurchase(work), false, JSON.stringify(overrides));
    assert.equal(w.eval('purchasable(window.DASE_ART.products.find(p => p.id === "M01"))'), false);
    assert.equal(w.eval('setQuantity("M01", 1)'), false);
    if (overrides.publicationStatus !== 'draft') {
      click(d, '[data-artist-filter="irem"]'); click(d, '[data-product-id="M01"] button');
      assert(d.querySelector('#product-add').hidden); assert(d.querySelector('#product-payment').hidden);
      assert(!d.querySelector('#product-whatsapp').textContent.includes('Satın alma'));
    }
    dom.window.close();
  }
});

test('direct links work on directory, legacy and subdirectory URLs; history and unpublished IDs are safe', () => {
  for (const base of ['https://example.test/art/', 'https://example.test/art/index.html', 'https://example.test/subdirectory/art/']) {
    const { dom, w, d, errors } = page('art/index.html', { url: base + '#work=M01' });
    assert(d.querySelector('#product-dialog').open);
    assert.equal(d.querySelector('#product-code').textContent, 'M01');
    assert.equal(d.querySelector('#product-url').value, new URL('./', base).href + '#work=M01');
    click(d, '#related-products button');
    assert.equal(w.location.hash, '#work=' + d.querySelector('#product-code').textContent);
    w.history.replaceState(null, '', '#work=M06'); w.dispatchEvent(new w.PopStateEvent('popstate'));
    assert.equal(d.querySelector('#product-code').textContent, 'M06');
    d.querySelector('#product-dialog').close(); d.querySelector('#product-dialog').dispatchEvent(new w.Event('close'));
    assert.equal(w.location.hash, '');
    assert.equal(errors.length, 0); dom.window.close();
  }
  for (const id of ['DOES-NOT-EXIST', '%E0%A4%A', 'M01']) {
    const { dom, d } = page('art/index.html', { url: 'https://example.test/art/#work=' + id, configure(data) { data.products.find(p => p.id === 'M01').publicationStatus = 'draft'; } });
    assert(!d.querySelector('#product-dialog').open); dom.window.close();
  }
});

test('unknown artwork facts are hidden; only confirmed metadata and fulfillment options render', () => {
  const { dom, d } = page('art/index.html', { url: 'https://example.test/art/#work=M01' });
  for (const id of ['product-story-section', 'product-approved-price', 'product-size']) assert(d.querySelector('#' + id).hidden, id);
  assert(!d.querySelector('#product-name-note').hidden);
  dom.window.close();
  const filled = page('art/index.html', { url: 'https://example.test/art/#work=M01', configure(data) {
    Object.assign(data.products.find(p => p.id === 'M01'), { nameConfirmed: true, year: 2025, widthCm: 40, heightCm: 60, technique: { tr: 'Test tekniği', en: 'Test technique' }, materials: { tr: 'Test malzeme', en: 'Test material' }, story: { tr: 'Test hikâyesi', en: 'Test story' }, frameStatus: 'unframed', signatureStatus: 'signed', authenticityCertificate: true, fulfillment: { pickup: true, istanbulDelivery: null, turkeyShipping: false, securePackaging: true } });
  } });
  for (const language of ['tr', 'en']) {
    click(filled.d, `[data-lang="${language}"]`);
    const facts = filled.d.querySelector('#product-facts'); assert(!facts.hidden);
    for (const text of ['2025', '40 × 60 cm', language === 'tr' ? 'Test tekniği' : 'Test technique']) assert(facts.textContent.includes(text));
    assert.equal(filled.d.querySelector('#product-story').textContent, language === 'tr' ? 'Test hikâyesi' : 'Test story');
    assert(filled.d.querySelector('#product-name-note').hidden);
    assert.equal(filled.d.querySelectorAll('#product-delivery-options li').length, 3);
    assert(!filled.d.querySelector('#product-delivery').textContent.includes(language === 'tr' ? 'Türkiye geneli' : 'across Türkiye'));
  }
  filled.dom.window.close();
});

test('commission brief is optional, bilingual and reviewable; edits and language changes invalidate stale messages', () => {
  const { dom, d, w, errors } = page('art/index.html', { url: 'https://example.test/art/#work=M01' });
  click(d, '#product-commission');
  assert.equal(d.querySelector('#commission-artist').value, 'irem');
  const form = d.querySelector('#commission-form');
  for (const language of ['tr', 'en']) {
    form.elements.artist.value = 'irem';
    click(d, `[data-lang="${language}"]`);
    assert.equal(form.elements.artist.value, 'irem');
    Object.assign(form.elements.size, { value: '40 × 60 cm' });
    form.elements.colors.value = 'Yeşil & turuncu'; form.elements.concept.value = 'İstanbul / deniz';
    form.elements.budget.value = '5000 TL'; form.elements.notes.value = '<script>test</script> + özel';
    form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    const request = d.querySelector('#commission-request'); assert(!request.hidden);
    const message = new URL(request.href).searchParams.get('text');
    for (const text of ['İrem', '40 × 60 cm', 'Yeşil & turuncu', 'İstanbul / deniz', '5000 TL', '<script>test</script> + özel']) assert(message.includes(text));
    assert(message.includes(language === 'tr' ? 'görüşme sonrasında' : 'after discussing'));
    form.elements.notes.dispatchEvent(new w.Event('input', { bubbles: true }));
    assert(request.hidden); assert(!request.hasAttribute('href'));
    form.reset(); form.dispatchEvent(new w.Event('submit', { cancelable: true }));
    assert(!request.hidden); assert(new URL(request.href).searchParams.get('text').includes(language === 'tr' ? 'Birlikte seçelim' : 'Help me choose'));
    click(d, `[data-lang="${language === 'tr' ? 'en' : 'tr'}"]`);
    assert(request.hidden);
  }
  assert.equal(errors.length, 0); dom.window.close();
});

test('zoom retains original photo URLs, handles failures and resets between gallery images', () => {
  const { dom, w, d, errors } = page('art/index.html', { url: 'https://example.test/art/#work=M03' });
  click(d, '#product-zoom');
  assert(d.querySelector('#zoom-dialog').open);
  assert.equal(d.querySelector('#zoom-image').getAttribute('src'), 'photos/irem/m03.jpg');
  d.querySelector('#zoom-level').value = '250'; d.querySelector('#zoom-level').dispatchEvent(new w.Event('input'));
  assert.equal(d.querySelector('#zoom-image').style.width, '250%');
  d.querySelector('#zoom-image').dispatchEvent(new w.Event('error'));
  assert(!d.querySelector('#zoom-error').hidden);
  d.querySelector('#zoom-dialog').close();
  click(d, '#product-gallery button:nth-child(2)'); click(d, '#product-zoom');
  assert.equal(d.querySelector('#zoom-image').getAttribute('src'), 'photos/irem/m04.jpg');
  assert.equal(d.querySelector('#zoom-level').value, '100');
  assert(d.querySelector('#zoom-error').hidden);
  d.querySelector('#zoom-dialog').close();
  d.querySelector('#product-image img').dispatchEvent(new w.Event('error'));
  assert(d.querySelector('#product-zoom').disabled);
  assert.equal(errors.length, 0); dom.window.close();
});

test('sharing copies the canonical artwork URL and provides a usable clipboard fallback', async () => {
  const { dom, w, d } = page('art/index.html', { url: 'https://example.test/subdirectory/art/index.html#work=M01' });
  let copied;
  Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: { writeText: async text => { copied = text; } } });
  click(d, '#product-share'); await new Promise(resolve => setImmediate(resolve));
  assert.equal(copied, 'https://example.test/subdirectory/art/#work=M01');
  assert(d.querySelector('#share-feedback').textContent.includes('kopyalandı'));
  Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: async () => { throw Error('denied'); } } });
  click(d, '#product-share'); await new Promise(resolve => setImmediate(resolve));
  assert.equal(d.activeElement.id, 'product-url');
  assert.equal(d.querySelector('#product-url').value, copied);
  assert(d.querySelector('#share-feedback').textContent.includes('kopyalayabilirsin'));
  dom.window.close();
});

test('withdrawn artist and works are absent from profiles, catalog, direct links and restored baskets', () => {
  for(const id of ['A01','A02','A03','A04','A05']) {
    const {dom,w,d}=page('art/index.html',{url:'https://example.test/art/#work='+id,basket:JSON.stringify({[id]:1})});
    assert.deepEqual(Array.from(w.DASE_ART.artists,a=>a.id),['beyza','irem']);
    assert(!w.DASE_ART.products.some(work=>work.artistId==='aysegul'||work.id===id));
    assert(!d.querySelector('#product-dialog').open);
    assert(!d.querySelector('#sanatci-aysegul'));
    assert.equal(d.querySelector('#basket-count').textContent,'0');
    assert(!d.body.textContent.includes('Ayşegül'));
    dom.window.close();
  }
});

test('books: public fields, search, categories, stock and language', () => {
  const { w, d, errors } = page('books/index.html');
  w.eval(read('books/inventory.js'));
  w.eval(read('books/books.js'));
  const { books } = w.DASE_BOOKS;
  assert.equal(new Set(books.map(b => b.isbn)).size, books.length);
  for (const b of books) {
    assert.deepEqual(Object.keys(b).sort(), ['author','category','cover','isbn','price','publisher','stock','title']);
    assert.match(b.isbn, /^\d{13}$/);
    assert(b.price > 0 && Number.isInteger(b.stock) && b.stock >= 0);
    if (b.cover) assert(fs.existsSync(path.join(root, 'books', b.cover)));
  }
  assert.equal(d.querySelectorAll('article').length, Math.min(24, books.length));
  const firstIsbn = d.querySelector('.isbn').textContent;
  click(d, '#pagination a[href="?page=2"]');
  assert.equal(d.querySelectorAll('article').length, Math.min(24, books.length));
  assert.notEqual(d.querySelector('.isbn').textContent,firstIsbn);
  assert.equal(new URL(w.location.href).searchParams.get('page'),'2');
  assert.equal(d.querySelector('#pagination [aria-current]').textContent,'2');
  const lastPage = Math.ceil(books.length / 24);
  const offset = (lastPage - 1) * 24;
  click(d, `#pagination a[href="?page=${lastPage}"]`);
  assert.equal(d.querySelectorAll('article').length, books.length - offset);
  assert(d.querySelector('#page-summary').textContent.includes(`${offset + 1}–${books.length}`));
  const query = d.querySelector('#query');
  const update = () => query.dispatchEvent(new w.Event('input', { bubbles: true }));
  query.value = '978-975-07-1853-3';
  update();
  assert.equal(d.querySelector('h2').textContent, '1984');
  query.value = 'orwell 1984';
  update();
  assert.equal(d.querySelector('.author').textContent, 'George Orwell');
  const category = d.querySelector('#category');
  category.value = 'Şiir';
  update();
  assert.equal(d.querySelector('article'), null);
  query.value = '';
  update();
  assert.equal(d.querySelector('.category').textContent, 'Şiir');
  click(d, '#language');
  assert.equal(d.querySelector('.category').textContent, 'Poetry');
  category.value = '';
  click(d, '#stock');
  assert.equal(d.querySelector('#count').textContent, books.filter(b => b.stock).length + ' books');
  assert.deepEqual(errors, []);
  w.close();
});

function booksPage(options = {}) {
  const result = page('books/index.html', options);
  for (const file of ['inventory.js','metadata.js','data.js','books.js']) result.w.eval(read('books/' + file));
  return result;
}

test('books: modal opens over the current list and preserves page, filters and focus', async () => {
  const {w,d,errors}=booksPage({url:'https://example.test/books/?page=2#book=9789750718533'});
  const dialog=d.getElementById('book-dialog');
  assert(dialog.open);
  assert.equal(d.getElementById('book-title').textContent,'1984');
  assert.equal(d.querySelector('#pagination [aria-current]').textContent,'2');
  click(d,'#book-close');
  assert(!dialog.open);assert.equal(w.location.hash,'');
  const query=d.getElementById('query');query.value='9789750718533';query.dispatchEvent(new w.Event('input',{bubbles:true}));
  const link=d.querySelector('.book-link');link.focus();link.click();
  assert(dialog.open);assert.equal(d.activeElement.id,'book-title');
  assert.equal(w.location.pathname,'/books/');
  assert.equal(d.querySelectorAll('article').length,1);
  assert.equal(dialog.querySelectorAll('a').length,0);
  d.getElementById('book-image').dispatchEvent(new w.Event('error'));
  assert(!d.getElementById('book-cover-fallback').hidden);
  const back=new Promise(resolve=>w.addEventListener('popstate',resolve,{once:true}));
  dialog.dispatchEvent(new w.Event('cancel',{cancelable:true}));
  await back;
  assert(!dialog.open);assert.equal(d.activeElement,link);
  assert.equal(query.value,'9789750718533');
  assert.equal(w.location.hash,'');
  assert(!d.body.classList.contains('book-modal-open'));
  assert.equal(errors.length,0);w.close();
});

test('books: publisher and price sorts combine with search and stock, reset preserves language', async () => {
  const {w,d,errors} = booksPage();
  const input = id => d.getElementById(id);
  const update = () => input('query').dispatchEvent(new w.Event('input',{bubbles:true}));
  input('publisher').value = 'Can Sanat Yayınları';
  input('sort').value = 'price-desc';
  update();
  const cards = [...d.querySelectorAll('article')];
  const byIsbn = isbn => w.DASE_BOOKS.books.find(b => b.isbn === isbn);
  const displayed = cards.map(c => byIsbn(c.querySelector('.isbn').textContent.replace('ISBN ','')));
  assert(displayed.every(b => b.publisher === 'Can Sanat Yayınları'));
  assert(displayed.every((b,i) => !i || displayed[i - 1].price >= b.price));
  input('sort').value = 'price-asc'; update();
  const first = byIsbn(d.querySelector('.isbn').textContent.replace('ISBN ',''));
  assert.equal(first.price, Math.min(...displayed.map(b=>b.price), ...w.DASE_BOOKS.books.filter(b=>b.publisher===input('publisher').value).map(b=>b.price)));
  click(d,'#language');
  assert.equal(input('publisher').value,'Can Sanat Yayınları');
  assert.equal(input('sort').value,'price-asc');
  click(d,'#clear'); await new Promise(r=>queueMicrotask(r));
  assert.equal(input('publisher').value,'');
  assert.equal(input('sort').value,'title');
  assert.equal(d.documentElement.lang,'en');
  assert.equal(errors.length,0); w.close();
});

test('books: arrival dates require actual receipt, public projection excludes management fields', () => {
  const {w,d} = booksPage({storageBlocked:true});
  const recent = w.DASEBookData.recent;
  const now = new Date('2026-12-26T12:00:00Z');
  assert(recent({addedAt:'2026-12-25'},now));
  for (const addedAt of [undefined,'invalid','2026-11-01','2026-12-27','2026-02-31']) assert(!recent({addedAt},now));
  assert.equal(w.DASEBookData.ordersEnabled,false);
  w.DASE_BOOKS.books[0].purchasePrice = 12;
  w.DASE_BOOK_METADATA[w.DASE_BOOKS.books[0].isbn] = {privateNotes:'hidden',price:1,stock:900};
  w.eval(read('books/data.js'));
  assert(!('purchasePrice' in w.DASEBookData.books[0]));
  assert(!('privateNotes' in w.DASEBookData.books[0]));
  assert.equal(w.DASEBookData.books[0].price,w.DASE_BOOKS.books[0].price);
  click(d,'#arrivals'); assert(!d.querySelector('#arrival-note').hidden);
  click(d,'#language'); assert.equal(d.documentElement.lang,'en');
  w.close();
});

test('books: all ISBN URLs contain server-readable metadata, correct stock and safe relative assets', () => {
  const {w} = booksPage();
  for (const b of w.DASE_BOOKS.books) {
    const file = 'books/' + b.isbn + '/index.html';
    const dom = new JSDOM(read(file),{url:'https://dasecoffee.co/' + file});
    const d = dom.window.document;
    assert.equal(d.querySelector('h1').textContent,b.title);
    assert.equal(d.querySelector('link[rel=canonical]').href,'https://dasecoffee.co/books/' + b.isbn + '/');
    const schema = JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);
    assert.equal(schema.isbn,b.isbn);
    assert.equal(schema.offers.price,b.price);
    assert.equal(schema.offers.priceCurrency,'TRY');
    assert.equal(schema.offers.availability,'https://schema.org/' + (b.stock?'InStock':'OutOfStock'));
    const published = w.DASEBookData.books.find(item=>item.isbn===b.isbn);
    assert(published.cover, 'Every book has a verified cover');
    if (published.descriptionExcerpt) {
      assert(published.descriptionExcerpt.split(/\s+/).length<=25);
      assert(published.sources.includes(published.excerptSource));
    }
    assert(!d.querySelector('[data-checkout],form'));
    for(const a of d.querySelectorAll('a[href]')) assert.equal(new URL(a.href).hostname,'dasecoffee.co');
    assert.equal(d.querySelectorAll('.site-nav a').length,5);
    for (const node of d.querySelectorAll('[src],link[rel=stylesheet],link[rel=icon]')) {
      const value = node.getAttribute('src') || node.getAttribute('href');
      assert(fs.existsSync(path.resolve(root,path.dirname(file),value)),value);
    }
    dom.window.close();
  }
  w.close();
});

test('books: detail translation and missing-cover fallback work without storage', () => {
  const {w:catalog} = booksPage();
  const b = catalog.DASEBookData.books.find(b=>b.cover);
  const {w,d,errors} = page('books/' + b.isbn + '/index.html',{storageBlocked:true});
  for (const file of ['inventory.js','metadata.js','data.js','detail.js']) w.eval(read('books/' + file));
  assert(d.querySelector('#detail-notice').textContent.includes('DASE'));
  click(d,'#language');
  assert.equal(d.documentElement.lang,'en');
  assert(d.querySelector('#detail-notice').textContent.includes('in store'));
  d.querySelector('#detail-image').dispatchEvent(new w.Event('error'));
  assert(!d.querySelector('#cover-fallback').hidden);
  assert(d.querySelector('#detail-image').hidden);
  d.querySelector('#detail-image').hidden = false;
  d.querySelector('#cover-fallback').hidden = true;
  Object.defineProperty(d.querySelector('#detail-image'),'complete',{get:()=>true});
  Object.defineProperty(d.querySelector('#detail-image'),'naturalWidth',{get:()=>0});
  w.eval(read('books/detail.js'));
  assert(!d.querySelector('#cover-fallback').hidden,'failure before deferred script must recover');
  assert.equal(errors.length,0); w.close(); catalog.close();
});
