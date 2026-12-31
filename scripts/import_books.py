"""python3 scripts/import_books.py export.xlsx 2026-12-25 (requires openpyxl)."""
import json
import sys
from datetime import date
from decimal import Decimal
from pathlib import Path


TARGET = Path(__file__).resolve().parents[1] / "public/books/inventory.js"
PREFIX = "window.DASE_BOOKS = "


def build(source, updated, metadata):
    from openpyxl import load_workbook
    rows = load_workbook(source, read_only=True, data_only=True)["Products"].values
    header = list(next(rows))
    indices = [header.index(name) for name in
               ("Kategori", "Ürün Adı", "Barkod", "Miktar", "Satış Fiyatı")]
    books = {}
    for number, row in enumerate(rows, 2):
        kind, title, barcode, quantity, price = (row[i] for i in indices)
        if kind != "Kitap" or title in ("Kitap/Sahaf", "Oksijen Gazete"):
            continue
        isbn = str(barcode).strip()
        amount = Decimal(str(price).replace(",", "."))
        stock = Decimal(str(quantity).replace(",", "."))
        if (not title or not isbn.isdecimal() or len(isbn) != 13 or isbn in books
                or amount <= 0 or stock != int(stock)):
            raise ValueError(f"Satır {number} kontrol edilmeli: {title} ({isbn})")
        if stock < 0:
            print(f"Negatif stok sıfırlandı: {title} ({isbn})")
        info = metadata.get(isbn, {})
        if not info:
            print(f"Yeni kitap için raf bilgisi gerekli: {title} ({isbn})")
        books[isbn] = dict(title=title.strip(), isbn=isbn, stock=max(0, int(stock)),
                           price=float(amount), category=info.get("category", "Diğer"),
                           author=info.get("author", ""), publisher=info.get("publisher", ""),
                           cover=info.get("cover", ""))
    if not books:
        raise ValueError("Kitap bulunamadı")
    # First appearance in an export is not proof of a physical receipt date.
    details_path = TARGET.with_name('metadata.json')
    details = json.loads(details_path.read_text(encoding='utf8')) if details_path.exists() else {}
    for isbn in books:
        if isbn not in metadata:
            details.setdefault(isbn, {}).setdefault('firstSeenAt', updated)
    details_path.write_text(json.dumps(details, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    payload = dict(updated=date.fromisoformat(updated).isoformat(), books=list(books.values()))
    TARGET.write_text(PREFIX + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n", encoding="utf8")
    print(len(books), "kitap,", sum(b["stock"] > 0 for b in books.values()), "stokta")
    for field in ("author", "publisher", "cover"):
        print(field, sum(bool(b[field]) for b in books.values()))


if __name__ == "__main__":
    existing = json.loads(TARGET.read_text(encoding="utf8")[len(PREFIX):].rstrip(";\n"))
    build(sys.argv[1], sys.argv[2], {b["isbn"]: b for b in existing["books"]})
    from build_books import build as build_pages
    build_pages()
