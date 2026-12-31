/* Public catalog contract. No purchasing, customer or management data belongs here. */
(() => {
  const fields = ['title','isbn','author','publisher','category','cover','price','stock'];
  const extra = ['description','descriptionExcerpt','excerptSource','excerptTruncated','pageCount','language','addedAt','sources'];
  const metadata = window.DASE_BOOK_METADATA || {};
  const books = window.DASE_BOOKS.books.map(row => {
    const book = Object.fromEntries(fields.map(key => [key, row[key]]));
    const info = metadata[row.isbn] || {};
    for (const key of extra) if (info[key] != null) book[key] = info[key];
    if (!book.cover && /^covers\/[\w.-]+\.webp$/.test(info.cover || '')) book.cover = info.cover;
    return book;
  });
  const text = value => typeof value === 'string' ? value : '';
  const localized = (value, en) => typeof value === 'string' ? value : text(value?.[en ? 'en' : 'tr']);
  const categories = {'Dünya Edebiyatı':'World literature','Türkçe Edebiyat':'Literature in Turkish',
    'Sanat, Fotoğraf ve Tasarım':'Art, photography and design','Çocuk ve İlk Gençlik':'Children and teens',
    'Düşünce, Tarih ve Bilim':'Thought, history and science','İstanbul ve Kent':'Istanbul and urban life',
    'Psikoloji ve Yaşam':'Psychology and life','Kahve, Mutfak ve İçecek':'Coffee, food and drink',
    'İngilizce Edebiyat':'Literature in English','Çizgi Roman ve Grafik':'Comics and graphic novels',
    'Bilimkurgu ve Fantastik':'Science fiction and fantasy','Şiir':'Poetry','Polisiye ve Gerilim':'Crime and thrillers'};
  const categoryLabel = (value,en) => en ? categories[value] || value : value;
  const recent = (book, now = new Date()) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(book.addedAt || '')) return false;
    const arrival = new Date(book.addedAt + 'T00:00:00Z');
    if (!Number.isFinite(arrival.getTime()) || arrival.toISOString().slice(0,10) !== book.addedAt) return false;
    const age = now.getTime() - arrival.getTime();
    return age >= 0 && age < 30 * 86400000;
  };
  window.DASEBookData = Object.freeze({ books, localized, recent, categoryLabel, ordersEnabled: false });
})();
