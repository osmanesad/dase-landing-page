# Sanat satış altyapısı / Art sales infrastructure

## Türkçe

### Bu sürüm

Aktif katalog Beyza ve İrem’in 12 eserini içerir. Ayşegül ve A01–A05 kaldırılmıştır. İrem ve Beyza’nın mevcut dükkân fiyatları ve satıldı durumları korunur. Online sepet/ödeme anahtarı `ordersEnabled: false` kalır. Workshop başvuruları rezervasyon oluşturmaz; e-posta taslak akışı için `docs/WORKSHOPS.md` dosyasına bakın.

`art/catalog.js` tek merkezi, herkese açık veri kaynağıdır. `art/data.js` yayınlanmış eserleri listeleme, kodla bulma ve satışa uygunluğu değerlendirme işlemlerini ayırır. `art/shop.js` sunumu ve etkileşimleri yönetir. Veritabanı veya Supabase projesi oluşturulmadı/değiştirilmedi.

### Eser alanları

| Alan | Anlamı |
| --- | --- |
| `id`, `artistId` | Benzersiz eser kodu ve sanatçı ilişkisi |
| `name`, `description` | `{tr, en}` metinleri |
| `nameConfirmed` | Başlığın sanatçı tarafından onaylanmış eser adı olup olmadığı |
| `year`, `widthCm`, `heightCm` | Yapım yılı ve cm ölçüler; bilinmiyorsa `null` |
| `technique`, `materials`, `story` | İki dilde doğrulanmış bilgiler; bilinmiyorsa boş metin |
| `frameStatus` | `framed`, `unframed` veya `null` |
| `signatureStatus` | `signed`, `unsigned` veya `null` |
| `authenticityCertificate` | `true`, `false` veya bilinmiyorsa `null` |
| `priceKurus`, `priceApproved` | TL fiyatın kuruş karşılığı ve yayın onayı; 1250 TL = 125000 kuruş |
| `saleApproved`, `stock` | Satış izni/onayı ve doğrulanmış adet |
| `image`, `images` | Gerçek ana fotoğraf ve ek galeri yolları |
| `status` | Aşağıdaki satış durumlarından biri |
| `commissionAvailable` | Bu eser üzerinden özel çalışma talebi sunulabilir mi? Sanatçı düzeyindeki aynı alanla birlikte değerlendirilir |
| `publicationStatus` | Yalnızca `published` görünür; `draft` ve diğer değerler görünmez |
| `fulfillment` | `pickup`, `istanbulDelivery`, `turkeyShipping`, `securePackaging`: yalnızca onaylı `true` seçenekler gösterilir |

Boş/kararlaştırılmamış bilgiler, hikâye ve teslim bölümleri gösterilmez. Fiyat, ölçü ve malzeme üretilmedi. Betimleyici başlıklar açıkça işaretlenir. Teslim ücreti, iade koşulu ve süre yayımlanmadı.

### Satış durumları

| Değer | Ziyaretçiye gösterilen durum | Satın alma talebi |
| --- | --- | --- |
| `open-to-offers` | Teklif ver | DASE ekibi WhatsApp üzerinden değerlendirir |
| `coming-soon` | Yakında / Coming Soon | Kapalı; yalnızca bilgi veya ayrı özel sipariş |
| `available` | Satışta / Available | Tüm onaylar ve stok tamamlanmışsa WhatsApp |
| `reserved` | Rezerve / Reserved | Kapalı |
| `sold` | Satıldı / Sold | Kapalı; portföyde kalır |
| `display-only` | DASE’de sergileniyor, satılık değil | Kapalı; uygunsa ayrı özel sipariş |
| `in-store` | Mevcut dükkân satış koşulları | Beyza/İrem’in mevcut fiyat ve uygunluk mesajları |

WhatsApp satın alma talebi; `published`, `available`, `saleApproved: true`, `priceApproved: true`, gerçek fotoğraf, pozitif tam sayı fiyat ve pozitif tam sayı stok gerektirir. `ordersEnabled` bunun için açılmaz. Mesaj; eser adı, sanatçı, kod, fiyat ve doğrudan bağlantıyı içerir. Talep ödeme ya da rezervasyon değildir. Sepet/ödeme altyapısı korunur ama bu sürümde devre dışıdır.

Teklif WhatsApp’ta gönderilir. Instagram ve WhatsApp mesajları kullanıcı tarafından değiştirilebilir. Teklif, ödeme veya rezervasyon oluşturmaz.

### Gelecekte Supabase

İleride kimlik doğrulanan yönetim arayüzü eser/sanatçı düzenleme, fotoğraf yönetimi, fiyat/stok ve satış durumlarını yönetebilir. Tarayıcıya yalnızca yayınlanabilir eser/sanatçı görünümü verilmelidir; veri bağdaştırıcısı bu görünümün mevcut sözleşmesine uyarlanabilir. Asenkron yüklemede arayüz başlatılmadan önce veri yüklemesi tamamlanmalı; yükleme/hata durumları eklenmelidir.

Rezervasyon, satış kaydı, sanatçı komisyon oranları, işletme finansı ve özel sipariş kayıtları sunucuda ayrı, yetki kontrollü tablolarda tutulmalıdır. Rezervasyon ve stok geçişleri sunucuda atomik doğrulanmalıdır. Finansal bilgiler, servis anahtarları ve müşteri talepleri frontend snapshot’ına konmamalıdır. Mevcut yayın filtresi bir güvenlik sınırı değildir: `catalog.js` içine konan her kayıt indirilebilir. Gizli taslaklar gelecekte sunucuda filtrelenmelidir.

## English

The active catalog contains 12 works by Beyza and İrem. Ayşegül and A01–A05 have been withdrawn. Existing in-store prices and sold states are preserved. Basket/payment remain disabled. Workshop requests prepare email drafts; no database is changed and no reservation is created.

`catalog.js` is the public snapshot. `data.js` exposes listing, lookup and sale-eligibility rules; `shop.js` handles the interface. Records support bilingual titles/descriptions/stories, artist IDs, year, centimetre dimensions, technique/materials, frame/signature/certificate states, approved prices in kurus, galleries, sale/publication states, commission eligibility and confirmed fulfillment options. Unknown fields/sections are hidden. Descriptive headings are not presented as artist-approved titles.

Purchase requests require a published, available work with explicit sale and price approvals, a photo, positive integer stock and a positive integer price. WhatsApp receives the title, artist, code, approved price and canonical artwork link. Reserved, sold, coming-soon and exhibition-only works cannot be purchased. Sold works remain in the portfolio. Existing in-store inquiries retain their behaviour.

Artwork URLs use `/art/#work=M01` and also accept legacy index paths. They can be used in future QR labels. Sharing includes a clipboard fallback. Original photos can be enlarged in a native dialog with a keyboard-operable zoom control. Commission briefs are separate from original-art purchases: optional size, colours, subject, budget and notes form a WhatsApp message that the visitor reviews and sends. No fixed price, timing, shipping fee, returns policy, payment or reservation is promised.

A future authenticated admin/backend may manage artwork, photos, stock and artists. Supply only a public artwork/artist projection to the adapter; asynchronous loading will need initialization/loading/error handling. Keep reservations, sales, commission rates, internal finances and customer briefs in separate server-authorized tables. Stock/reservation transitions must be atomic server operations. Never publish service credentials or internal financial fields. Client-side publication filtering is not access control: all records shipped in the snapshot can be downloaded, so confidential drafts must be filtered on the server.
