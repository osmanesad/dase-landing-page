# DASE ortak sayfa düzeni

Ana sayfa, kitap kataloğu, sanat ve 445 ISBN sayfası aynı statik üst menü ve alt alanı kullanır. İşaretleme kaynağı `scripts/site_shell.py`, son yüklenen ortak stil kaynağı `assets/site.css` dosyasıdır. Renkler `assets/warmth.css` paletiyle aynıdır.

- Menü sırası her sayfada Kahve, Kitaplar, Sanat, Workshop ve Ziyaret şeklindedir. Logo ana sayfaya döner. Mobilde menü kaybolmaz; dil seçiminin altına geçer. Seçili bölüm yeşil çizgiyle belirtilir.
- İçerik genişliği 1280 piksel, iç kenar boşluğu 20–64 piksel aralığındadır. Başlık ölçeği, kart çizgileri, dil düğmeleri ve alt alan ölçüleri ortaktır.
- Krem `--paper`, açık kart/form `--surface`, koyu metin `--ink`, yeşil `--green`, ikincil zemin `--paper-2` ve küçük turuncu `--orange` vurguları kullanılır. Fotoğrafların gerçek renkleri değiştirilmez.
- Ana sayfanın büyük tanıtım blokları sıkılaştırılmıştır. Kitapların sayfalaması, sanat sekmeleri ve iki kataloğun detay pencereleri korunur. Sanat sepeti yalnızca satış etkinleştirilirse görünür.
- Yeni sanatçı duyurusu Sanatçılar sekmesinde kısa ve ikincil bir satır olarak kalır; yeni büyük bir tanıtım alanına dönüşmez.

Üst menü/alt alan değişince `python scripts/site_shell.py` ile üç ana HTML sayfası güncellenmeli ve `python scripts/build_books.py` ile ISBN sayfaları yeniden üretilmelidir. Üretilen ISBN sayfalarını tek tek düzenlemeyin. Ortak CSS yerel sayfa stillerinden sonra yüklenmelidir.

Doğrulama:

```powershell
npm.cmd test
python -m unittest discover -s tests -p test_book_pipeline.py
$env:DASE_PLAYWRIGHT_PATH = (Join-Path (Get-Location) '.audit-tools/node_modules/playwright')
node tests/site.browser.cjs
node tests/books.browser.cjs
node tests/art-workshops.browser.cjs
```

`site.browser.cjs`, 320–1920 piksel genişliklerde ve iki dilde ana sayfa, kitaplar, sanat ve ISBN sayfası arasında gerçek menü geçişlerini kontrol eder. Üst menü konumu/yüksekliği, dil sürekliliği, taşma ve detay pencereleri denetlenir. Görseller ve raporlar yalnızca yok sayılan `.audit-tools/` altında tutulur.
