(() => {
  const {books, updated} = window.DASE_BOOKS;
  const get = id => document.getElementById(id);
  const query = get('query'), category = get('category'), stock = get('stock');
  const shelf = get('shelf'), more = get('more');
  const categories = [...new Set(books.map(b => b.category))].sort((a,b) => a.localeCompare(b,'tr'));
  const translations = {
    'Dünya Edebiyatı':'World literature', 'Türkçe Edebiyat':'Literature in Turkish',
    'Sanat, Fotoğraf ve Tasarım':'Art, photography and design', 'Çocuk ve İlk Gençlik':'Children and teens',
    'Düşünce, Tarih ve Bilim':'Thought, history and science', 'İstanbul ve Kent':'Istanbul and urban life',
    'Psikoloji ve Yaşam':'Psychology and life', 'Kahve, Mutfak ve İçecek':'Coffee, food and drink',
    'İngilizce Edebiyat':'Literature in English', 'Çizgi Roman ve Grafik':'Comics and graphic novels',
    'Bilimkurgu ve Fantastik':'Science fiction and fantasy', 'Şiir':'Poetry', 'Polisiye ve Gerilim':'Crime and thrillers'
  };
  let en = false, results, shown;
  try { en = localStorage.getItem('dase-language') === 'en'; } catch {}
  const translate = name => en ? translations[name] || name : name;
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]/g,'');
  const search = books.map(b => normalize([b.title,b.author,b.publisher,b.isbn].join(' ')));
  const price = new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2});
  function appendPage() {
    const page = results.slice(shown, shown + 24);
    for (const book of page) {
      const card = document.querySelector('template').content.firstElementChild.cloneNode(true);
      const field = selector => card.querySelector(selector);
      field('.cover span').textContent = field('h2').textContent = book.title;
      field('.cover').setAttribute('aria-hidden','true');
      if (book.cover) {
        const img = new Image();
        img.alt = '';
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.onload = () => { field('.cover span').hidden = true; };
        img.onerror = () => img.remove();
        img.src = book.cover;
        field('.cover').append(img);
      }
      field('.category').textContent = translate(book.category);
      field('.author').textContent = book.author;
      field('.publisher').textContent = book.publisher;
      field('.isbn').textContent = 'ISBN ' + book.isbn;
      field('strong').textContent = price.format(book.price) + ' ₺';
      field('footer span').textContent = book.stock ? (en ? book.stock + ' in stock' : book.stock + ' adet') : (en ? 'Sold out' : 'Tükendi');
      field('footer span').classList.toggle('sold', !book.stock);
      shelf.append(card);
    }
    shown += page.length;
    more.hidden = shown >= results.length;
  }
  function filter() {
    const terms = query.value.split(/\s+/).map(normalize);
    results = books.filter((b,i) => (!category.value || category.value === b.category)
      && (!stock.checked || b.stock) && terms.every(term => search[i].includes(term)));
    get('count').textContent = results.length ? results.length + (en ? ' books' : ' kitap')
      : (en ? 'No matches. Try clearing the filters.' : 'Kitap bulunamadı. Filtreleri temizlemeyi dene.');
    shown = 0;
    shelf.replaceChildren();
    appendPage();
  }
  function render() {
    document.documentElement.lang = en ? 'en' : 'tr';
    document.title = en ? 'Books · DASE Coffee' : 'Kitaplar · DASE Coffee';
    document.querySelector('h1').firstChild.data = en ? 'books' : 'kitaplar';
    get('language').textContent = en ? 'TR' : 'EN';
    get('notice').textContent = en ? 'Available in store only.' : 'Satış şimdilik yalnızca dükkânda.';
    get('visit').textContent = en ? 'VISIT US ↗' : 'DÜKKÂNA GEL ↗';
    get('date').textContent = (en ? 'Stock as of ' : 'Stok tarihi ') + new Date(updated+'T12:00').toLocaleDateString(en?'en-GB':'tr-TR',{dateStyle:'long'});
    get('only').textContent = en ? 'In stock' : 'Stoktakiler';
    get('clear').textContent = en ? 'Clear' : 'Temizle';
    more.textContent = en ? 'Show more ↓' : 'Daha fazla göster ↓';
    query.placeholder = en ? 'Title, author, publisher or barcode' : 'Kitap, yazar, yayınevi veya barkod';
    query.setAttribute('aria-label',query.placeholder);
    category.setAttribute('aria-label',en ? 'Category' : 'Kategori');
    const selected = category.value;
    category.replaceChildren(new Option(en ? 'All categories' : 'Tüm kategoriler',''));
    for (const c of categories) category.add(new Option(translate(c)+' ('+books.filter(b=>b.category===c).length+')',c));
    category.value = selected;
    filter();
  }
  get('language').onclick = () => {
    en = !en;
    try { localStorage.setItem('dase-language',en?'en':'tr'); } catch {}
    render();
  };
  more.onclick = appendPage;
  const form = document.querySelector('form');
  form.oninput = filter;
  form.onsubmit = event => event.preventDefault();
  form.onreset = () => queueMicrotask(filter);
  render();
})();
