# Sistem kontrolü / System audit

**Tarih / Date:** 25 Aralık / December 2026

## Türkçe

- `npm test`: 10 test grubunun tamamı geçti.
- `npm audit`: geliştirme bağımlılıkları dahil bildirilen güvenlik açığı yok.
- Gerçek Chrome’da ana sayfa ve Sanat sayfası Türkçe/İngilizce olarak 320, 390, 768, 1024 ve 1440 piksel genişliklerinde kontrol edildi.
- Bu senaryolarda JavaScript hatası, yüklenemeyen sayfa görseli veya yatay sayfa taşması saptanmadı. Eser pencereleri açıldı; pencere içinde yatay taşma saptanmadı.
- Beyza ve Ayşegül’ün tüm eser pencereleri her genişlikte açıldı; ödeme düğmelerinin kapalı kaldığı doğrulandı. İrem’in eser penceresi ve tüm 15 eserin etkileşimleri ayrıca otomatik testlerde kontrol edildi.
- Mobil Sanat sayfasının ekran görüntüsü incelendi. Bu kontroller tam bir erişilebilirlik uygunluk belgesi değildir.
- Güncel kaynaklar; gerçek eser fotoğrafları, sıcak tema, soft opening metinleri ve açık adresle birlikte GitHub gönderim klasörüne eşitlendi.

Kontrol yerel kaynaklarda yapıldı. WhatsApp/Instagram hesaplarının dış durumu, gerçek ödeme işlemi ve canlı hosting dağıtımı doğrulanmadı. Online sipariş kapalıdır. Fiyat, ölçü ve kesin malzeme bilgileri doğrulanmadan eklenmemelidir.

## English

- `npm test`: all 10 test groups passed.
- `npm audit`: no reported vulnerabilities, including development dependencies.
- Both pages were checked in real Chrome in Turkish and English at 320, 390, 768, 1024 and 1440 pixels.
- No JavaScript errors, broken page images or horizontal page overflow were detected in these scenarios. Artwork dialogs opened without horizontal dialog overflow.
- Every Beyza and Ayşegül artwork dialog was opened at each width and checked for hidden payment buttons. İrem’s artwork dialog and interactions for all 15 works are also covered by the automated suite.
- A mobile Art page screenshot was inspected. These checks do not constitute a full accessibility conformance audit.
- Active sources were synchronized into the GitHub publishing checkout, including real artwork photos, the warm theme, soft opening copy and the full address.

Checks used local sources. External WhatsApp/Instagram account availability, real payment processing and live hosting deployment were not verified. Online orders remain disabled. Do not add unverified prices, dimensions or exact materials.
