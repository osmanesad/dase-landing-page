# Sistem kontrolü / System audit

**Tarih / Date:** 25 Aralık / December 2026

## Türkçe

- `npm test`: mevcut 10 grup korunarak 8 yeni grup eklendi; 18 test grubunun tamamı geçti.
- `npm audit`: geliştirme bağımlılıkları dahil bildirilen güvenlik açığı yok.
- Gerçek Chrome’da ana sayfa ve Sanat sayfası Türkçe/İngilizce olarak 320, 390, 768, 1024 ve 1440 piksel genişliklerinde kontrol edildi.
- Bu senaryolarda JavaScript hatası, yüklenemeyen sayfa görseli veya yatay sayfa taşması saptanmadı. Eser pencereleri açıldı; pencere içinde yatay taşma saptanmadı.
- Beyza ve Ayşegül’ün tüm eser pencereleri her genişlikte açıldı; ödeme düğmelerinin kapalı kaldığı doğrulandı. İrem’in eser penceresi ve tüm 15 eserin etkileşimleri ayrıca otomatik testlerde kontrol edildi.
- Mobil Sanat sayfasının ekran görüntüsü incelendi. Bu kontroller tam bir erişilebilirlik uygunluk belgesi değildir.
- Güncel kaynaklar; gerçek eser fotoğrafları, sıcak tema, soft opening metinleri ve açık adresle birlikte GitHub gönderim klasörüne eşitlendi.
- Yeni senaryolar: satış/yayın durumları, onaysız satışın engellenmesi, tüm/satıştaki eser filtreleri, doğrudan bağlantı/geçmiş, bilgi alanlarının gizlenmesi, özel sipariş formu, yakınlaştırma ve paylaşım geri dönüşü.
- Yeni akışlar Chrome’da iki dilde beş genişlikte ayrıca çalıştırıldı: Ayşegül’ün üç eseri, bağlantıları, yakınlaştırma, form ve filtreler. JavaScript hatası, başarısız dosya isteği ve yatay taşma yok. Satışta/rezerve/satıldı/sergi durumları ayrıca test verileriyle denetlendi; gerçek eser verileri satışa açılmadı.
- Mobil eser penceresi ve masaüstü özel sipariş formu ekran görüntüleri incelendi. Ayşegül’ün orijinal fotoğrafları SHA-256 dosya özetleriyle önceki sürümle karşılaştırıldı; aynılar.
- Ana sayfa, kahve/kitap alanları, Beyza/İrem’in mevcut fiyat ve satış durumları korundu. Ayşegül A01–A03 `coming-soon` durumunda. Bilinmeyen teslimat/belge bilgileri yayımlanmadı; Supabase’e bağlantı kurulmadı.

Kontrol yerel kaynaklarda yapıldı. WhatsApp/Instagram hesaplarının dış durumu, gerçek ödeme işlemi ve canlı hosting dağıtımı doğrulanmadı. Online sipariş kapalıdır. Fiyat, ölçü ve kesin malzeme bilgileri doğrulanmadan eklenmemelidir.

## English

- `npm test`: all 18 groups passed, retaining the original 10 groups and adding 8.
- `npm audit`: no reported vulnerabilities, including development dependencies.
- Both pages were checked in real Chrome in Turkish and English at 320, 390, 768, 1024 and 1440 pixels.
- No JavaScript errors, broken page images or horizontal page overflow were detected in these scenarios. Artwork dialogs opened without horizontal dialog overflow.
- Every Beyza and Ayşegül artwork dialog was opened at each width and checked for hidden payment buttons. İrem’s artwork dialog and interactions for all 15 works are also covered by the automated suite.
- A mobile Art page screenshot was inspected. These checks do not constitute a full accessibility conformance audit.
- Active sources were synchronized into the GitHub publishing checkout, including real artwork photos, the warm theme, soft opening copy and the full address.
- New coverage includes sale/publication states, approval gates, all/available filters, direct links/history, hidden unknown facts, commission briefs, zoom and sharing fallbacks.
- The new flows were exercised in Chrome in both languages at all five widths, including all three Ayşegül works, direct links, zoom, the form and filters. No JavaScript errors, failed file requests or horizontal overflow were detected. Available/reserved/sold/exhibition states were additionally checked using fixtures; real works were not enabled for sale.
- Mobile artwork and desktop commission screenshots were inspected. SHA-256 comparisons confirm Ayşegül’s original photo files are unchanged.
- Home/coffee/books content and Beyza/İrem’s existing price/sale conditions were retained. Ayşegül A01–A03 are `coming-soon`. Unknown delivery/certificate facts remain unpublished. No Supabase connection was made.

Checks used local sources. External WhatsApp/Instagram account availability, real payment processing and live hosting deployment were not verified. Online orders remain disabled. Do not add unverified prices, dimensions or exact materials.
