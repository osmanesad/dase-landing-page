"""Generate crawlable ISBN pages and public metadata; no private fields exported.

Run after every stock import or metadata change: python scripts/build_books.py
"""
import json
from html import escape
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
BOOKS = ROOT / 'public/books'
DATA = ROOT / 'data/books'
ORIGIN = 'https://dasecoffee.co'
PUBLIC_META = ('description', 'descriptionExcerpt', 'excerptSource', 'excerptTruncated', 'pageCount', 'language', 'addedAt', 'sources', 'cover')


def load_inventory():
    return json.loads((BOOKS / 'inventory.js').read_text(encoding='utf8').split('=', 1)[1].strip().rstrip(';'))


def public_metadata(metadata):
    result = {}
    for isbn, info in metadata.items():
        if not (isbn.isdigit() and len(isbn) == 13):
            continue
        item = {key: info[key] for key in PUBLIC_META if info.get(key)}
        if 'sources' in item:
            item['sources'] = [url for url in item['sources'] if urlparse(url).scheme == 'https' and urlparse(url).netloc]
        if 'cover' in item and not (item['cover'].startswith('covers/') and '..' not in item['cover'] and item['cover'].endswith('.webp')):
            del item['cover']
        result[isbn] = item
    return result


def build():
    inventory = load_inventory()
    raw = json.loads((DATA / 'metadata.json').read_text(encoding='utf8'))
    # Conflicting provider facts stay unpublished until explicitly verified in
    # curated.json. Keeping both source records is not a resolution.
    for info in raw.values():
        for conflict in info.get('reviewNotes', []):
            if conflict.get('field') in ('pageCount','language'):
                info.pop(conflict['field'], None)
    excerpts_path = DATA / 'excerpts.json'
    excerpts = json.loads(excerpts_path.read_text(encoding='utf8')) if excerpts_path.exists() else {}
    for isbn, info in excerpts.items():
        original = raw.get(isbn, {})
        raw[isbn] = {**original, **info, 'sources':list(dict.fromkeys(original.get('sources', []) + [info['excerptSource']]))}
    curated_path = DATA / 'curated.json'
    curated = json.loads(curated_path.read_text(encoding='utf8')) if curated_path.exists() else {}
    for isbn, info in curated.items():
        original = raw.get(isbn, {})
        raw[isbn] = {**original, **info, 'sources': list(dict.fromkeys(original.get('sources', []) + info.get('sources', [])))}
        for field in info.get('omitFields', []):
            raw[isbn].pop(field, None)
        if info.get('description'):
            for field in ('descriptionExcerpt','excerptSource','excerptTruncated'):
                raw[isbn].pop(field, None)
    metadata = public_metadata(raw)
    # Escape HTML-sensitive characters so data is safe in script and JSON-LD contexts.
    safe_json = lambda value: json.dumps(value, ensure_ascii=False).replace('<', '\\u003c').replace('>', '\\u003e').replace('&', '\\u0026')
    (BOOKS / 'metadata.js').write_text('window.DASE_BOOK_METADATA = ' + safe_json(metadata) + ';\n', encoding='utf8')
    urls = [ORIGIN + '/books/']
    for row in inventory['books']:
        book = {**row, **metadata.get(row['isbn'], {})}
        isbn, title = book['isbn'], book['title']
        if not (len(isbn) == 13 and isbn.isdigit()):
            raise ValueError('Invalid ISBN: ' + isbn)
        url = ORIGIN + '/books/' + isbn + '/'
        urls.append(url)
        description = book.get('description', {})
        description = description.get('tr', '') if isinstance(description, dict) else description
        excerpt = book.get('descriptionExcerpt', '')
        display_description = description or ('“' + excerpt + ('…' if book.get('excerptTruncated') else '') + '”' if excerpt else '')
        seo = description or f"{title} — {book['author']}. {book['publisher']}. ISBN {isbn}. DASE Coffee kitap seçkisi; fiyat ve mağaza stok bilgisi."
        schema = {'@context': 'https://schema.org', '@type': ['Book', 'Product'], '@id': url + '#book', 'url': url,
                  'name': title, 'isbn': isbn, 'sku': isbn, 'description': seo}
        if book.get('author'):
            schema['author'] = {'@type': 'Person', 'name': book['author']}
        if book.get('publisher'):
            schema['publisher'] = {'@type': 'Organization', 'name': book['publisher']}
        if book.get('pageCount'):
            schema['numberOfPages'] = book['pageCount']
        if book.get('language'):
            schema['inLanguage'] = book['language']
        # This is an in-store offer, not a web checkout.
        schema['offers'] = {'@type': 'Offer', 'url': url, 'price': book['price'], 'priceCurrency': 'TRY',
                            'availability': 'https://schema.org/InStock' if book['stock'] else 'https://schema.org/OutOfStock',
                            'availableAtOrFrom': {'@type': 'Place', 'name': 'DASE Coffee', 'url': ORIGIN + '/#visit'}}
        cover = book.get('cover')
        if cover:
            schema['image'] = ORIGIN + '/books/' + cover
        e = lambda value: escape(str(value), quote=True)
        fields = [('author', 'Yazar'), ('publisher', 'Yayınevi'), ('isbn', 'ISBN'), ('pageCount', 'Sayfa sayısı'), ('language', 'Dil'), ('category', 'Kategori')]
        details = ''.join(f'<dt data-field="{key}">{label}</dt><dd id="detail-{key}">{e(book[key])}</dd>' for key, label in fields if book.get(key))
        image = f'<img id="detail-image" src="../{e(cover)}" alt="{e(title)} — kapak" width="480" height="720" decoding="async" fetchpriority="high">' if cover else ''
        fallback = f'<p id="cover-fallback" {"hidden" if cover else ""}>{e(title)}</p>'
        status = f"{book['stock']} adet stokta" if book['stock'] else 'Tükendi'
        # Details need only their own public record, not all 445 catalog entries.
        public_row = {key: row[key] for key in ('title','isbn','stock','price','category','author','publisher','cover')}
        page_inventory = {'updated':inventory['updated'],'books':[public_row]}
        page_metadata = {isbn:metadata.get(isbn,{})}
        html = f'''<!doctype html>
<html lang="tr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)} · DASE Coffee</title>
<meta name="description" content="{e(seo[:300])}"><link rel="canonical" href="{url}">
<meta property="og:type" content="book"><meta property="og:title" content="{e(title)} · DASE Coffee">
<meta property="og:description" content="{e(seo[:300])}"><meta property="og:url" content="{url}">
{f'<meta property="og:image" content="{ORIGIN}/books/{e(cover)}">' if cover else ''}
<link rel="icon" href="../../assets/favicon.png"><link rel="stylesheet" href="../books.css">
<link rel="stylesheet" href="../../assets/warmth.css">
<script type="application/ld+json">{safe_json(schema)}</script>
<script>window.DASE_BOOKS={safe_json(page_inventory)};window.DASE_BOOK_METADATA={safe_json(page_metadata)};</script>
<script defer src="../data.js"></script><script defer src="../detail.js"></script>
</head><body class="books-page" data-isbn="{isbn}">
<header><a href="../../" class="brand">dase <small>coffee</small></a>
<nav class="site-nav" aria-label="Ana menü"><a href="../../" data-nav="home">Ana sayfa</a><a href="../../#coffee" data-nav="coffee">Kahve</a><a href="../" data-nav="books" aria-current="page">Kitaplar</a><a href="../../art/" data-nav="art">Sanat</a><a href="../../#visit" id="visit">Ziyaret</a></nav>
<div class="lang" role="group" aria-label="Dil seçimi"><button id="language-tr" type="button" data-books-lang="tr" aria-pressed="true">TR</button><span aria-hidden="true">/</span><button id="language" type="button" data-books-lang="en" aria-pressed="false">EN</button></div></header>
<main class="detail-main"><nav class="detail-nav" aria-label="Kitap kataloğu"><a href="../" id="back">← Kitaplara dön</a></nav>
<div class="book-detail"><div class="detail-cover">{image}{fallback}</div>
<div class="detail-info"><h1>{e(title)}</h1><p class="detail-author">{e(book['author'])}</p>
<div class="detail-purchase"><p id="detail-price" class="detail-price">{e(book['price'])} ₺</p><p id="detail-stock" class="detail-stock">{status}</p></div>
<p id="detail-description" class="detail-description" {'' if display_description else 'hidden'}>{e(display_description)}</p>
<small id="excerpt-note" {'' if excerpt else 'hidden'}>Baskı kaydındaki açıklamadan kısa alıntı.</small>
<dl>{details}</dl>
<small id="detail-date">Stok tarihi {e(inventory['updated'])}</small>
<p id="detail-notice" class="detail-notice">Bu kitabı DASE’de inceleyebilir ve satın alabilirsin.</p></div></div></main>
<footer class="site-footer"><a class="brand" href="../../">dase <small>coffee</small></a><nav class="footer-nav" aria-label="DASE"><a href="../../" data-nav="home">Ana sayfa</a><a href="../../art/" data-nav="art">Sanat</a><a href="../../#visit" data-nav="visit">Ziyaret</a></nav></footer>
</body></html>'''
        folder = BOOKS / isbn
        folder.mkdir(exist_ok=True)
        (folder / 'index.html').write_text(html, encoding='utf8')
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join('<url><loc>' + escape(url) + '</loc></url>' for url in urls) + '\n</urlset>\n'
    (BOOKS / 'sitemap.xml').write_text(sitemap, encoding='utf8')
    catalog = [{**row, **metadata.get(row['isbn'], {})} for row in inventory['books']]
    missing = {field:[book['isbn'] for book in catalog if not book.get(field)]
               for field in ('cover','pageCount','language')}
    missing['description'] = [book['isbn'] for book in catalog if not (book.get('description') or book.get('descriptionExcerpt'))]
    audit = {'inventoryUpdated':inventory['updated'], 'titles':len(catalog),
             'physicalStock':sum(book['stock'] for book in catalog),
             'inStockTitles':sum(book['stock']>0 for book in catalog),
             'categories':len({book['category'] for book in catalog}),
             'availableMetadata':{field:len(catalog)-len(ids) for field,ids in missing.items()},
             'missingMetadata':missing}
    (ROOT/'docs/BOOKS-DATA-AUDIT.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(f"Generated {len(urls) - 1} ISBN pages and books/sitemap.xml")
    print('Verified metadata:',audit['availableMetadata'])


if __name__ == '__main__':
    build()
