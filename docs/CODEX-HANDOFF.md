# DASE Coffee — Codex devam notu

> **Son ortak düzen:** Ana sayfa, kitaplar, sanat ve 445 ISBN sayfasında menü/alt alan `scripts/site_shell.py`, son stil `assets/site.css` üzerinden ortaktır. Ayrı sayfalara farklı üst menüler veya büyük başlık ölçekleri eklemeyin. Üretim ve kontrol adımları: [DESIGN.md](DESIGN.md). Aşağıdaki eski yerleşim notları bu ortak düzeni geçersiz kılmaz.

> **26 Aralık 2026 güncellemesi:** Bu belgenin aşağısındaki Ayşegül / A01–A05 bölümleri tarihsel nottur. Ayşegül artık aktif katalogda değildir. Güncel sanatçılar Beyza ve İrem; 12 eser, handmade “yakında” alanı ve e-posta taslaklı workshop takvimi/başvuru akışı vardır. Güncel sözleşme ve yayın adımları: [WORKSHOPS.md](WORKSHOPS.md). Onaylı workshop tarihi henüz yoktur.

## Son metin ve yerleşim düzeltmeleri

Bu notun temel satış altyapısından sonra kullanıcı mevcut kimliğin korunmasını özellikle istedi. Geniş tema değişikliği geri alındı; yeni illüstrasyon veya renkli kart tasarımı kullanılmıyor. Yalnızca ortak temadaki soluk turuncu `#ed7948` ile canlandırıldı. Ana başlıklar korunarak TR/EN uzun açıklamalar ve biyografiler kısaltıldı.

Sanat sayfasında tablet isim bölünmeleri, düğme hizaları, gereksiz biyografi boşlukları, mobil menü, kart görsel payları, form ölçüleri ve küçük ekran eser önerileri düzeltildi. Kaydırma payı `ResizeObserver` ile gerçek üst menü yüksekliğini izliyor. 18 test ve iki dilde 14 genişlik kontrolü geçti. Ayrıntılar `docs/AUDIT.md` içinde. Eser fotoğrafları, fiyatlar ve satış durumları korunuyor; canlı hosting dağıtımı yapılmadı.

Aşağıdaki `5786079` referansı satış altyapısının temel commit’idir; devam ederken `main` dalının güncel halini kullan.

Bu belge, başka bir bilgisayardaki Codex oturumunun çalışmaya devam edebilmesi için hazırlanmıştır. Son uygulama çalışması sanat bölümünü orijinal eser satışına ve kişiye özel siparişlere hazırladı. **Ayşegül’ün eserleri artık teklifle satışta.**

## Depo ve referans sürüm

- GitHub: https://github.com/osmanesad/dase-landing-page
- Dal: `main`
- Bu notun anlattığı uygulama commit’i: `5786079ce407b122b7c85a65e7b17834df55bf04`
- Commit açıklaması: `Sanat satışına hazırlık altyapısı / Prepare the art platform for original-work sales`
- GitHub Actions bu uygulama commit’i için başarıyla tamamlandı.
- Canlı adres: https://dasecoffee.co
- **Canlı hostinge bu çalışma sırasında dağıtım yapılmadı. GitHub sürümünün canlıda olduğunu varsayma.**

Bu dosya uygulama commit’inden sonra eklenmiştir; yukarıdaki SHA, deponun her zaman en son commit’i demek değildir. Yeni bilgisayarda mevcut depoyu güncelle veya klonla. Önce `README.md`, `docs/SALES.md`, `docs/AUDIT.md` ve varsa yerel `AGENTS.md` talimatlarını oku.

```sh
git clone https://github.com/osmanesad/dase-landing-page.git
cd dase-landing-page
npm ci
npm test
```

Windows PowerShell yürütme politikası engellerse `npm.cmd` kullan. Testler için desteklenen Node.js sürümleri `package.json` ve README’de belirtilir.

## Projenin yapısı

Derleme gerektirmeyen statik HTML/CSS/JavaScript sitesi. Sitenin çalışması için Node.js gerekmiyor; Node geliştirme testleri için kullanılıyor.

