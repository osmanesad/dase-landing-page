"""Download ISBN-matched cover candidates into a private local review cache.
This does not publish images. Use tests/review-book-covers.cjs to inspect them.
"""
import json
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]


def main():
    raw = json.loads((ROOT/'data/books/metadata.json').read_text(encoding='utf8'))
    curated = json.loads((ROOT/'data/books/curated.json').read_text(encoding='utf8'))
    for isbn, item in curated.items():
        raw[isbn] = {**raw.get(isbn, {}), **item}
    out = ROOT/'.audit-tools/cache/cover-review'
    out.mkdir(parents=True,exist_ok=True)
    records = []
    for isbn, item in raw.items():
        candidate = item.get('coverCandidate')
        if not candidate or not candidate['url'].startswith('https://'):
            continue
        target = out/(isbn + '.img')
        try:
            if not target.exists():
                with urlopen(Request(candidate['url'],headers={'User-Agent':'Mozilla/5.0'}),timeout=20) as response:
                    if not response.headers.get('Content-Type','').startswith('image/'):
                        raise ValueError('Not an image')
                    data = response.read(8_000_001)
                    if len(data)>8_000_000:
                        raise ValueError('Image too large')
                    target.write_bytes(data)
            records.append({'isbn':isbn,**candidate})
        except (OSError,ValueError) as error:
            print(isbn,str(error),flush=True)
    (out/'manifest.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf8')
    print('Prepared',len(records),'cover candidates for visual review.',flush=True)


if __name__ == '__main__':
    main()
