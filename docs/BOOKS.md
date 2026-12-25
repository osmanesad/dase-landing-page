# Kitap kataloğu

## Gezinme ve görünüm

Kitap bölümü ana sayfa ve sanat bölümüyle aynı `assets/warmth.css` temasını kullanır. Manrope değişken font ağırlıkları, sıcak krem/yeşil/turuncu renkler, ortalı büyük harf menü, TR/EN dil seçimi, ince kart çizgileri ve koyu alt alan bu ortak kimliği izler. Kitap kapağının zeminli sunumu ve sıkı katalog düzeni korunur.

Katalog 24 kitaplık numaralı sayfalara ayrılır. Kitap kartları, sanat bölümündeki gibi yerel bir `dialog` penceresi açar; liste yeniden yüklenmez. Kapatma düğmesi, Escape, pencere dışına tıklama ve tarayıcı geri hareketi desteklenir. Kapanınca klavye odağı karta döner; sayfa, filtreler ve kaydırma korunur. `/books/?page=2#book=ISBN` doğrudan aynı pencereyi açabilir. Bağımsız ISBN sayfaları paylaşım, indeksleme ve JavaScript olmadan erişim için korunur; normal kart tıklaması bu sayfalara gitmez.

Sayfa, arama, kategori, yayınevi, sıralama ve stok filtreleri URL’de tutulur; yenileme ve tarayıcı geri/ileri gezinmesi çalışır. Yeni filtre ilk sayfaya döner; dil değişimi sayfayı korur. “Daha fazla” veya sonsuz kaydırma yoktur.

Kitap sayfalarında Ana sayfa/Kahve/Kitaplar/Sanat/Ziyaret menüsü bulunur. Bütün görünür bağlantılar DASE içindedir. Kaynak URL’leri künye doğrulaması için veri dosyalarında saklanır; arayüzde başka sitelere bağlantı verilmez. Liste kapakları orijinal DASE görünümünü referans alan sıcak gri bir zeminde, ince çerçeve ve hafif gölgeyle ortalanır. Detay düzeni daha dar ve sıkıdır; fiyat ve stok başlığın hemen altındadır. Bilinmeyen açıklamalar için boş bir bölüm açılmaz.

Katalogda mevcut 445 ISBN ve 589 fiziksel stok korunur. Satış yalnızca dükkândadır. Sepet, ödeme, müşteri hesabı ve rezervasyon etkin değildir; `DASEBookData.ordersEnabled` sabit olarak `false` döner.

## Veri ve sayfalar

- `books/inventory.js`: Pera dışa aktarımından gelen **satış** fiyatı ve stok anlık görüntüsü; ayrıca mevcut başlık, yazar, yayınevi, kategori ve kapak yolları. Alış fiyatı içermez.
- `books/metadata.json`: Tam ISBN eşleşmesiyle toplanmış baskı künyeleri ve kaynak URL’leri. Kapak adayları kendi başlarına yayımlanmaz.
- `books/curated.json`: Görsel olarak kontrol edilmiş kapaklar, kaynaklardan yazılmış kısa TR/EN özetler ve doğrulanmış düzeltmeler. `omitFields` çelişkili alanı yayımdan çıkarır. Otomatik tarama bu dosyayı değiştirmez.
- `books/excerpts.json`: Open Library ve Bora Dağıtım’ın aynı ISBN’ye ait baskı açıklamalarından kaynaklı, en fazla 25 kelimelik alıntılar. İçerik özgün dilinde, alıntı olarak gösterilir. DASE’nin yazdığı özetler önceliklidir. Başka baskıların veya genel eser kayıtlarının açıklamaları kullanılmaz.
- `books/metadata.js`: Bu kaynaklardan oluşturulan, yalnızca kamusal alanları içeren tarayıcı verisi.
- `books/data.js`: Ortak kamusal sözleşme; meta veriler fiyatı veya stoğu değiştiremez.
- `books/ISBN/index.html`: 445 bağımsız, kalıcı detay URL’si. Başlık, canonical, açıklama, Open Graph, Book/Product JSON-LD ve temel kitap bilgileri statik HTML’dedir. JavaScript kapalıyken okunur. Yalnızca ilgili kitabın verisi yüklenir.
- `books/sitemap.xml`: Kitap kataloğu ve ISBN URL’leri.
- `docs/BOOKS-DATA-AUDIT.json`: Mevcut stok toplamları, doğrulanmış alan sayıları ve alan bazında eksik ISBN listeleri; sayfa oluşturulurken yenilenir.

