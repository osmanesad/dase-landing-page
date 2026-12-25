const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM, VirtualConsole } = require('jsdom');
const root = path.resolve(__dirname, '..');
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
  } else {
    for (const script of w.document.querySelectorAll('script:not([src])')) w.eval(script.textContent);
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

test('art: profiles, 17 products, filtering, all dialogs, recommendations and profile return', () => {
  const { dom, w, d, errors } = page('art/index.html');
  assert.equal(d.querySelectorAll('.artist-profile').length, 3);
  assert(d.querySelector('.preparation-notice').textContent.includes('300 TL'));
  assert.equal(w.DASE_ART.ordersEnabled, false);
  const initial = new JSDOM(read('art/index.html')).window.document;
  assert(initial.querySelector('.preparation-notice').textContent.includes('satın alma talebi'));
  const instagramProfiles = { beyza: 'lartedibeyz', irem: 'atelier.tue', aysegul: 'lulashel' };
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
  assert.equal(d.querySelectorAll('.product-card').length, 6);
  const mixedOrder = [...d.querySelectorAll('.product-card')].map(card => card.dataset.productId);
  assert.equal(new Set(mixedOrder).size, 6);
  for (const artist of w.DASE_ART.artists) {
    assert.equal(mixedOrder.filter(id => w.DASE_ART.products.find(p => p.id === id).artistId === artist.id).length, 2);
    assert.equal(w.DASE_ART.products.filter(product => product.artistId === artist.id).length, {irem: 8, beyza: 4, aysegul: 5}[artist.id]);
  }
  for (let index = 0; index < mixedOrder.length; index += 3) {
    const artistIds = mixedOrder.slice(index, index + 3).map(id => w.DASE_ART.products.find(p => p.id === id).artistId);
    assert.equal(new Set(artistIds).size, 3, 'each group of three represents all artists');
  }
  assert.equal(new Set(w.DASE_ART.products.map(p => p.id)).size, 17);
  for (const artist of w.DASE_ART.artists) {
    click(d, `#sanatci-${artist.id} button`);
    assert.equal(d.activeElement.id, 'collection-title');
    assert.equal(d.querySelectorAll('.product-card').length, {irem: 8, beyza: 4, aysegul: 5}[artist.id]);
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
  const filter = d.querySelector('[data-artist-filter="beyza"]');
  filter.focus(); filter.click();
  assert.equal(d.activeElement.dataset.artistFilter, 'beyza');
  click(d, '.product-card button'); click(d, '#browse-collection');
  assert.equal(d.querySelectorAll('.product-card').length, 6);
  assert.deepEqual([...d.querySelectorAll('.product-card')].map(card => card.dataset.productId), mixedOrder);
  for (const link of d.querySelectorAll('#commission-links a')) {
    assert(new URL(link.href).searchParams.get('text').includes(link.textContent));
  }
  for (const lang of ['en', 'tr']) {
    click(d, `[data-lang="${lang}"]`);
    assert(d.querySelector('#preparation-title').textContent.includes(lang === 'en' ? 'Three artists' : 'Üç sanatçı'));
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
    assert.equal(d.querySelectorAll('.artist-profile').length, 3);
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

test('real watercolours and works open to offers: no checkout, correct inquiries and artist links', () => {
  const { dom, w, d, errors } = page('art/index.html', { configure(data) { data.ordersEnabled = true; } });
  for (const language of ['tr', 'en']) {
    click(d, `[data-lang="${language}"]`);
    const notice = d.querySelector('.preparation-notice').textContent;
    for (const name of ['Beyza', 'İrem', 'Ayşegül']) assert(notice.includes(name));
    assert(notice.includes(language === 'tr' ? 'satın alma talebi' : 'purchase request'));
    for (const artistId of ['beyza', 'aysegul']) {
      click(d, `[data-artist-filter="${artistId}"]`);
      assert.equal(d.querySelector('#collection-note').textContent, '');
      const artist = w.DASE_ART.artists.find(a => a.id === artistId);
      for (const product of w.DASE_ART.products.filter(p => p.artistId === artistId)) {
        assert(fs.existsSync(path.join(root, 'art', product.image)));
        click(d, `[data-product-id="${product.id}"] button`);
        assert.equal(d.querySelector('#product-image img').getAttribute('src'), product.image);
        assert(!d.querySelector('#product-image .artist-visual'));
        assert(d.querySelector('#product-add').hidden);
        assert(d.querySelector('#product-payment').hidden);
        assert(!d.querySelector('#product-payment').hasAttribute('href'));
        assert.equal(d.querySelector('#product-instagram').href, artist.instagram);
        assert.equal(d.querySelector('#product-instagram').target, '_blank');
        assert.equal(d.querySelector('#product-visual-note').textContent, '');
        const message = new URL(d.querySelector('#product-whatsapp').href).searchParams.get('text');
        assert(message.includes(product.id));
        assert(message.includes(artist.name));
        const price = d.querySelector('#product-price').textContent;
        const note = d.querySelector('#product-payment-note').textContent;
        assert(!price.includes('NaN'));
        if (artistId === 'aysegul') {
          assert(w.DASEArtData.canOffer(product));
          assert(d.querySelector('#offer-label').textContent.includes(language === 'tr' ? 'Teklif ver' : 'Make an Offer'));
          assert(note.includes(language === 'tr' ? 'güvenli' : 'securely'));
          assert(!d.querySelector('#work-offer').hidden);
          assert(d.querySelector('#product-facts').textContent.includes(product.widthCm + ' × ' + product.heightCm));
          assert.equal(d.querySelector('#product-gallery').children.length, product.images.length + 1);
          for (const src of product.images) assert(fs.existsSync(path.join(root, 'art', src)));
          const amount = d.querySelector('#offer-amount');
          assert.equal(amount.value, '');
          const opened = [];
          w.open = url => opened.push(url);
          assert.equal(amount.min, "1");
          const offers = [123, 7345];
          if (['A01', 'A02'].includes(product.id)) {
            assert(d.querySelector('#product-facts').textContent.includes(language === 'tr' ? 'Tuval' : 'Canvas'));
          }
          for (const value of ['', 0, -1, ...offers]) {
            amount.value = value;
            click(d, '#offer-send');
          }
          assert.equal(opened.length, 2);
          for (const [index, url] of opened.entries()) {
            const body = new URL(url).searchParams.get('text');
            assert(body.includes('#work=' + product.id));
            assert(body.includes(product.name[language]));
            assert(body.includes(offers[index].toLocaleString(language === 'tr' ? 'tr-TR' : 'en-GB')));
          }
        } else {
          assert.equal(product.status, 'in-store');
          const [name, amount] = {
            B01: ['Not in the mood', 7000], B02: ['scorpionfish', 9500],
            B03: ['red betta', 9500], B04: ['blue way', 4500]
          }[product.id];
          const formatted = new Intl.NumberFormat(language === 'tr' ? 'tr-TR' : 'en-GB', {
            style: 'currency', currency: 'TRY'
          }).format(amount);
          assert.equal(product.name[language], name);
          assert.equal(product.priceKurus, amount * 100);
          assert(product.nameConfirmed && product.priceApproved);
          assert(price.includes(formatted));
          assert(message.includes(name) && message.includes(formatted));
          assert(message.includes(language === 'tr' ? 'mevcut mu' : 'still available'));
          assert(!message.includes(language === 'tr' ? 'mozaik' : 'mosaic'));
        }
      }
    }
  }
  assert.equal(errors.length, 0);
  dom.window.close();
});

test('all/available collections preserve artist filters and sold portfolios; unpublished works are excluded from views', () => {
  const { dom, w, d, errors } = page('art/index.html', { configure(data) {
    data.products.find(p => p.id === 'A01').status = 'sold';
    data.products.find(p => p.id === 'A02').publicationStatus = 'draft';
  } });
  click(d, '[data-selection="all"]');
  assert.equal(d.querySelectorAll('.product-card').length, 16);
  assert(d.querySelector('[data-product-id="A01"]'));
  assert(!d.querySelector('[data-product-id="A02"]'));
  click(d, '[data-selection="available"]');
  assert.equal(d.querySelectorAll('.product-card').length, 11);
  assert(!d.querySelector('[data-product-id="A01"]'));
  click(d, '[data-artist-filter="aysegul"]');
  assert.equal(d.querySelectorAll('.product-card').length, 3);
  click(d, '[data-selection="all"]');
  assert.equal(d.querySelectorAll('.product-card').length, 4);
  click(d, '[data-product-id="A01"] button');
  assert(!d.querySelector('#related-products [data-product-id="A02"]'));
  assert(![...d.querySelectorAll('#related-products img')].some(img => img.getAttribute('src') === w.DASE_ART.products.find(p => p.id === 'A02').image));
  assert.equal(w.DASEArtData.getWork('A02'), undefined);
  click(d, '[data-lang="en"]');
  assert.equal(d.querySelector('[data-selection="all"]').getAttribute('aria-pressed'), 'true');
  assert.equal(d.querySelector('[data-artist-filter="aysegul"]').getAttribute('aria-pressed'), 'true');
  assert.equal(errors.length, 0); dom.window.close();
});

test('bilingual sale statuses permit approved WhatsApp requests without enabling payment', () => {
  for (const status of ['coming-soon', 'available', 'reserved', 'sold', 'display-only']) {
    const { dom, w, d, errors } = page('art/index.html', { configure(data) {
      const work = data.products.find(p => p.id === 'A01'); available(work); work.status = status;
    } });
    click(d, '[data-artist-filter="aysegul"]');
    for (const language of ['tr', 'en']) {
      click(d, `[data-lang="${language}"]`);
      click(d, '[data-product-id="A01"] button');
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
        for (const part of ['A01', 'Ayşegül', '450', d.querySelector('#product-title').textContent, 'https://example.test/subdirectory/art/#work=A01']) assert(message.includes(part), part);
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
    const { dom, w, d } = page('art/index.html', { configure(data) { const work = data.products.find(p => p.id === 'A01'); available(work); Object.assign(work, overrides); data.ordersEnabled = true; } });
    const work = w.DASE_ART.products.find(p => p.id === 'A01');
    assert.equal(w.DASEArtData.canRequestPurchase(work), false, JSON.stringify(overrides));
    assert.equal(w.eval('purchasable(window.DASE_ART.products.find(p => p.id === "A01"))'), false);
    assert.equal(w.eval('setQuantity("A01", 1)'), false);
    if (overrides.publicationStatus !== 'draft') {
      click(d, '[data-artist-filter="aysegul"]'); click(d, '[data-product-id="A01"] button');
      assert(d.querySelector('#product-add').hidden); assert(d.querySelector('#product-payment').hidden);
      assert(!d.querySelector('#product-whatsapp').textContent.includes('Satın alma'));
    }
    dom.window.close();
  }
});

test('direct links work on directory, legacy and subdirectory URLs; history and unpublished IDs are safe', () => {
  for (const base of ['https://example.test/art/', 'https://example.test/art/index.html', 'https://example.test/subdirectory/art/']) {
    const { dom, w, d, errors } = page('art/index.html', { url: base + '#work=A01' });
    assert(d.querySelector('#product-dialog').open);
    assert.equal(d.querySelector('#product-code').textContent, 'A01');
    assert.equal(d.querySelector('#product-url').value, new URL('./', base).href + '#work=A01');
    click(d, '#related-products button');
    assert.equal(w.location.hash, '#work=' + d.querySelector('#product-code').textContent);
    w.history.replaceState(null, '', '#work=A03'); w.dispatchEvent(new w.PopStateEvent('popstate'));
    assert.equal(d.querySelector('#product-code').textContent, 'A03');
    d.querySelector('#product-dialog').close(); d.querySelector('#product-dialog').dispatchEvent(new w.Event('close'));
    assert.equal(w.location.hash, '');
    assert.equal(errors.length, 0); dom.window.close();
  }
  for (const id of ['DOES-NOT-EXIST', '%E0%A4%A', 'A01']) {
    const { dom, d } = page('art/index.html', { url: 'https://example.test/art/#work=' + id, configure(data) { data.products.find(p => p.id === 'A01').publicationStatus = 'draft'; } });
    assert(!d.querySelector('#product-dialog').open); dom.window.close();
  }
});

test('unknown artwork facts are hidden; only confirmed metadata and fulfillment options render', () => {
  const { dom, d } = page('art/index.html', { url: 'https://example.test/art/#work=A01' });
  for (const id of ['product-story-section', 'product-approved-price', 'product-size']) assert(d.querySelector('#' + id).hidden, id);
  assert(!d.querySelector('#product-name-note').hidden);
  dom.window.close();
  const filled = page('art/index.html', { url: 'https://example.test/art/#work=A01', configure(data) {
    Object.assign(data.products.find(p => p.id === 'A01'), { nameConfirmed: true, year: 2025, widthCm: 40, heightCm: 60, technique: { tr: 'Test tekniği', en: 'Test technique' }, materials: { tr: 'Test malzeme', en: 'Test material' }, story: { tr: 'Test hikâyesi', en: 'Test story' }, frameStatus: 'unframed', signatureStatus: 'signed', authenticityCertificate: true, fulfillment: { pickup: true, istanbulDelivery: null, turkeyShipping: false, securePackaging: true } });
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
  const { dom, d, w, errors } = page('art/index.html', { url: 'https://example.test/art/#work=A01' });
  click(d, '#product-commission');
  assert.equal(d.querySelector('#commission-artist').value, 'aysegul');
  const form = d.querySelector('#commission-form');
  for (const language of ['tr', 'en']) {
    form.elements.artist.value = 'aysegul';
    click(d, `[data-lang="${language}"]`);
    assert.equal(form.elements.artist.value, 'aysegul');
    Object.assign(form.elements.size, { value: '40 × 60 cm' });
    form.elements.colors.value = 'Yeşil & turuncu'; form.elements.concept.value = 'İstanbul / deniz';
    form.elements.budget.value = '5000 TL'; form.elements.notes.value = '<script>test</script> + özel';
    form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    const request = d.querySelector('#commission-request'); assert(!request.hidden);
    const message = new URL(request.href).searchParams.get('text');
    for (const text of ['Ayşegül', '40 × 60 cm', 'Yeşil & turuncu', 'İstanbul / deniz', '5000 TL', '<script>test</script> + özel']) assert(message.includes(text));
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
  const { dom, w, d } = page('art/index.html', { url: 'https://example.test/subdirectory/art/index.html#work=A01' });
  let copied;
  Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: { writeText: async text => { copied = text; } } });
  click(d, '#product-share'); await new Promise(resolve => setImmediate(resolve));
  assert.equal(copied, 'https://example.test/subdirectory/art/#work=A01');
  assert(d.querySelector('#share-feedback').textContent.includes('kopyalandı'));
  Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: async () => { throw Error('denied'); } } });
  click(d, '#product-share'); await new Promise(resolve => setImmediate(resolve));
  assert.equal(d.activeElement.id, 'product-url');
  assert.equal(d.querySelector('#product-url').value, copied);
  assert(d.querySelector('#share-feedback').textContent.includes('kopyalayabilirsin'));
  dom.window.close();
});

test('Ayşegül: fixed prices and manually reviewed offers in both languages', () => {
  const { dom, w, d, errors } = page('art/index.html');
  const prices = { A01: 12500, A02: 9500, A03: 7000, A04: 6500, A05: 7000 };
  const works = w.DASE_ART.products.filter(work => work.artistId === 'aysegul');
  assert.equal(works.reduce((total, work) => total + work.priceKurus, 0), 4250000);
  for (const language of ['tr', 'en']) {
    click(d, `[data-lang="${language}"]`);
    click(d, '[data-artist-filter="aysegul"]');
    const money = new Intl.NumberFormat(language === 'tr' ? 'tr-TR' : 'en-GB', { style: 'currency', currency: 'TRY' });
    for (const work of works) {
      const sale = prices[work.id];
      const selector = `[data-product-id="${work.id}"]`;
      click(d, selector + ' button');
      for (const container of [selector, '#product-price']) {
        const primary = d.querySelector(container + ' .sale-price');
        assert(primary.textContent.includes(money.format(sale)));
        assert.equal(primary.parentElement.textContent, primary.textContent);
      }
      const request = d.querySelector('#product-whatsapp');
      assert.equal(request.textContent, language === 'tr' ? 'Satın alma talebi' : 'Purchase Request');
      assert(!request.hidden && !d.querySelector('#work-offer').hidden);
      const url = new URL(request.href);
      assert.equal(url.hostname, 'wa.me');
      const body = url.searchParams.get('text');
      assert(body.includes(money.format(sale)));
      assert(body.includes(work.name[language]) && body.includes('#work=' + work.id));
      assert(!w.DASEArtData.canRequestPurchase({ ...work, priceApproved: false }));
      assert(!w.DASEArtData.canRequestPurchase({ ...work, stock: 0 }));
    }
  }
  assert.equal(errors.length, 0);
  dom.window.close();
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
  click(d, '#more');
  assert.equal(d.querySelectorAll('article').length, Math.min(48, books.length));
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
