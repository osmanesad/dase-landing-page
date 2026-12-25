(() => {
  const {updated} = window.DASE_BOOKS;
  const books = window.DASEBookData?.books || window.DASE_BOOKS.books;
  const get = id => document.getElementById(id);
  const query = get('query'), category = get('category'), stock = get('stock');
  const shelf = get('shelf');
  const pageSize = 24;
  let currentPage = 1;
  let renderedSearch = location.search;
  const publisher = get('publisher'), sort = get('sort'), arrivals = get('arrivals');
  const recent = book => window.DASEBookData?.recent(book) || false;
  const categories = [...new Set(books.map(b => b.category))].sort((a,b) => a.localeCompare(b,'tr'));
  const translations = {
    'Dünya Edebiyatı':'World literature', 'Türkçe Edebiyat':'Literature in Turkish',
    'Sanat, Fotoğraf ve Tasarım':'Art, photography and design', 'Çocuk ve İlk Gençlik':'Children and teens',
    'Düşünce, Tarih ve Bilim':'Thought, history and science', 'İstanbul ve Kent':'Istanbul and urban life',
    'Psikoloji ve Yaşam':'Psychology and life', 'Kahve, Mutfak ve İçecek':'Coffee, food and drink',
    'İngilizce Edebiyat':'Literature in English', 'Çizgi Roman ve Grafik':'Comics and graphic novels',
    'Bilimkurgu ve Fantastik':'Science fiction and fantasy', 'Şiir':'Poetry', 'Polisiye ve Gerilim':'Crime and thrillers'
  };
  let en = false, results;
  try { en = localStorage.getItem('dase-language') === 'en'; } catch {}
  const translate = name => en ? translations[name] || name : name;
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]/g,'');
  const search = books.map(b => normalize([b.title,b.author,b.publisher,b.isbn].join(' ')));
  const price = new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2});
  const dialog = get('book-dialog');
  let activeBook = null, opener = null, modalPushed = false;
  function fillBook() {
    if(!activeBook) return;
    const book=activeBook;
    get('book-title').textContent=book.title;
    get('book-author').textContent=book.author;
    get('book-close').setAttribute('aria-label',en?'Close':'Kapat');
    get('book-price').textContent=new Intl.NumberFormat(en?'en-GB':'tr-TR',{style:'currency',currency:'TRY'}).format(book.price);
    get('book-stock').textContent=book.stock?(en?book.stock+' in stock':book.stock+' adet stokta'):(en?'Sold out':'Tükendi');
    get('book-stock').classList.toggle('sold',!book.stock);
    const excerpt=book.descriptionExcerpt;
    get('book-description').textContent=window.DASEBookData.localized(book.description,en)
      || (excerpt?'“'+excerpt+(book.excerptTruncated?'…':'')+'”':'');
    get('book-description').hidden=!get('book-description').textContent;
    get('book-excerpt-note').hidden=!excerpt;
    get('book-excerpt-note').textContent=en?'Short excerpt from the book description.':'Tanıtım metninden kısa alıntı.';
    const facts=get('book-facts');facts.replaceChildren();
    for(const [key,tr,english] of [['publisher','Yayınevi','Publisher'],['isbn','ISBN','ISBN'],['pageCount','Sayfa sayısı','Pages'],['language','Dil','Language'],['category','Kategori','Category']]) {
      if(!book[key])continue;
      const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=en?english:tr;
      let value=book[key];
      if(key==='language') {try{value=new Intl.DisplayNames([en?'en':'tr'],{type:'language'}).of(value);}catch{}}
      if(key==='category')value=translate(value);
      dd.textContent=value;facts.append(dt,dd);
    }
    get('book-date').textContent=(en?'Stock as of ':'Stok tarihi ')+new Date(updated+'T12:00').toLocaleDateString(en?'en-GB':'tr-TR',{dateStyle:'long'});
    get('book-notice').textContent=en?'Available in store at DASE.':'Satış yalnızca DASE’de, dükkânda.';
  }
  function openBook(book, trigger, push = true) {
    activeBook=book;opener=trigger||document.activeElement;
    fillBook();
    const image=get('book-image'),fallback=get('book-cover-fallback');
    fallback.textContent=book.title;fallback.hidden=!!book.cover;
    image.hidden=!book.cover;image.alt=book.title;
    image.onerror=()=>{image.hidden=true;fallback.hidden=false;};
    if(book.cover)image.src=book.cover;else image.removeAttribute('src');
    if(!dialog.open)dialog.showModal();
    document.body.classList.add('book-modal-open');dialog.scrollTop=0;
    get('book-title').focus({preventScroll:true});
    if(push){history.pushState({daseBook:book.isbn},'',location.pathname+location.search+'#book='+book.isbn);modalPushed=true;}
  }
  function closeBook(navigate = true) {
    if(!dialog.open)return;
    const back=navigate&&modalPushed;modalPushed=false;
    dialog.close();activeBook=null;document.body.classList.remove('book-modal-open');
    opener?.focus({preventScroll:true});
    if(back)history.back();
    else if(navigate)history.replaceState(null,'',location.pathname+location.search);
  }
  function syncBook() {
    const match=/^#book=(\d{13})$/.exec(location.hash);
    const book=match&&books.find(b=>b.isbn===match[1]);
    if(book){if(activeBook?.isbn!==book.isbn)openBook(book,null,false);modalPushed=history.state?.daseBook===book.isbn;}
    else closeBook(false);
  }
  get('book-close').onclick=()=>closeBook();
  dialog.addEventListener('cancel',event=>{event.preventDefault();closeBook();});
  let outside=false;
  const isOutside=event=>{const r=dialog.getBoundingClientRect();return event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom;};
  dialog.addEventListener('pointerdown',event=>{outside=event.target===dialog&&isOutside(event);});
  dialog.addEventListener('click',event=>{if(outside&&event.target===dialog&&isOutside(event))closeBook();outside=false;});
  function pageUrl(number) {
    const params = new URLSearchParams();
    for (const [key,value] of [['q',query.value],['category',category.value],['publisher',publisher.value],['sort',sort.value === 'title' ? '' : sort.value]]) if(value) params.set(key,value);
    if(stock.checked) params.set('stock','1');
    if(arrivals.checked) params.set('new','1');
    if(number>1) params.set('page',number);
    return params.size ? '?' + params : location.pathname;
  }
  function drawPage() {
    const total = Math.max(1,Math.ceil(results.length/pageSize));
    currentPage = Math.max(1,Math.min(total,currentPage));
    shelf.replaceChildren();
    const start = (currentPage-1)*pageSize;
    const page = results.slice(start,start+pageSize);
    for (const book of page) {
      const card = document.querySelector('template').content.firstElementChild.cloneNode(true);
      const field = selector => card.querySelector(selector);
      field('.book-link').href = book.isbn + '/';
      field('.book-link').setAttribute('aria-haspopup','dialog');
      field('.book-link').addEventListener('click',event=>{
        if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
        event.preventDefault();openBook(book,event.currentTarget);
      });
      field('.cover span').textContent = field('h2').textContent = book.title;
      field('.cover').setAttribute('aria-hidden','true');
      if (book.cover) {
        const img = new Image();
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.width = 240;
        img.height = 360;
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
    get('page-summary').textContent = results.length ? `${start+1}–${start+page.length} / ${results.length} ${en?'books':'kitap'}` : '';
    const navigation = get('pagination');
    navigation.replaceChildren();
    navigation.hidden = total <= 1;
    navigation.setAttribute('aria-label',en?'Book pages':'Kitap sayfaları');
    function link(number,label,current=false) {
      const a = document.createElement('a');
      a.href = pageUrl(number); a.textContent = label;
      a.setAttribute('aria-label', current ? (en?'Current page ':'Geçerli sayfa ')+number : (en?'Go to page ':'Sayfaya git ')+number);
      if(current) a.setAttribute('aria-current','page');
      a.onclick = event => {
        if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey) return;
        event.preventDefault(); currentPage=number;
        history.pushState(null,'',pageUrl(number)); drawPage();
        renderedSearch=location.search;
        get('count').scrollIntoView({block:'start'}); get('count').focus({preventScroll:true});
      };
      navigation.append(a);
    }
    if(currentPage>1) link(currentPage-1,en?'← Previous':'← Önceki');
    const numbers=[...new Set([1,currentPage-1,currentPage,currentPage+1,total])].filter(n=>n>=1&&n<=total).sort((a,b)=>a-b);
    numbers.forEach((n,i)=>{if(i&&n-numbers[i-1]>1){const gap=document.createElement('span');gap.textContent='…';navigation.append(gap);}link(n,String(n),n===currentPage);});
    if(currentPage<total) link(currentPage+1,en?'Next →':'Sonraki →');
  }
  function filter(resetPage = true, updateUrl = true) {
    if(resetPage) currentPage=1;
    const terms = query.value.split(/\s+/).map(normalize);
    results = books.filter((b,i) => (!category.value || category.value === b.category)
      && (!publisher.value || publisher.value === b.publisher)
      && (!arrivals.checked || recent(b))
      && (!stock.checked || b.stock) && terms.every(term => search[i].includes(term)));
    results.sort((a,b) => (sort.value === 'price-asc' ? a.price - b.price
      : sort.value === 'price-desc' ? b.price - a.price : 0)
      || a.title.localeCompare(b.title,en?'en':'tr') || a.isbn.localeCompare(b.isbn));
    get('arrival-note').hidden = !arrivals.checked;
    get('arrival-note').textContent = en ? 'Received in the last 30 days. Books without a confirmed arrival date are excluded.'
      : 'Son 30 günde gelen kitaplar. Geliş tarihi doğrulanmamış kitaplar bu filtreye dahil değildir.';
    get('count').textContent = results.length ? results.length + (en ? ' books' : ' kitap')
      : (en ? 'No matches. Try clearing the filters.' : 'Kitap bulunamadı. Filtreleri temizlemeyi dene.');
    drawPage();
    if(updateUrl) history.replaceState(null,'',pageUrl(currentPage));
    renderedSearch=location.search;
  }
  function render() {
    document.documentElement.lang = en ? 'en' : 'tr';
    document.title = en ? 'Books · DASE Coffee' : 'Kitaplar · DASE Coffee';
    document.querySelector('h1').firstChild.data = en ? 'books' : 'kitaplar';
    for(const button of document.querySelectorAll('[data-books-lang]')) button.setAttribute('aria-pressed',String(button.dataset.booksLang===(en?'en':'tr')));
    get('notice').textContent = en ? 'Available in store only.' : 'Satış şimdilik yalnızca dükkânda.';
    get('visit').textContent = en ? 'Visit' : 'Ziyaret';
    for(const a of document.querySelectorAll('[data-nav]')) a.textContent = (en ? {home:'Home',coffee:'Coffee',books:'Books',art:'Art',workshops:'Workshops',visit:'Visit'} : {home:'Ana sayfa',coffee:'Kahve',books:'Kitaplar',art:'Sanat',workshops:'Workshop',visit:'Ziyaret'})[a.dataset.nav];
    get('filter-jump').textContent=en?'Back to filters ↑':'Filtrelere dön ↑';
    get('date').textContent = (en ? 'Stock as of ' : 'Stok tarihi ') + new Date(updated+'T12:00').toLocaleDateString(en?'en-GB':'tr-TR',{dateStyle:'long'});
    get('only').textContent = en ? 'In stock' : 'Stoktakiler';
    get('new-label').textContent = en ? 'New arrivals' : 'Yeni gelenler';
    sort.setAttribute('aria-label', en ? 'Sort by' : 'Sıralama');
    for (const [i,label] of (en ? ['Title · A–Z','Price · low to high','Price · high to low']
      : ['Kitap adı · A–Z','Fiyat · artan','Fiyat · azalan']).entries()) sort.options[i].textContent = label;
    publisher.setAttribute('aria-label',en ? 'Publisher' : 'Yayınevi');
    const selectedPublisher = publisher.value;
    publisher.replaceChildren(new Option(en ? 'All publishers' : 'Tüm yayınevleri',''));
    for (const p of [...new Set(books.map(b=>b.publisher).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'))) publisher.add(new Option(p,p));
    publisher.value = selectedPublisher;
    get('clear').textContent = en ? 'Clear' : 'Temizle';
    query.placeholder = en ? 'Title, author, publisher or barcode' : 'Kitap, yazar, yayınevi veya barkod';
    query.setAttribute('aria-label',query.placeholder);
    category.setAttribute('aria-label',en ? 'Category' : 'Kategori');
    const selected = category.value;
    category.replaceChildren(new Option(en ? 'All categories' : 'Tüm kategoriler',''));
    for (const c of categories) category.add(new Option(translate(c)+' ('+books.filter(b=>b.category===c).length+')',c));
    category.value = selected;
    filter(false,false);
    fillBook();
  }
  function restore() {
    const params=new URLSearchParams(location.search);
    query.value=params.get('q')||''; category.value=params.get('category')||''; publisher.value=params.get('publisher')||'';
    sort.value=['price-asc','price-desc'].includes(params.get('sort'))?params.get('sort'):'title';
    stock.checked=params.get('stock')==='1';arrivals.checked=params.get('new')==='1';
    const number=Number(params.get('page'));currentPage=Number.isSafeInteger(number)&&number>0?number:1;
    filter(false,false);
  }
  for(const button of document.querySelectorAll('[data-books-lang]')) button.onclick = () => {
    en = button.dataset.booksLang==='en';
    try { localStorage.setItem('dase-language',en?'en':'tr'); } catch {}
    render();
  };
  const form = document.querySelector('form');
  form.oninput = () => filter();
  form.onsubmit = event => event.preventDefault();
  form.onreset = event => {
    event.preventDefault();
    query.value = category.value = publisher.value = '';
    sort.value = 'title';
    stock.checked = arrivals.checked = false;
    filter();
  };
  render();
  restore();
  syncBook();
  window.addEventListener('popstate',()=>{if(location.search!==renderedSearch)restore();syncBook();});
  window.addEventListener('hashchange',syncBook);
})();