- `index.html`: Ana sayfa ve kendi TR/EN çevirileri.
- `styles.css`: Mevcut stil dosyası.
- `assets/warmth.css`: Ortak sıcak tema.
- `assets/brand/`: Marka/dekoratif SVG varlıkları.
- `art/index.html`: Sanat sayfası, eser ve yakınlaştırma pencereleri, özel sipariş formu.
- `art/art.css`: Sanat sayfası stilleri.
- `art/catalog.js`: Merkezi, herkese açık eser ve sanatçı verileri.
- `art/data.js`: Yayın filtresi, eser bulma ve satış uygunluğu kuralları.
- `art/shop.js`: Arayüz, TR/EN çevirileri, filtreler, galeri, WhatsApp, paylaşım, yakınlaştırma ve mevcut sepet altyapısı.
- `art/photos/`: Gerçek eser fotoğrafları ve sanatçı portreleri.
- `tests/site.test.cjs`: 18 otomatik test grubu.
- `.github/workflows/ci.yml`: Push/PR sırasında testleri çalıştırıyor.
- `docs/SALES.md`: Veri sözleşmesi ve satış mimarisi.
- `docs/AUDIT.md`: Doğrulama kapsamı ve sınırları.
- `CHANGELOG.md`: Değişiklik geçmişi.

## Kullanıcının amacı ve korunacaklar

Kullanıcı DASE’nin sanat bölümünü butik bir sanat platformuna dönüştürmek istiyor. **İlk öncelik Ayşegül’ün eserlerinin satışı**, fakat yapı Beyza, İrem ve yeni sanatçılara da genişleyebilmeli.

Korunacaklar:

- Krem, adaçayı yeşili, sıcak turuncu renkler; minimal galeri kimliği.
- Türkçe ve İngilizce destek.
- Mobil/masaüstü uyumluluğu.
- Mevcut 17 eser, gerçek fotoğrafları ve sanatçı profilleri.
- Beyza ve İrem’in mevcut satış koşulları.
- Ana sayfa, kahve ve kitap alanlarına gereksiz müdahale yapılmaması.
- Eser fotoğraflarının yapay zekâyla yeniden üretilmemesi veya değiştirilmemesi.

## Eserlerin mevcut durumu

### Ayşegül — @lulashel

- A01–A05, arşivdeki Eser_01–05 sırasıyla eşleşiyor. 29 fotoğraf ve betimleyici başlık kullanıldı.
- Teklifler WhatsApp üzerinden iletilir. Sanatçıya Instagram üzerinden ulaşılabilir.
- Eserler DASE’de görülebilir. Türkiye içine güvenli paketlemeyle gönderilebilir.

### Beyza — @lartedibeyz

- Dört suluboya: `B01–B04`.
- `in-store` durumu korundu.
- Canlı katalogdaki onaylı adlar ve fiyatlar yerel sürüme aktarıldı. Satın alma dükkânda, WhatsApp üzerinden uygunluk soruluyor.
- B01 — Not in the mood — 7.000 TL
- B02 — scorpionfish — 9.500 TL
- B03 — red betta — 9.500 TL
- B04 — blue way — 4.500 TL

### İrem — @atelier.tue

- Sekiz mozaik: `M01–M03`, `M05–M07`, `M09–M10`.
- `in-store` durumu korundu.
- Liste fiyatı 450 TL, DASE’de dükkân fiyatı 300 TL.
- `M04`, `M03` galerisindeki ikinci fotoğraf; ayrı eser değil.
- `M08` katalogda yok.

## Son uygulama çalışmasında eklenenler

- Tüm Eserler, Satıştaki Eserler, Sanatçılar ve Özel Eser Siparişi gezinmesi.
- Mevcut altı eserlik dengeli seçki korundu; tüm eserler ayrıca listelenebiliyor.
- Sanatçı ve satış uygunluğu filtreleri birlikte çalışıyor.
- Doğrudan eser bağlantıları: `/art/#work=A01`. Eski `/art/index.html#work=A01` biçimi de çalışıyor.
- Bu bağlantılar ileride fiziksel QR etiketlerinde kullanılabilir; QR görselleri henüz oluşturulmadı.
- Eser bağlantısı kopyalama ve pano erişimi yoksa elle kopyalama alanı.
- Gerçek fotoğrafı büyüten pencere ve %100–300 yakınlaştırma.
- Yalnızca bilgisi sağlanmış eser özellikleri, hikâye ve teslim seçenekleri gösteriliyor.
- Özel sipariş formu: sanatçı, isteğe bağlı ölçü, renk, konu, bütçe ve açıklama.
- Form WhatsApp mesajı hazırlıyor; kullanıcı devam bağlantısıyla mesajı kendisi gönderiyor.
- Form verileri siteye/veritabanına kaydedilmiyor.
- Otomatik fiyat, teslim süresi, ödeme veya rezervasyon taahhüdü yok.

