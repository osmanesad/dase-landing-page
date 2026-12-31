"""Supplement ISBN-matched edition data from a public distributor catalog.

No login, trade prices or sales prices are read or exported. Cached page URLs
and exact barcode matches are required. Open Library data remains available
in the response cache; distributor facts take priority when they disagree.
python scripts/enrich_distributor.py [--missing-covers-only]
"""
import argparse
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from html import unescape
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / '.audit-tools/cache/distributor'


def lookup(book):
    isbn = book['isbn']
    url = 'https://boradagitim.com/Istem/Urun/Detay.aspx?Barcode=' + isbn
    cache = CACHE / (isbn + '.html')
    try:
        if cache.exists():
            html = cache.read_text(encoding='utf8')
        else:
            with urlopen(Request(url, headers={'User-Agent':'DASECoffeeCatalog/1.0 (dasecoffee.co)'}), timeout=18) as response:
                raw = response.read()
            # Some ASP.NET pages declare Latin-5 while actually using UTF-8.
            try:
                html = raw.decode('utf8')
            except UnicodeDecodeError:
                html = raw.decode('iso-8859-9')
            CACHE.mkdir(parents=True, exist_ok=True)
            cache.write_text(html, encoding='utf8')
            time.sleep(.5)
        # A barcode in the request URL or arbitrary script is not a product match.
        if not re.search(r'<td[^>]*>\s*' + isbn + r'\s*</td>', html, re.I):
            return isbn, None
        text = lambda value: unescape(re.sub('<[^>]*>', '', value)).strip()
        table = re.search(r'<table\b[^>]*\bid=[\"\']tbldetaylar[\"\'][^>]*>(.*?)</table>', html, re.S|re.I)
        cells = {text(a):text(b) for a,b in re.findall(r'<tr[^>]*>\s*<td[^>]*>(.*?)</td>\s*<td[^>]*>(.*?)</td>\s*</tr>', table.group(1) if table else '', re.S|re.I)}
        info = {'sources':[url], 'verifiedAt':date.today().isoformat()}
        pages = cells.get('Sayfa Sayısı', '')
        if pages.isdigit() and int(pages)>0:
            info['pageCount'] = int(pages)
        language = {'Türkçe':'tr','Türkce':'tr','İngilizce':'en','Almanca':'de','Fransızca':'fr','İtalyanca':'it'}.get(cells.get('Basım Dili'))
        if language:
            info['language'] = language
        cover = re.search(r'<img\b[^>]*\bsrc=[\"\']?(/Icerik/Gorsel/Urun/[^\s\"\'>]*' + isbn + r'\.(?:jpg|png|jpeg))', html, re.I)
        if not book.get('cover') and cover:
            info['coverCandidate'] = {'url':'https://boradagitim.com' + cover.group(1), 'source':url, 'approved':False}
        return isbn, info
    except (OSError, ValueError, HTTPError) as error:
        return isbn, {'lookupError': str(error)}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--missing-covers-only', action='store_true')
    parser.add_argument('--cached-only', action='store_true', help='Reprocess existing responses without network requests')
    args = parser.parse_args()
    inventory = json.loads((ROOT/'public/books/inventory.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))['books']
    target = ROOT/'data/books/metadata.json'
    metadata = json.loads(target.read_text(encoding='utf8'))
    books = [b for b in inventory if not b['cover']] if args.missing_covers_only else sorted(inventory, key=lambda b: (bool(b['cover']), bool(metadata.get(b['isbn'], {}).get('pageCount') and metadata.get(b['isbn'], {}).get('language'))))
    if args.cached_only:
        books = [b for b in books if (CACHE/(b['isbn']+'.html')).exists()]
    matched = 0
    with ThreadPoolExecutor(max_workers=2) as pool:
        for i, (isbn, info) in enumerate(pool.map(lookup, books), 1):
            if info and not info.get('lookupError'):
                existing = metadata.setdefault(isbn, {})
                for field in ('pageCount','language'):
                    if existing.get(field) and info.get(field) and existing[field] != info[field]:
                        existing.setdefault('reviewNotes', []).append({'field':field,'previous':existing[field],'distributor':info[field],'source':info['sources'][0]})
                existing.update({k:v for k,v in info.items() if k != 'sources'})
                existing['sources'] = list(dict.fromkeys(existing.get('sources',[]) + info['sources']))
                matched += 1
            if i % 10 == 0 or i == len(books):
                target.write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
                print(f'Distributor {i}/{len(books)}; exact ISBN matches {matched}',flush=True)
    print('No store prices or stock changed.',flush=True)


if __name__ == '__main__':
    main()
