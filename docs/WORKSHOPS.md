# Sanatçılar ve workshoplar

Sanat sayfası Eserler, Sanatçılar, Workshop takvimi, Workshop yap ve Özel eser sekmelerinden oluşur. Yalnızca seçilen bölüm görünür; sekme değişimleri form taslaklarını ve eser filtrelerini korur. Bölüm bağlantıları, geri/ileri gezinme ve klavyede ok tuşları desteklenir. Büyük karşılama ve kolaj alanları kaldırılmıştır.

Tasarım ortak `assets/warmth.css` paletini kullanır: krem `--paper`, kâğıt `--paper-2`, açık kart/form `--surface`, koyu metin `--ink`, yeşil `--green`, küçük turuncu vurgu `--orange` ve yardımcı metin `--muted`. Sekmeler aynı içerik genişliğini paylaşır. Yeni sanatçı duyurusu profillerle hizalı kısa bir satırdır; ayrı bir büyük tanıtım kutusu veya hayalî ürün görseli kullanılmaz.

Güncel sanatçılar **Beyza ve İrem**. Kamuya açık `art/catalog.js` içinde 12 eser vardır: İrem’in 8 mozaiği ve Beyza’nın 4 suluboyası. Mevcut fiyatlar ve satıldı durumları korunur. Ayşegül’ün profili ve A01–A05 kayıtları aktif katalogdan çıkarılmıştır; önceki eser bağlantıları pencere açmaz, eski sepet kayıtları işleme alınmaz. Fotoğraf arşivi silinmemiştir; sayfalar bu dosyaları istemez. Yeni handmade sanatçısının kimliği, ürünleri, fiyatları ve tarihi verilmediği için yalnızca bir “yakında” alanı bulunur.

## Takvim

`/art/#workshops` workshop bölümüdür. Beyza ve İrem’in programı henüz açıklanmadı. `art/workshop-data.js` içindeki `events` bu yüzden **boştur**. Takvimde boş günler müsaitlik beyanı değildir.

- Takvim Türkiye saatiyle (`Europe/Istanbul`) bugünü belirler, haftayı pazartesiden başlatır ve geçmiş günlerde talep seçimine izin vermez.
- Aylar arası geçiş, “Bu ay”, ok tuşları, Home/End, Page Up/Down ve Enter/Space ile gün seçimi desteklenir.
- Turuncu işaret kişinin tercih ettiği günü gösterir. Bu geçici tercih sadece açık sayfada kalır; başkasına görünmez ve rezervasyon oluşturmaz.
- Onaylanmış etkinlikler yeşil pin ve sanatçı/başlık/saat içeren açıklamayla gösterilir. Bir güne birden fazla etkinlik konabilir. Bunlar da günün tamamen dolu veya müsait olduğu anlamına gelmez.
- Sanatçı profilindeki “Workshop günü iste” bağlantısı ilgili sanatçıyı seçip takvime gider.

Gerçek program onaylandığında `workshop-data.js` içindeki `events` listesine şu sözleşmeyle kayıt eklenir:

```js
{
  id: "benzersiz-etkinlik-kodu",
  artistId: "beyza", // veya "irem"; aktif sanatçıyla eşleşmeli
  date: "YYYY-MM-DD", // yalnızca DASE tarafından onaylanan gerçek tarih
  time: "HH:mm", // İstanbul yerel saati; bilinmiyorsa alan eklenmez
  status: "confirmed",
  title: { tr: "Onaylı başlık", en: "Approved title" }
}
```

Bu örnek canlı etkinlik değildir. Geçersiz tarih/saat, aktif olmayan sanatçı ve `confirmed` dışındaki durumlar arayüzde gösterilmez. **Bu tarayıcı filtresi güvenlik sınırı değildir:** dosyaya yazılan her bilgi indirilebilir. Özel planlar, başvurular, taslaklar, katılımcı bilgileri veya mali bilgiler bu dosyaya konmaz.

## Gün talebi ve işbirliği başvurusu

Kullanıcının tercihi doğrultusunda iki form da **e-posta taslağı** hazırlar; site mesaj göndermez, başvuru kabul edildiği veya e-posta teslim edildiği iddiasında bulunmaz. Hedef mevcut DASE adresidir: `info@dasecoffee.co`.

1. Katılımcı gün talebi: ad, e-posta, Beyza/İrem seçimi, tercih edilen gün; isteğe bağlı saat/not.
2. `/art/#workshop-basvuru` işbirliği formu: ad, e-posta, workshop başlığı ve plan zorunludur. Telefon, sosyal medya/portfolyo, deneyim, tercih edilen gün/saat/süre, kişi sayısı, ücret/bütçe önerisi ve malzeme/alan ihtiyaçları isteğe bağlıdır. Kişi sayısındaki giriş sınırı bir mekân kapasitesi beyanı değildir.

Takvimden seçim her iki formun tarih alanına aktarılır. Forma girilen bir geçerli tarih de takvimde tercih olarak işaretlenir. Seçilmiş tarih, saat, kapasite veya ücret otomatik olarak onaylanmaz; taslak sonundaki not bunu açıklar.

Taslak hazırlanınca tüm metin sayfada incelenebilir. Kısa taslaklar kullanıcının kendi e-posta uygulamasında açılabilir. Uzun planların e-posta uygulamalarındaki bağlantı sınırlarına takılmaması için ayrıca `.eml` taslak dosyası indirilebilir. `.eml` dosyası `X-Unsent: 1`, DASE alıcısı, UTF-8 MIME başlığı ve UTF-8/base64 metin içerir. Hedef yalnızca yapılandırılmış DASE adresidir. Gönderme işlemi kullanıcıya aittir.

Formda değişiklik, tarih seçimi veya dil değişimi önceki taslağı geçersiz kılar. Veriler HTML olarak işlenmez; sosyal medya bilgileri dış bağlantıya dönüştürülmez. Formlar sunucuya, Supabase’e, tarayıcı depolamasına veya URL’ye kişisel bilgi yazmaz. Yerel taslak indirme yalnızca kullanıcı düğmeye bastığında yapılır. Otomatik e-posta, ödeme ve rezervasyon yoktur.

## Kontroller

`npm test`: aktif sanatçı/eser sayıları, kaldırılmış eserler, fiyatlar, satış izinleri ve eski sanat kontrollerine ek olarak takvim, onaylı pinler, geçmiş tarih, dil değişimi ve taslak geçersizleştirme testleri.

`tests/art-workshops.browser.cjs`: gerçek Chrome’da TR/EN ve 320/390/600/768/1024/1440 piksel genişlikler; takvim ay geçişleri, klavye ile ay sınırı, gün seçimi, iki form, UTF-8 `.eml` indirip çözümleme, veri saklanmaması, yatay taşma ve eski A01 bağlantısı. E-posta gönderilmez ve harici site isteği yapılmaz. Ekran görüntüleri ve rapor `.audit-tools/workshops/` altındadır.

Takvime onaylı tarih eklerken `npm test` çalıştırılmalı ve gün pini gerçek tarayıcıda kontrol edilmelidir. Yeni veri ve script dosyaları `art/` klasörünün tamamıyla birlikte yayımlanır. Tarih henüz yoksa liste boş bırakılır.