## Veri modeli ve satış kuralları

`catalog.js` içinde eserlerde şu alanlar destekleniyor:

`id`, `artistId`, `name`, `description`, `nameConfirmed`, `year`, `widthCm`, `heightCm`, `technique`, `materials`, `story`, `frameStatus`, `signatureStatus`, `authenticityCertificate`, `priceKurus`, `priceApproved`, `saleApproved`, `stock`, `image`, `images`, `status`, `commissionAvailable`, `publicationStatus`, `fulfillment`.

- İlgili metinler `{tr, en}` biçiminde.
- Fiyat kuruş cinsinden: 1250 TL = `125000`.
- Bilinmeyen bilgiler `null` veya boş metin.
- `fulfillment`: `pickup`, `istanbulDelivery`, `turkeyShipping`, `securePackaging`. Yalnızca açıkça onaylanan `true` seçenekler gösterilir.
- Sanatçı düzeyinde de `commissionAvailable` bulunur.

| Durum | Davranış |
| --- | --- |
| `coming-soon` | Yakında; satın alma kapalı |
| `available` | Satışta; gerekli onay ve stok koşulları ayrıca aranır |
| `reserved` | Rezerve; satın alma kapalı |
| `sold` | Satıldı; portföyden kaldırılmaz |
| `display-only` | Yalnızca sergileniyor; satın alma kapalı |
| `in-store` | Beyza/İrem’in mevcut dükkân akışı |

WhatsApp satın alma talebi için şu koşullar birlikte gerekir:

- `publicationStatus: "published"`
- `status: "available"`
- `saleApproved: true`
- `priceApproved: true`
- Fotoğraf ve eser adı
- Pozitif tam sayı fiyat
- Pozitif tam sayı stok

Mesaj eser adı, sanatçı, kod, fiyat ve eser bağlantısını içerir.

**`ordersEnabled: false` korunuyor.** WhatsApp satın alma talebi bundan bağımsız tasarlandı. Mevcut sepet/ödeme bağlantısı altyapısı silinmedi, ancak aktif değil. Site kart bilgisi toplamıyor.

## Supabase sınırı

Henüz veritabanı kurulmadı ve mevcut Supabase projelerine müdahale edilmedi.

İleride eser/sanatçı yönetimi, fotoğraf, fiyat/stok, rezervasyon, satış ve özel sipariş kayıtları eklenebilir. Ancak sanatçı komisyonları, iç finansal bilgiler, servis anahtarları ve müşteri kayıtları frontend’e konmamalı.

**Tarayıcıdaki yayın filtresi güvenlik sınırı değildir.** `catalog.js` içindeki tüm kayıtlar indirilebilir. Gizli taslaklar gelecekte sunucuda filtrelenmeli. Rezervasyon/stok işlemleri sunucuda atomik doğrulanmalı.

## Doğrulamalar

- Mevcut 10 test grubu korundu, değişen Ayşegül beklentileri güncellendi.
- Sekiz yeni grup eklendi; toplam **18 test geçti**.
- `npm audit`: bildirilen güvenlik açığı yok.
- Chrome’da TR/EN ve 320, 390, 768, 1024, 1440 piksel genişlikleri kontrol edildi.
- Eser bağlantıları, yakınlaştırma, form, filtreler ve kapalı satış durumları kontrol edildi.
- Kontrol edilen senaryolarda JavaScript hatası, başarısız dosya isteği veya yatay taşma yok.
- Gerçek fotoğrafların değişmediği dosya karşılaştırmalarıyla doğrulandı.
- Gerçek ödeme, WhatsApp mesajı gönderimi ve canlı dağıtım yapılmadı.

## Önceki bilgisayara özgü bilgi

Önceki çalışma alanında proje kökü doğrudan Git deposu değildi; `.github-publish/` ayrı Git çalışma kopyasıydı. Gönderim oradan yapıldı. Yeni bilgisayarda GitHub’dan doğrudan klonlayarak normal depo kökünde çalışılabilir.

`sunucu-guncel/` ve `sunucu-guncel.zip` yerel olarak güncellendi; GitHub’da takip edilmiyor. Yeni bilgisayarda gerekiyorsa güncel kaynaklardan yeniden oluştur.
