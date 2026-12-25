(() => {
  const isbn = document.body.dataset.isbn;
  const book = window.DASEBookData.books.find(b => b.isbn === isbn);
  if (!book) return;
  const get = id => document.getElementById(id);
  let en = false;
  try { en = localStorage.getItem('dase-language') === 'en'; } catch {}
  const fieldNames = { author: ['Yazar','Author'], publisher: ['Yayınevi','Publisher'], isbn: ['ISBN','ISBN'],
    pageCount: ['Sayfa sayısı','Pages'], language: ['Dil','Language'], category: ['Kategori','Category'] };
  function render() {
    const lang = en ? 'en' : 'tr';
    document.documentElement.lang = lang;
    document.title = book.title + ' · DASE Coffee';
    for(const button of document.querySelectorAll('[data-books-lang]')) button.setAttribute('aria-pressed',String(button.dataset.booksLang===(en?'en':'tr')));
    get('back').textContent = en ? '← Back to books' : '← Kitaplara dön';
    get('visit').textContent = en ? 'Visit' : 'Ziyaret';
    for(const a of document.querySelectorAll('[data-nav]')) a.textContent = (en ? {home:'Home',coffee:'Coffee',books:'Books',art:'Art',workshops:'Workshops',visit:'Visit'} : {home:'Ana sayfa',coffee:'Kahve',books:'Kitaplar',art:'Sanat',workshops:'Workshop',visit:'Ziyaret'})[a.dataset.nav];
    get('detail-notice').textContent = en ? 'Browse and buy this book in store at DASE.' : 'Bu kitabı DASE’de inceleyebilir ve satın alabilirsin.';
    get('detail-price').textContent = new Intl.NumberFormat(en ? 'en-GB' : 'tr-TR', {style:'currency', currency:'TRY',maximumFractionDigits:2}).format(book.price);
    get('detail-stock').textContent = book.stock ? (en ? book.stock + ' in stock' : book.stock + ' adet stokta') : (en ? 'Sold out' : 'Tükendi');
    get('detail-date').textContent = (en ? 'Stock as of ' : 'Stok tarihi ') + new Date(window.DASE_BOOKS.updated + 'T12:00').toLocaleDateString(en?'en-GB':'tr-TR',{dateStyle:'long'});
    const excerpt = book.descriptionExcerpt;
    get('detail-description').textContent = window.DASEBookData.localized(book.description,en)
      || (excerpt ? '“' + excerpt + (book.excerptTruncated ? '…' : '') + '”' : '')
      || '';
    get('detail-description').hidden = !get('detail-description').textContent;
    get('excerpt-note').textContent = en ? 'Short excerpt from the edition record, in its original language.' : 'Baskı kaydındaki açıklamadan, özgün dilinde kısa alıntı.';
    get('detail-category').textContent = window.DASEBookData.categoryLabel(book.category,en);
    document.querySelector('.detail-nav').setAttribute('aria-label', en ? 'Book catalog' : 'Kitap kataloğu');
    for (const [key, labels] of Object.entries(fieldNames)) {
      const label = document.querySelector('[data-field="' + key + '"]');
      if (label) label.textContent = labels[en ? 1 : 0];
    }
    const language = get('detail-language');
    if (language && book.language) {
      try { language.textContent = new Intl.DisplayNames([lang],{type:'language'}).of(book.language); } catch { language.textContent = book.language; }
    }
    const sources = get('sources-label');
    if (sources) sources.textContent = en ? 'Edition sources' : 'Baskı kaynakları';
  }
  try {
    const search = sessionStorage.getItem('dase-books-return');
    if(search && search.startsWith('?')) get('back').href = '../' + new URLSearchParams(search).toString().replace(/^/,'?');
  } catch {}
  for(const button of document.querySelectorAll('[data-books-lang]')) button.onclick = () => { en = button.dataset.booksLang==='en'; try { localStorage.setItem('dase-language',en?'en':'tr'); } catch {} render(); };
  const image = get('detail-image');
  if (image) {
    image.onerror = () => { image.hidden = true; get('cover-fallback').hidden = false; };
    // A cached/fast failure can happen before deferred scripts attach handlers.
    if (image.complete && !image.naturalWidth) image.onerror();
  }
  render();
})();