Meta veriler bilinmediğinde ilgili alan gizlenir. Otomatik kaynaklar çelişirse ilgili alan, `curated.json` içinde açık bir doğrulama yapılana kadar yayımlanmaz. Kaynaklar veri dosyalarında tutulur. Yeni gelenler, doğrulanmış `addedAt` tarihi üzerinden son 30 günü kapsar; katalog tarihi veya yayımlanma tarihi geliş tarihi sayılmaz. Mevcut 445 kitap için hayalî geliş tarihi üretilmemiştir.

Her stok veya künye değişikliğinin ardından:

```powershell
python scripts/build_books.py
npm.cmd test
python -m unittest discover -s tests -p test_book_pipeline.py
```

Pera Excel aktarımı `python scripts/import_books.py export.xlsx YYYY-MM-DD` ile yapılır (`openpyxl` gerekir). Aktarım sonunda detay sayfaları da oluşturulur. Yeni ISBN’ler için yalnızca dahili `firstSeenAt` kaydı tutulur; aktarım tarihi fiziksel geliş tarihi sayılmaz. Yeni gelenler filtresine katılacak kitaplara doğrulanmış geliş tarihi `curated.json` içinde `addedAt: "YYYY-MM-DD"` olarak girilir. Başlangıç kataloğu yeni gelen olarak işaretlenmez. Başlıklar arasındaki eşleştirme ISBN ile yapılır.

## Kaynak zenginleştirme

```powershell
python scripts/enrich_books.py --details
python scripts/enrich_books.py --google
python scripts/enrich_distributor.py
python scripts/extract_book_excerpts.py
python scripts/build_books.py
```

Google Books bu oturumda HTTP 429 kota hatası verdi; script bu durumda Google sorgularını durdurur. İstenirse `GOOGLE_BOOKS_API_KEY` yalnızca yerel/CI ortamında tanımlanır. Anahtar repoya ve tarayıcıya konmaz. API yanıtları `.audit-tools/cache/` altında önbelleğe alınır. Open Library baskı kaydında ISBN-13 veya buna denk ISBN-10 bulunması gerekir. Bora Dağıtım için ISBN’nin ürün tablosunda birebir bulunması gerekir; sorgu URL’sinde geçmesi tek başına yeterli değildir. Kaynakların fiyatları ve stokları alınmaz.

Kapaklar önce `python scripts/prepare_book_covers.py` ile yerel inceleme önbelleğine indirilir. `tests/review-book-covers.cjs` yalnızca boyut/format optimizasyonu yapar ve inceleme görseli üretir. Aynı ISBN’ye ait kapak, başlık ve yazar görsel olarak kontrol edildikten sonra WebP dosyası `books/covers/` içine alınır; `curated.json` içine kapak yolu, kaynak, `coverReviewedAt` ve onaylı aday bilgisi yazılır. Görsel yeniden çizilmez veya yapay zekâyla üretilmez. Küçük kaynak görseller büyütülmez. Önceki kapaklar değiştirilmemiştir. Kart görselleri lazy loading ve async decoding kullanır; detayın ana kapağı öncelikli yüklenir.

## Supabase: inceleme sonucu ve bağlantı sınırı

`dase-house-os`: proje referansı `iubcqrmhvwihytzjbvuu`. Proje listede bulundu; Edge Function listesi boş döndü. **Tablo listesi `supabase_read_only_user`, SQL sorgusu `postgres` için parola doğrulama hatası verdi. Güvenlik danışmanı da kullanılabilir sonuç vermedi. Mevcut tablo, raf asistanı, Pera bağlantısı ve RLS kuralları bu yüzden doğrulanamadı.** `osmanesad/dase-house-os` GitHub adresi erişilebilir bir depo döndürmedi; raf asistanı kaynak deposu ayrıca belirlenmelidir.

Bu çalışma mevcut veritabanına tablo, politika, fonksiyon veya veri yazmadı. Bir entegrasyonun canlı çalıştığı varsayılmamalıdır. Yeni bağımsız stok tablosu oluşturarak ikinci bir stok doğrusu yaratılmadı.

Erişim düzeldikten sonra `scripts/inspect_books_security.sql` salt okunur sorgularıyla tablo/kolonları, RLS durumlarını, politikaları, anonim kolon yetkilerini, view seçeneklerini ve anonim çağrılabilen ayrıcalıklı fonksiyonları inceleyin. Özellikle alış fiyatı, tedarikçi maliyeti, marj, finansal ve müşteri verilerinin anonim erişimine bakın. RLS satırları filtreler; aynı satırdaki gizli kolonlar için ayrı kolon yetkileri veya ayrı kamusal projeksiyon gerekir.

