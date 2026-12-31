"""Read a reviewed public projection from the shared inventory, never raw tables.

Required server/CI environment (never put keys in frontend files):
  SUPABASE_URL, SUPABASE_SERVER_KEY, DASE_BOOKS_CATALOG_RELATION
The relation must be a reviewed read-only projection with exactly these public
columns: isbn, price_kurus, stock, snapshot_date. See docs/BOOKS.md.

python scripts/sync_supabase_books.py          # validate only
python scripts/sync_supabase_books.py --write  # persist and rebuild ISBN pages
No database writes are performed. Activation is blocked until schema/RLS review.
"""
import argparse
import json
import os
import re
from datetime import date
from pathlib import Path
from urllib.parse import urlencode, urlparse
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]


def project_snapshot(rows, inventory):
    expected = {book['isbn'] for book in inventory['books']}
    actual = {}
    dates = set()
    for row in rows:
        # All source values are untrusted. No broad dictionary merge into public data.
        isbn, price, stock = row.get('isbn'), row.get('price_kurus'), row.get('stock')
        if isbn not in expected or isbn in actual:
            raise ValueError('Unknown or duplicate ISBN; reconcile catalog before publishing')
        if type(price) is not int or price <= 0 or type(stock) is not int or stock < 0:
            raise ValueError('Invalid price/stock for ISBN ' + isbn)
        stamp = date.fromisoformat(row['snapshot_date'])
        if stamp > date.today() or stamp < date.fromisoformat(inventory['updated']):
            raise ValueError('Future or older snapshot refused')
        dates.add(stamp.isoformat())
        actual[isbn] = {'price': price / 100, 'stock': stock}
    if set(actual) != expected or len(dates) != 1:
        raise ValueError('Incomplete or mixed-date snapshot refused')
    fields = ('title','isbn','stock','price','category','author','publisher','cover')
    return {'updated': dates.pop(), 'books': [
        {**{key:book[key] for key in fields}, **actual[book['isbn']]} for book in inventory['books']
    ]}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    url = os.environ['SUPABASE_URL'].rstrip('/')
    relation = os.environ['DASE_BOOKS_CATALOG_RELATION']
    if urlparse(url).scheme != 'https' or not re.fullmatch(r'[a-z][a-z0-9_]*', relation):
        raise ValueError('HTTPS Supabase URL and a reviewed relation name are required')
    params = urlencode({'select':'isbn,price_kurus,stock,snapshot_date','order':'isbn','limit':'1000'})
    key = os.environ['SUPABASE_SERVER_KEY']
    headers = {'apikey':key, 'Prefer':'count=exact', 'Accept':'application/json'}
    # New sb_secret keys are API keys, not bearer JWTs. Legacy JWT keys need
    # the bearer header only for compatibility with older gateways.
    if key.startswith('eyJ') and key.count('.') == 2:
        headers['Authorization'] = 'Bearer ' + key
    request = Request(url + '/rest/v1/' + relation + '?' + params, headers=headers)
    with urlopen(request, timeout=25) as response:
        rows = json.load(response)
        total = response.headers.get('Content-Range', '').rsplit('/',1)[-1]
    if not total.isdigit() or int(total) != len(rows):
        raise ValueError('Truncated projection refused; use an atomic snapshot endpoint for larger catalogs')
    target = ROOT/'public/books/inventory.js'
    inventory = json.loads(target.read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
    output = project_snapshot(rows, inventory)
    if args.write:
        # Stage all data validation before replacing the working snapshot.
        staged = target.with_suffix('.js.tmp')
        staged.write_text('window.DASE_BOOKS = ' + json.dumps(output,ensure_ascii=False,indent=2) + ';\n',encoding='utf8')
        staged.replace(target)
        from build_books import build
        build()
    print(f"Validated {len(rows)} public rows; {'saved' if args.write else 'dry run only'}; no database changes.")


if __name__ == '__main__':
    main()
