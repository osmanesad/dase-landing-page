"""Persist short, attributed excerpts from exact-ISBN edition records.
Never use work-level descriptions or another edition. Maximum 25 words/source.
Descriptions written by DASE in curated.json take priority over these excerpts.
"""
import json
import re
from html import unescape
from pathlib import Path
from enrich_books import isbn13

ROOT = Path(__file__).resolve().parents[1]


def main():
    target = ROOT/'data/books/excerpts.json'
    output = json.loads(target.read_text(encoding='utf8')) if target.exists() else {}
    output = {isbn:item for isbn,item in output.items()
              if 'telif hakları dolayısıyla' not in item.get('descriptionExcerpt','').lower()
              and 'no description' not in item.get('descriptionExcerpt','').lower()}
    for cache in sorted((ROOT/'.audit-tools/cache/book-metadata').glob('details-*.json')):
        data = json.loads(cache.read_text(encoding='utf8'))
        for bibkey, item in data.items():
            isbn = bibkey.removeprefix('ISBN:')
            row = item.get('details', {})
            identifiers = row.get('isbn_13', []) + row.get('isbn_10', [])
            if isbn not in {isbn13(value) for value in identifiers}:
                continue
            description = row.get('description', '')
            if isinstance(description, dict):
                description = description.get('value', '')
            if not isinstance(description, str) or '\ufffd' in description:
                continue
            text = unescape(re.sub(r'<[^>]+>', ' ', description))
            text = re.sub(r'https?://\S+', '', text)
            words = text.split()
            if len(words)<8 or 'telif hakları dolayısıyla' in text.lower() or 'no description' in text.lower():
                continue
            excerpt = ' '.join(words[:25])
            source = item.get('info_url','').replace('http:', 'https:')
            if not source.startswith('https://openlibrary.org/books/'):
                continue
            output[isbn] = {'descriptionExcerpt':excerpt, 'excerptSource':source,
                            'excerptTruncated':len(words)>25}
    for cache in sorted((ROOT/'.audit-tools/cache/distributor').glob('*.html')):
        isbn = cache.stem
        html = cache.read_text(encoding='utf8')
        if not re.search(r'<td[^>]*>\s*' + isbn + r'\s*</td>',html,re.I):
            continue
        region = re.search(r'<div\b[^>]*\bid=[\"\']tabDetaylar[\"\'][^>]*>(.*)',html,re.S|re.I)
        if not region:
            continue
        region = re.split(r'<table\b[^>]*\bid=[\"\']tbldetaylar',region.group(1),maxsplit=1,flags=re.I)[0]
        region = re.sub(r'<(?:script|style)\b[^>]*>.*?</(?:script|style)>',' ',region,flags=re.S|re.I)
        text = unescape(re.sub(r'<[^>]+>',' ',region))
        text = re.sub(r'Kitabın\s+Özellikleri.*$', '', text, flags=re.S)
        words = text.split()
        if len(words)<8 or '\ufffd' in text:
            continue
        source = 'https://boradagitim.com/Istem/Urun/Detay.aspx?Barcode=' + isbn
        output[isbn] = {'descriptionExcerpt':' '.join(words[:25]), 'excerptSource':source,
                        'excerptTruncated':len(words)>25}
    target.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print('Saved',len(output),'attributed edition excerpts (max. 25 words each).')


if __name__ == '__main__':
    main()
