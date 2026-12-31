# DASE Coffee · Kahve, kitap ve sanat / Coffee, books & art

Beyoğlu, İstanbul’daki DASE Coffee’nin Türkçe ve İngilizce web sitesi.

A bilingual website for DASE Coffee in Beyoğlu, Istanbul.

[Türkçe](#türkçe) · [English](#english) · [Denetim / Audit](docs/AUDIT.md) · [Değişiklikler / Changelog](CHANGELOG.md)

## Türkçe

**Ana site [public/index.html](public/index.html) dosyasından açılır. Sunucuya yalnızca `public/` klasörünün içeriğini yükleyin.** Sunucunun web kökünde doğrudan `index.html`, `robots.txt`, `art/`, `assets/` ve `books/` bulunmalı.

- `data/books/` kitap sayfalarını üretmek için kullanılan kaynak verileri içerir.
- `scripts/`, `tests/` ve `docs/` geliştirme araçlarını, testleri ve belgeleri içerir.
- `denemeler/` eski tasarım ve yedek sayfayı içerir.
- `arsiv/` eski paketleri, kopyaları ve ek font dosyalarını içerir. Hem `arsiv/` hem de `denemeler/` yalnızca yerelde saklanır.

Önizleme için proje kökünde `python3 -m http.server 8000 --bind 127.0.0.1 --directory public` çalıştırıp [yerel siteyi](http://127.0.0.1:8000/) açın. Aşağıdaki site yolları `public/` klasörüne göredir.

### Sanatçılar ve workshoplar

Aktif sanatçılar Beyza ve İrem; katalogda 12 eser var. Ayşegül ve A01–A05 aktif katalogdan çıkarıldı. Yeni handmade sanatçısı yalnızca “yakında” alanında duyuruluyor.

`/art/#workshops` Beyza/İrem workshop takvimini ve katılımcı gün talebini, `/art/#workshop-basvuru` işbirliği başvurusunu açar. Henüz onaylı tarih yok; takvim gün tercihi alır ve rezervasyon yapmaz. Formlar `info@dasecoffee.co` için incelenebilir e-posta taslağı ve indirilebilir UTF-8 `.eml` dosyası hazırlar. Veriler sitede saklanmaz; gönderme kullanıcıya aittir. Takvime onaylı etkinlik ekleme ve doğrulama: [docs/WORKSHOPS.md](docs/WORKSHOPS.md).


### Kitap kataloğu ve detay sayfaları

`/books/` kataloğunda yayınevi, kategori, stok ve yeni gelenler filtreleri; alfabetik ve fiyat sıralaması bulunur. Kartlar `/books/ISBN/` detaylarına gider. Büyük kapak, mevcut künye, doğrulanmış açıklama veya kaynaklı kısa alıntı, satış fiyatı ve stok gösterilir. 19 eksik kapak ISBN ile eşleştirilip görsel olarak kontrol edildi. Satış yalnızca dükkândadır.

Stok/künye değişikliğinden sonra `python scripts/build_books.py` çalıştırılmalıdır; Pera aktarım komutu bunu otomatik yapar. Kalıcı veri kaynakları, meta bilgiler, sitemap, testler ve Supabase ortak stok bağlantısının erişim nedeniyle bekleyen kısmı [docs/BOOKS.md](docs/BOOKS.md) içinde açıklanır. Supabase bağlantısı henüz etkin değildir.

### Kitap stoklarını güncelleme

Python 3 ve openpyxl ile tam Pera dışa aktarımını proje kökünden işleyin. İkinci parametre stok tarihidir.

```sh
python3 scripts/import_books.py "/dosya/yolu/ürünler.xlsx" 2026-12-25
```

Bu işlem `books/inventory.js` içindeki listeyi değiştirir ve ISBN detay sayfalarını yeniden oluşturur. Yalnızca Kitap kategorisini alır, Kitap/Sahaf ve Oksijen Gazete satırlarını atlar. Aynı barkod için yazar, yayınevi, kategori ve kapak korunur; künye zenginleştirmeleri ayrı dosyalarda saklanır. Yeni barkodlarda bu alanları dosyaya ekleyin. Kapak yolu `covers/ISBN.webp` biçimindedir. Excel dosyasını sunucuya yüklemeyin.

İlk aktarımda DASE Raf Asistanı ve Başarı listeleri barkodla eşleştirildi. Eksikler Kitapsepeti ve yayıncı kayıtlarıyla tamamlandı. Kapaklar Kitapsepeti, Penguin ve Open Library kaynaklarından alındı.

### Proje hakkında

DASE’nin kahve, kitap ve sanat dünyasını bir araya getiren, derleme gerektirmeyen statik web sitesi. Ana sayfa ve ayrı Sanat sayfası Türkçe/İngilizce dil seçimini, mobil ekranları ve klavyeyle kullanımı destekler. Kitap kataloğu `/books/` altında. Satış yalnızca dükkânda. Kahve bölümü hazırlanıyor. Sanat sayfasında gerçek eser fotoğrafları, sanatçı profilleri, filtreler, detay pencereleri, fotoğraf galerileri ve ilgili eserler bulunur.

### Güncel içerik

- İrem: 8 mozaik; 450 TL liste fiyatı, DASE’de 300 TL dükkân fiyatı.
- Beyza: 4 suluboya; fiyatlar katalogda, satın alma dükkânda.
- Beyza’nın dört suluboyası ve İrem’in sekiz mozaiği aktif katalogdadır. Satılan mozaiklerin mevcut durumları korunur.
- Genel seçki: her sanatçıdan iki eser, toplam altı eser. Sanatçı filtresi o sanatçının tüm eserlerini gösterir.
- M04, M03’ün ek fotoğrafıdır; ayrı eser değildir. M08 katalogda yer almaz.
- Online sipariş `ordersEnabled: false` ile kapalıdır. WhatsApp üzerinden uygunluk bilgisi ve kişiye özel çalışma talebi gönderilebilir.

**Adres:** Kuloğlu Mahallesi, Hacıoğlu Sokak No: 1B, Beyoğlu/İstanbul.

Sitede belirtilen soft opening saatleri hafta içi ve cumartesi **09:30–21:30**; pazar şimdilik kapalı. Saat güncellemeleri için [@dasecoffee.co](https://www.instagram.com/dasecoffee.co/).

### Çalıştırma ve kontrol

Site için Node.js veya derleme gerekmez. `public/` klasörünü bir statik HTTP sunucusuyla açın: ana sayfa `/`, sanat sayfası `/art/`. Dosyadan önizlemede `art/index.html` yolunu açıkça kullanın. Göreli bağlantılar alt dizinde barındırmayı destekler.

Geliştirme kontrolleri için Node.js 22.22.2+ veya 24.15.0+ (ilgili ana sürümlerde), ya da 26+ gerekir:

```sh
npm ci
npm test
```

Windows PowerShell yürütme politikası engellerse `npm.cmd ci` ve `npm.cmd test` kullanın. Otuz test grubu; bağlantıları, çevirileri, 12 eseri, filtreleri, galeriyi, WhatsApp mesajlarını, depolama hatalarını, sepet/stok sınırlarını ve ödeme kurallarını kontrol eder. JSDOM yerleşim çizmez; pencere ve kaydırma API’leri test ortamında taklit edilir. Gerçek tarayıcı kontrolünün kapsamı [denetim raporunda](docs/AUDIT.md) açıklanır.

### İçerik yönetimi

Eserler, iki dilde ad/açıklama, sanatçı profilleri ve WhatsApp numarası `art/catalog.js` içindedir. `image` ana fotoğrafı, `images` ek fotoğrafları tanımlar. Ölçü, malzeme, fiyat ve stok için yalnızca doğrulanmış bilgiler ekleyin. Mevcut eser isimleri fotoğrafları tarif eder; sanatçıların onayladığı özgün isimler değildir.

Ana sayfa çevirileri `index.html`, Sanat sayfası çevirileri `art/shop.js` içindedir. Saatler değiştiğinde iki sayfanın Türkçe HTML metinlerini ve her iki dildeki çevirilerini birlikte güncelleyin. Ortak tema `assets/warmth.css` ve `assets/brand/botanical.svg` kullanır; eserlerin orijinal fotoğrafları korunur.

Online satış açılmadan önce fiyat, stok ve ödeme sağlayıcı bilgileri doğrulanmalıdır. Ödeme düğmesi; sipariş açıkken, `available` durumunda, fotoğrafı ve adı olan, kuruş cinsinden pozitif tam sayı fiyat ve pozitif tam sayı stok içeren üründe görünür. `paymentUrl` gerçek HTTPS ödeme adresi olmalıdır. Sepet toplamı WhatsApp üzerinden teyit edilir. Site kart bilgisi toplamaz.

### Sunucuya yükleme

Yalnızca `public/` içeriğini web köküne yükleyin. GitHub’a gönderim canlı yayını doğrulamaz.

Fotoğraflar, eserler ve marka varlıkları için bu depoda yeniden kullanım lisansı verilmez. Manrope font lisansı `assets/fonts/manrope/OFL.txt` içindedir.

## English

### Overview

A responsive static website with Turkish/English language switching, visit information, artist profiles, artwork filters, detail dialogs, photo galleries and WhatsApp inquiries. The books catalog at `/books/` is for in-store sales only. The coffee section is being prepared. The site lists the address as Kuloğlu Mahallesi, Hacıoğlu Sokak No: 1B, Beyoğlu/İstanbul.

Automated checks run in GitHub Actions on every push and pull request. See [the audit report](docs/AUDIT.md) for the current verification scope. This repository grants no reuse license for photographs, artworks or brand assets; the Manrope font license is included in `assets/fonts/manrope/OFL.txt`.

Static website; no build step required.

## Upload

Upload only the contents of `public/` to the web root. Include all five entries.

- `index.html`
- `robots.txt`
- `assets/` (images and fonts)
- `books/` (including local covers and inventory)
- `art/` (`index.html`, `art.css`, `catalog.js`, `data.js`, `shop.js` and photos)

Art page: `art/` (the previous `art/index.html` address remains valid). Relative links support subdirectory hosting. Open `art/index.html` explicitly when previewing without a web server.

## Soft opening and visual theme

Both pages share `assets/warmth.css` and the decorative `assets/brand/botanical.svg`. Keep the entire `assets/` folder when uploading. Background leaves do not intercept clicks or appear as content to screen readers.

DASE is in soft opening: weekdays and Saturday 09:30–21:30, temporarily closed on Sundays. Opening-hour updates point to `@dasecoffee.co`. When hours change, update the Turkish fallback HTML and both translations in `index.html`, plus the fallback HTML in `art/index.html` and both translations in `art/shop.js`.

## Art collection

Edit products in `art/catalog.js`. The active artists are Beyza and İrem, with 12 works. Online orders remain disabled. Existing store prices and sold mosaic statuses are preserved. Ayşegül and A01–A05 are no longer in the active catalog. Workshop date requests and collaboration proposals prepare email drafts addressed to info@dasecoffee.co; no application is stored or automatically sent. See docs/WORKSHOPS.md.

Only published products appear in collection views, related works and direct links. Unpublished records do not open a dialog. Missing product photographs are replaced by clearly labelled illustrative drawings. Add `image` for the main photograph and `images` for additional gallery photographs. Fill the Turkish and English `name` and `description` fields and `size` with verified details.

For payment links, set the product's `paymentUrl` to the real HTTPS checkout address supplied by your payment provider. Payment controls additionally require enabled orders and the publication, sale approval, price approval, photograph and positive integer stock/price gates documented in docs/SALES.md. Keep ordersEnabled false for this preparation phase. A payment link is for one product; basket requests go through WhatsApp for a confirmed total. No card details are collected by this site.

The WhatsApp number is configured once in `whatsapp`. Product inquiries include the product code, name and artist. Artist profiles and bilingual biographies are in `artists` in `art/catalog.js`. Each product has an `artistId` (`beyza` or `irem`) and a `category` (`watercolor`, `mosaic`, or `canvas`). Profile buttons filter the collection by artist. Commission requests include the artist name and prompts for subject, colours, dimensions and timing; they go to the DASE WhatsApp number.

The catalog contains 12 photographed works: eight mosaics for İrem (M01–M03, M05–M07, M09–M10) and four watercolours for Beyza (B01–B04). M04 is an extra gallery photo for M03, not a separate work; M08 is not listed. The two artist profiles and hero use their real supplied photos. The upcoming handmade artist has no invented identity or products.

Verify that the desktop Art menu, mobile Art link and home page art card open the same page. The Art page logo and Coffee/Visit links should return to the home page. Books opens the catalog.

## Verification

Development checks require a Node.js version supported by JSDOM: 22.22.2+, 24.15.0+ in their respective release lines, or 26+. Run `npm ci`, then `npm test`. The site itself remains buildless: do not upload `node_modules`, tests or npm files to static hosting unless your host serves directly from the repository.

The thirty test groups execute the actual HTML and scripts in JSDOM and check local links/assets, translations, profiles, all 12 product dialogs, artist filtering, related works, gallery error recovery, commissions, basket persistence, stock limits, payment gating, directory URLs and in-store prices/inquiries in both languages. Coming-soon/exhibition canvases, reserved/sold works and unpriced watercolours remain unavailable for checkout even when orders are enabled. JSDOM does not render layouts; dialog and scroll platform methods are shimmed. The tests do not contact WhatsApp or payment services, validate a merchant account, or charge a payment. On Windows PowerShell, use `npm.cmd ci` and `npm.cmd test` if script execution policy blocks `npm.ps1`. See `CHANGELOG.md` for the latest audit findings and remaining content requirements.

The all-artists selection shows four works, two per active artist. Filters expose all eight mosaics for İrem or four watercolours for Beyza; the available view preserves existing sale states.


## Satışa hazırlık / Sales preparation

Sanat bölümünde Seçki, Tüm Eserler ve Satıştaki Eserler görünümleri var. Sanatçılar ve Özel Eser Siparişi bağlantıları ilgili bölümlere gider. Eser bağlantısı örneği: `/art/#work=M01`; mevcut `/art/index.html#work=M01` adresi de çalışır. Bağlantı QR etiketlerinde kullanılabilir; yayınlanmamış eserler açılmaz. Bu sürümde QR görselleri üretilmedi.

The Art section offers Selection, All Artworks and Available Works views, plus Artists and Commission a Work navigation. Each published work has a shareable URL such as `/art/#work=M01`, with legacy index URLs supported. Photos open in an accessible zoom dialog. Only supplied facts, stories and confirmed fulfillment options appear.

Özel sipariş formunda sanatçı seçimi, ölçü, renk, konu, bütçe ve notlar bulunur; ek bilgiler isteğe bağlıdır. Form bir WhatsApp mesajı hazırlar. Müşteri ikinci bağlantıyla WhatsApp’a geçip mesajı kendisi gönderir; form siteye veya veritabanına kaydedilmez. Fiyat, teslim süresi veya rezervasyon otomatik taahhüt edilmez.

Commission briefs support artist, size, colours, subject, budget and notes. Optional details are transferred to a reviewable WhatsApp message. The visitor sends it themselves; no database record, payment or reservation is created.

Merkezi veri sözleşmesi, satış durumları, onay alanları ve gelecekteki Supabase entegrasyon sınırları için [docs/SALES.md](docs/SALES.md) dosyasına bakın. / See [docs/SALES.md](docs/SALES.md) for the public data contract, sale states, approval gates and future Supabase boundaries.