Ortak yapı için mevcut Pera/raf stok kaydı esas alınmalıdır. ISBN tekil eşleştirme anahtarıdır; fiyat kuruş cinsinden tam sayıdır. Mevcut stok kaynağından türeyen salt okunur projeksiyon şu sözleşmeyi sağlamalıdır:

| Alan | Kural |
| --- | --- |
| `isbn` | Katalogda bulunan tekil 13 haneli ISBN |
| `price_kurus` | Pozitif tam sayı, TRY satış fiyatı |
| `stock` | Sıfır veya pozitif tam sayı |
| `snapshot_date` | Aynı atomik anlık görüntünün YYYY-MM-DD tarihi |

Somut tablo adı şema görülmeden seçilmedi. Kaynak tabloların grant/politikaları değiştirilmeyecek; projeksiyonda maliyet veya yönetim kolonları olmayacak. Doğrudan halka açık view gerekiyorsa mevcut RLS ve kolon izinleriyle birlikte `security_invoker = true` kullanımı doğrulanmalıdır. RLS’yi aşan `security definer` bir kısayol eklenmemelidir. Daha basit dağıtım seçeneği, bu projeksiyonu güvenilir sunucu/CI tarafından okuyup statik katalog üretmektir. Böylece tarayıcıda Supabase anahtarına gerek kalmaz.

`scripts/sync_supabase_books.py` bu sunucu/CI seçeneğinin çalışan, test edilmiş veri dönüştürücüsüdür. `SUPABASE_URL`, `SUPABASE_SERVER_KEY`, `DASE_BOOKS_CATALOG_RELATION` ortam değişkenleriyle **önce dry run** yapılır. İlgili projeksiyon mevcut ve yetkileri kontrol edilmiş olmalıdır; script bunu otomatik oluşturmaz. `--write` yalnızca yerel snapshot ve ISBN sayfalarını yeniler; veritabanına yazmaz. Eksik, fazla, yinelenen ISBN; kesilmiş yanıt; eski/gelecek/karışık tarih; geçersiz stok veya kuruş fiyatı varsa kayıt durur. Bilinmeyen ISBN önce normal ürün ekleme akışıyla kataloğa alınır. Kaynak yanıtta yanlışlıkla ek alanlar olsa bile yalnızca izinli alanlar dışa aktarılır. Anahtarlar çıktı veya dosyalara yazılmaz. Bunun gerçek Supabase uçtan uca doğrulaması erişim engeli nedeniyle bekliyor.

Online satış açılırsa fiyat ve stok sunucuda yeniden doğrulanmalı; rezervasyon ve stok düşümü atomik yapılmalı; siparişler ve ödemeler ayrı, yetkilendirilmiş sunucu işlemleri olmalıdır. Statik snapshot ödeme veya stok rezervasyonu için otorite değildir.

## Test ve yayın

30 Node/JSDOM grubu sanat, sekmeler, workshop, ana sayfa ve kitap akışlarını, 445 statik detayın URL/meta/stok bilgilerini, detay penceresini, dil/kapak geri dönüşlerini kontrol eder. Beş Python testi kamusal alan projeksiyonu, ISBN baskı eşleşmesi, Pera aktarımının künye koruması ve geçersiz stok aktarımının reddini kontrol eder.

`tests/books.browser.cjs`, Playwright ile gerçek Chrome’da TR/EN, 320/360/390/600/768/1024/1440/1920 piksel katalog, detay, filtre, sıralama, klavye ve JavaScript kapalı detay senaryolarını kontrol eder. Playwright 1.66.1 yerel `.audit-tools/node_modules/playwright` altında mevcuttur; `DASE_PLAYWRIGHT_PATH` bu dizine ayarlanabilir. Ekran görüntüleri ve rapor `.audit-tools/books/` içindedir. JSDOM gerçek yerleşim kontrolü değildir.

Statik hostinge `books/` altındaki kamusal JS/CSS, `index.html`, `covers/`, ISBN klasörleri ve sitemap birlikte yüklenmelidir. `.audit-tools/`, `scripts/`, `tests/`, anahtarlar ve sunucu ortam dosyaları yayımlanmaz. Künye JSON kaynakları gizli yönetim verisi taşımamalıdır; HTTP ile ulaşılabilecek statik dosyalar sır saklayamaz. Mevcut yayın kopyaları (`sunucu-guncel/`, ZIP) ayrı, eski kopyalar olabilir; yeni yayın paketinde kitap sayfalarının tamamının bulunması gerekir. Bu oturum hosting dağıtımı yapmaz.
