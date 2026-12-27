// Sunum için uydurulmuş örnek bildirimler. Gerçek kişi, olay ya da anket yanıtı içermez.
function ornekSorunlar(simdi = Date.now()) {
  const G = 86400000;
  const liste = [
    ['cop', 38.46966, 27.07411, '2043 Sokak köşesi', 7, 'inceleniyor', 9, 'Konteyner dolup taşıyor, poşetler kaldırımda kalıyor.'],
    ['cop', 38.46735, 27.0698, 'Opera Caddesi, sahil tarafı', 3, 'bildirildi', 4, 'Sahil yolunda piknik atıkları birikmiş.'],
    ['cop', 38.47336, 27.08256, 'Cahar Dudayev Bulvarı', 2, 'cozuldu', 21, 'Yol kenarına moloz bırakılmış.'],
    ['su', 38.46952, 27.07968, 'Peynircioğlu Deresi yanı', 5, 'inceleniyor', 6, 'Kaldırımın altından iki gündür su geliyor.'],
    ['su', 38.47215, 27.07559, 'Aziz Nesin Bulvarı', 4, 'cozuldu', 18, 'Sulama borusu patlak, yola su akıyor.'],
    ['yesil', 38.47349, 27.07252, 'Semra Aksu Atletizm Parkı', 6, 'bildirildi', 5, 'Yeni dikilen fidanlar kırılmış.'],
    ['yesil', 38.4718, 27.08229, 'Peynircioğlu Deresi Parkı', 2, 'cozuldu', 25, 'Çimlerin üzerinden araç geçmiş.'],
    ['lamba', 38.46806, 27.06662, 'Opera Caddesi, batı ucu', 8, 'bildirildi', 11, 'Üç lamba arka arkaya yanmıyor, akşam çok karanlık.'],
    ['lamba', 38.46877, 27.07127, 'Opera Caddesi', 3, 'cozuldu', 16, 'Lamba sürekli yanıp sönüyor.'],
    ['geri', 38.47046, 27.07729, 'Mavişehir 1. Etap', 4, 'bildirildi', 7, 'Cam kumbarası yok, en yakını çok uzakta.'],
    ['geri', 38.47073, 27.07161, 'Mavişehir 2. Etap', 2, 'inceleniyor', 8, 'Kâğıt kutusunun kapağı kırık, içi ıslanıyor.'],
    ['diger', 38.46735, 27.07706, 'Sahil yolu', 5, 'inceleniyor', 10, 'Kaldırım taşları kalkmış, bebek arabası geçemiyor.'],
  ];
  return liste.map(([kat, lat, lng, yer, kisi, durum, gunOnce, not], i) => {
    const t0 = simdi - gunOnce * G;
    const adim = (gunOnce * G * 0.5) / kisi;
    const s = {
      id: 'ornek' + i, kat, lat, lng, yer, durum: 'bildirildi', gizli: false, ornek: true,
      gecmis: [{ durum: 'bildirildi', t: t0 }],
      bildirimler: Array.from({ length: kisi }, (_, k) => ({ kim: 'komsu' + k, not: k ? '' : not, foto: null, t: t0 + k * adim })),
    };
    if (durum !== 'bildirildi') durumDegistir(s, 'inceleniyor', t0 + gunOnce * G * 0.55);
    if (durum === 'cozuldu') durumDegistir(s, 'cozuldu', t0 + gunOnce * G * 0.8);
    return s;
  });
}

// Sunumda dolu bir profil göstermek için bazı örneklere "ben"i ilk bildiren olarak ekler.
function ornekProfilEkle(sorunlar) {
  for (const id of ['ornek7', 'ornek8', 'ornek4', 'ornek0']) {
    const s = sorunlar.find((x) => x.id === id);
    if (s && !benimMi(s)) s.bildirimler[0].kim = 'ben';
  }
}
