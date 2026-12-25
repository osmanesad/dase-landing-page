"""python -m unittest discover -s tests -p test_book_pipeline.py"""
import importlib.util
import json
import unittest
import tempfile
import types
from unittest.mock import patch
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load(name):
    spec = importlib.util.spec_from_file_location(name, ROOT/'scripts'/(name+'.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class CatalogPipeline(unittest.TestCase):
    def setUp(self):
        self.sync = load('sync_supabase_books')
        self.build = load('build_books')
        self.today = date.today().isoformat()
        self.inventory = {'updated':self.today,'books':[{'title':'Test','isbn':'9780141035796','stock':1,'price':100,
                            'category':'Sanat','author':'Author','publisher':'Publisher','cover':'','private_cost':42}]}
        self.rows = [{'isbn':'9780141035796','price_kurus':12550,'stock':2,'snapshot_date':self.today,'purchase_price':12,'private_notes':'secret'}]

    def test_projection_uses_only_public_columns_and_integer_minor_units(self):
        result = self.sync.project_snapshot(self.rows,self.inventory)
        row = result['books'][0]
        self.assertEqual(row['price'],125.5)
        self.assertEqual(row['stock'],2)
        self.assertEqual(set(row),{'title','isbn','stock','price','category','author','publisher','cover'})
        self.assertNotIn('secret',json.dumps(result))

    def test_refuses_incomplete_duplicate_unknown_stale_and_invalid_snapshots(self):
        changes = [{'stock':-1},{'stock':True},{'price_kurus':0},{'price_kurus':12.5},
                   {'isbn':'9780000000000'}, {'snapshot_date':(date.today()-timedelta(days=1)).isoformat()},
                   {'snapshot_date':(date.today()+timedelta(days=1)).isoformat()}]
        for change in changes:
            with self.subTest(change=change), self.assertRaises((ValueError,KeyError)):
                self.sync.project_snapshot([{**self.rows[0],**change}],self.inventory)
        for rows in [[],self.rows*2]:
            with self.assertRaises(ValueError):
                self.sync.project_snapshot(rows,self.inventory)

    def test_public_metadata_cannot_override_price_stock_or_leak_review_data(self):
        result = self.build.public_metadata({'9780141035796':{'description':{'tr':'Verified'},'pageCount':176,
                  'price':1,'stock':99,'private_cost':42,'coverCandidate':{'url':'https://example.test'},
                  'sources':['javascript:alert(1)','https://openlibrary.org/books/test'], 'cover':'../../private.webp'}})
        self.assertEqual(set(result['9780141035796']),{'description','pageCount','sources'})
        self.assertEqual(result['9780141035796']['sources'],['https://openlibrary.org/books/test'])

    def test_isbn10_conversion_and_rejection_of_other_editions(self):
        enrich = load('enrich_books')
        self.assertEqual(enrich.isbn13('014103579X'),'9780141035796')
        self.assertEqual(enrich.isbn13('0141035790'),'')
        info = {}
        self.assertFalse(enrich.accept(info,'9780141035796',['9789750718533'],{'pageCount':999},'https://example.test'))
        self.assertEqual(info,{})
        self.assertTrue(enrich.accept(info,'9780141035796',['014103579X'],{'pageCount':176},'https://openlibrary.org/books/test'))
        self.assertEqual(info['pageCount'],176)

    def test_pera_import_preserves_metadata_and_does_not_invent_arrival_dates(self):
        importer = load('import_books')
        rows = [
            ['Kategori','Ürün Adı','Barkod','Miktar','Satış Fiyatı','Alış Fiyatı'],
            ['Kitap','Existing','9780141035796',2,150,10],
            ['Kitap','New edition','9789750718533',1,195,12],
            ['Kahve','Coffee','123',4,100,20]
        ]
        mock_openpyxl = types.SimpleNamespace(load_workbook=lambda *a,**k:{'Products':types.SimpleNamespace(values=iter(rows))})
        with tempfile.TemporaryDirectory() as folder, patch.dict('sys.modules',{'openpyxl':mock_openpyxl}):
            target = Path(folder)/'inventory.js'
            details = Path(folder)/'metadata.json'
            details.write_text(json.dumps({'9780141035796':{'pageCount':176,'language':'en'}}),encoding='utf8')
            with patch.object(importer,'TARGET',target):
                importer.build('fake.xlsx',self.today,{'9780141035796':self.inventory['books'][0]})
            output = json.loads(target.read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
            meta = json.loads(details.read_text(encoding='utf8'))
            self.assertEqual(len(output['books']),2)
            self.assertEqual(output['books'][0]['author'],'Author')
            self.assertEqual(meta['9780141035796']['pageCount'],176)
            self.assertEqual(meta['9789750718533']['firstSeenAt'],self.today)
            self.assertNotIn('addedAt',meta['9789750718533'])
            self.assertNotIn('Alış Fiyatı',json.dumps(output))


if __name__ == '__main__':
    unittest.main()
