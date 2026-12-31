"""Enrich exact ISBN editions; cache responses, never replace store price/stock.

python scripts/enrich_books.py [--google] [--limit N]
GOOGLE_BOOKS_API_KEY is optional; Google can rate-limit unidentified requests.
Existing covers are retained. New cover candidates need explicit human approval
in data/books/metadata.json before being downloaded by approve_book_covers.py.
"""
import argparse
import json
import hashlib
import os
import time
from datetime import date
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / '.audit-tools/cache/book-metadata'
TARGET = ROOT / 'data/books/metadata.json'


class RateLimited(Exception):
    pass


def get(url, name):
    cache = CACHE / (name[:18] + '-' + hashlib.sha256(name.encode()).hexdigest()[:16] + '.json')
    if cache.exists():
        return json.loads(cache.read_text(encoding='utf8'))
    try:
        with urlopen(Request(url, headers={'User-Agent': 'DASECoffeeCatalog/1.0 (metadata research; dasecoffee.co)'}), timeout=18) as response:
            data = json.load(response)
        cache.parent.mkdir(parents=True, exist_ok=True)
        cache.write_text(json.dumps(data, ensure_ascii=False), encoding='utf8')
        return data
    except HTTPError as error:
        if error.code == 429:
            raise RateLimited(name + ': provider rate limit; stop requests and resume later') from error
        print(name, str(error), flush=True)
        return None
    except (OSError, ValueError) as error:
        print(name, str(error), flush=True)
        return None


def isbn13(value):
    value = str(value).replace('-', '').replace(' ', '')
    if len(value) == 10 and value[:9].isdigit():
        if value[-1] not in '0123456789Xx':
            return ''
        digits = [int(c) for c in value[:9]] + [10 if value[-1] in 'Xx' else int(value[-1])]
        if sum((10-i)*digit for i,digit in enumerate(digits)) % 11:
            return ''
        base = '978' + value[:9]
        return base + str((-sum(int(c) * (1 if i % 2 == 0 else 3) for i, c in enumerate(base))) % 10)
    return value


def accept(info, isbn, identifiers, fields, source):
    if isbn not in {isbn13(value) for value in identifiers}:
        return False
    for key, value in fields.items():
        if value and not info.get(key):
            info[key] = value
    if source not in info.setdefault('sources', []):
        info['sources'].append(source)
    info['verifiedAt'] = date.today().isoformat()
    return True


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--google', action='store_true')
    parser.add_argument('--limit', type=int, default=445)
    parser.add_argument('--details', action='store_true', help='Fetch edition languages and ISBN-specific cover IDs')
    args = parser.parse_args()
    inventory = json.loads((ROOT / 'public/books/inventory.js').read_text(encoding='utf8').split('=', 1)[1].strip().rstrip(';'))['books']
    metadata = json.loads(TARGET.read_text(encoding='utf8')) if TARGET.exists() else {}
    books = sorted(inventory, key=lambda b: bool(b['cover']))[:args.limit]
    for offset in range(0, len(books), 20):
        batch = books[offset:offset + 20]
        url = 'https://openlibrary.org/api/books?' + urlencode({'bibkeys': ','.join('ISBN:' + b['isbn'] for b in batch), 'format': 'json', 'jscmd': 'data'})
        data = get(url, 'ol-' + '-'.join(b['isbn'] for b in batch)) or {}
        for book in batch:
            isbn = book['isbn']
            row = data.get('ISBN:' + isbn)
            if not row:
                continue
            info = metadata.setdefault(isbn, {})
            identifiers = row.get('identifiers', {})
            pages = row.get('number_of_pages')
            accepted = accept(info, isbn, identifiers.get('isbn_13', []) + identifiers.get('isbn_10', []),
                {'pageCount': pages if isinstance(pages, int) and pages > 0 else None}, row.get('url', '').replace('http:', 'https:'))
            if accepted and not book['cover'] and row.get('cover', {}).get('large'):
                info.setdefault('coverCandidate', {'url': row['cover']['large'].replace('http:', 'https:'), 'source': row['url'].replace('http:', 'https:'), 'approved': False})
        TARGET.write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
        print('Open Library', min(offset + 20, len(books)), '/', len(books), flush=True)
        time.sleep(1)
    if args.details:
        languages = {'tur': 'tr', 'eng': 'en', 'fre': 'fr', 'fra': 'fr', 'ger': 'de', 'deu': 'de', 'spa': 'es', 'ita': 'it', 'ara': 'ar'}
        for offset in range(0, len(books), 20):
            batch = books[offset:offset + 20]
            url = 'https://openlibrary.org/api/books?' + urlencode({'bibkeys': ','.join('ISBN:' + b['isbn'] for b in batch), 'format': 'json', 'jscmd': 'details'})
            data = get(url, 'details-' + '-'.join(b['isbn'] for b in batch)) or {}
            for book in batch:
                isbn = book['isbn']
                record = data.get('ISBN:' + isbn, {})
                row = record.get('details', {})
                info = metadata.setdefault(isbn, {})
                codes = [languages.get(v.get('key', '').rsplit('/', 1)[-1]) for v in row.get('languages', [])]
                language = codes[0] if len(codes) == 1 else None
                accepted = accept(info, isbn, row.get('isbn_13', []) + row.get('isbn_10', []), {'language': language}, record.get('info_url', '').replace('http:', 'https:'))
                cover_ids = [v for v in row.get('covers', []) if isinstance(v, int) and v > 0]
                if accepted and not book['cover'] and cover_ids:
                    info.setdefault('coverCandidate', {'url': f'https://covers.openlibrary.org/b/id/{cover_ids[0]}-L.jpg', 'source': record['info_url'].replace('http:', 'https:'), 'approved': False})
            TARGET.write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
            print('Edition details', min(offset + 20, len(books)), '/', len(books), flush=True)
            time.sleep(1)
    if args.google:
        for book in books:
            isbn = book['isbn']
            info = metadata.setdefault(isbn, {})
            if info.get('pageCount') and info.get('language') and (book['cover'] or info.get('coverCandidate')):
                continue
            params = {'q': 'isbn:' + isbn, 'maxResults': 5}
            if os.environ.get('GOOGLE_BOOKS_API_KEY'):
                params['key'] = os.environ['GOOGLE_BOOKS_API_KEY']
            try:
                data = get('https://www.googleapis.com/books/v1/volumes?' + urlencode(params), 'google-' + isbn) or {}
            except RateLimited as error:
                print(str(error), flush=True)
                break
            for item in data.get('items', []):
                volume = item.get('volumeInfo', {})
                identifiers = [v.get('identifier', '') for v in volume.get('industryIdentifiers', [])]
                pages = volume.get('pageCount')
                source = 'https://books.google.com/books?id=' + item['id']
                accepted = accept(info, isbn, identifiers, {'pageCount': pages if isinstance(pages, int) and pages > 0 else None, 'language': volume.get('language')}, source)
                if accepted and not book['cover'] and volume.get('imageLinks', {}).get('thumbnail'):
                    info.setdefault('coverCandidate', {'url': volume['imageLinks']['thumbnail'].replace('http:', 'https:'), 'source': source, 'approved': False})
                if accepted:
                    break
            TARGET.write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
            time.sleep(.6)
    # Only verified metadata, never query failures, should appear in the public file.
    metadata = {isbn: info for isbn, info in metadata.items() if info}
    TARGET.write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    print('Verified editions:', sum(bool(v.get('sources')) for v in metadata.values()), flush=True)


if __name__ == '__main__':
    main()
