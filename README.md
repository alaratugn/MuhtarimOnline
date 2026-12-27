# Muhtarım Online

Mavişehir'de (Karşıyaka, İzmir) çevre sorunlarını haritada bildirmek, aynı sorunu kaç kişinin bildirdiğini görmek ve çözüm sürecini izlemek için hazırlanmış bir uygulama demosu. Yaşar Üniversitesi Yeni Medya ve İletişim Bölümü bitirme projesi kapsamında geliştirilmiştir.

> Bu bir öğrenci projesi demosudur. Belediyeyle bağlantısı yoktur ve bildirimler hiçbir kuruma iletilmez. Haritadaki başlangıç kayıtları uydurulmuş örneklerdir. Gerçek başvuru için ALO 153'ü arayın.

## Neler var?

- **Harita:** Altı kategoride sorunlar. Her iğnenin üstünde kaç kişinin bildirdiği yazar.
- **Bildir:** Haritada yer seçilir; kategori, kısa açıklama ve fotoğraf eklenir.
- **Ortak görünürlük:** 60 metre içindeki aynı tür açık sorunlar tek noktada toplanır ve kişi sayısı artar. Bir kişi bir kez sayılır.
- **Süreç takibi:** Bildirildi, inceleniyor, çözüldü.
- **Selam ve rütbeler:** Yeni Taşınan, Balkon Gözcüsü, Mahallenin Gülü, Bakkalın Sağ Kolu, Fahri Muhtar.
- **Mahalle Parkı:** Bildirim tohum, incelenen sorun fidan, çözülen sorun ağaç olur.
- **Yönetim:** Sunum için durum değiştirme, komşu bildirimi ekleme, gizleme ve demoyu sıfırlama.

| Olay | Selam |
|---|---|
| Sorun bildirmek (günde en çok 3 bildirim puan getirir) | 5 |
| Bildirdiğin sorunu bir komşunun da bildirmesi | 10 |
| Bildirdiğin sorunun çözülmesi | 20 |

## Çalıştırma

`index.html` dosyasını tarayıcıda açmak yeterlidir. Kurulum gerekmez.

GitHub üzerinden yayınlamak için: **Settings → Pages → Deploy from a branch → main → / (root) → Save**. Yayınlandıktan sonra telefonda "Ana ekrana ekle" ile uygulama gibi kullanılabilir.

## Klasörler

| Dosya | İçerik |
|---|---|
| `js/mantik.js` | Gruplama, puan ve rütbe kuralları (sayıları buradan değiştirebilirsiniz) |
| `js/ornek-veri.js` | Örnek bildirimler |
| `js/uygulama.js` | Ekranlar ve etkileşim |
| `js/harita.js`, `js/harita-verisi.js` | Harita çizimi ve verisi |
| `js/park.js` | Mahalle Parkı çizimi |
| `css/stil.css` | Görünüm |
| `tests/` | Kuralların testleri: `node --test tests/*.test.js` |

## Bilinen sınırlar

- Veriler yalnızca kullanılan tarayıcıda saklanır. Farklı telefonlar aynı bildirimleri görmez; bunun için ortak bir veritabanı gerekir.
- Yönetim ekranında giriş yoktur. Gerçek kullanımda yetkilendirme şarttır.
- Harita sadeleştirilmiştir, bazı sokaklar ve binalar eksik ya da yaklaşıktır.

## Kaynaklar

Harita verisi © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright), ODbL lisansı. [Leaflet](https://leafletjs.com) (BSD-2-Clause), Barlow ve Figtree yazı tipleri (SIL OFL). Lisans metinleri `vendor/` klasöründedir.
