// Uygulamanın kuralları: gruplama, Selam puanı, rütbeler. Ekranla ilgisi yoktur, testleri tests/ içindedir.
const KATEGORILER = {
  cop:   { ad: 'Çöp ve atık',        renk: '#8A5A2B', rozet: 'Çöp Dedektifi' },
  su:    { ad: 'Su kaçağı veya israfı', renk: '#0E7FB8', rozet: 'Damlaya Damlaya' },
  yesil: { ad: 'Yeşil alan',         renk: '#2B8548', rozet: 'Yeşil Parmak' },
  lamba: { ad: 'Sokak lambası',      renk: '#B97800', rozet: 'Gece Bekçisi' },
  geri:  { ad: 'Geri dönüşüm eksikliği', renk: '#6B4FBB', rozet: 'Dönüşüm Ustası' },
  diger: { ad: 'Diğer',              renk: '#56616F', rozet: null },
};
const DURUMLAR = { bildirildi: 'Bildirildi', inceleniyor: 'İnceleniyor', cozuldu: 'Çözüldü' };
const RUTBELER = [
  { ad: 'Yeni Taşınan', esik: 0 },
  { ad: 'Balkon Gözcüsü', esik: 15 },
  { ad: 'Mahallenin Gülü', esik: 50 },
  { ad: 'Bakkalın Sağ Kolu', esik: 120 },
  { ad: 'Fahri Muhtar', esik: 250 },
];
const PUAN = { bildirim: 5, destek: 10, cozum: 20, gunlukBildirim: 3, rozetEsigi: 3 };
const AYNI_SORUN_METRE = 60;
// Uygulamanın kabul ettiği alan: Mavişehir ve yakın çevresi
const BOLGE = { guney: 38.4643, bati: 27.0648, kuzey: 38.4835, dogu: 27.0845 };

const bolgeIcinde = (lat, lng) =>
  lat >= BOLGE.guney && lat <= BOLGE.kuzey && lng >= BOLGE.bati && lng <= BOLGE.dogu;

function mesafe(a, b) {
  const r = Math.PI / 180;
  const x = (b.lng - a.lng) * r * Math.cos(((a.lat + b.lat) / 2) * r);
  const y = (b.lat - a.lat) * r;
  return Math.hypot(x, y) * 6371000;
}

const bildirenSayisi = (s) => new Set(s.bildirimler.map((b) => b.kim)).size;
const benimMi = (s) => s.bildirimler.some((b) => b.kim === 'ben');

// Aynı kategoride, yakında ve hâlâ açık olan en yakın sorun
function ayniSorun(sorunlar, kat, konum) {
  let en = null, enM = AYNI_SORUN_METRE;
  for (const s of sorunlar) {
    if (s.kat !== kat || s.gizli || s.durum === 'cozuldu') continue;
    const m = mesafe(s, konum);
    if (m <= enM) { en = s; enM = m; }
  }
  return en;
}

// Bildirimi uygun soruna ekler, yoksa yeni sorun açar.
function bildirimEkle(sorunlar, { kat, lat, lng, yer, not, foto, kim = 'ben', t = Date.now() }) {
  const bildirim = { kim, not: not || '', foto: foto || null, t };
  const var_ = ayniSorun(sorunlar, kat, { lat, lng });
  if (var_) {
    if (var_.bildirimler.some((b) => b.kim === kim)) return { sorun: var_, sonuc: 'zaten' };
    var_.bildirimler.push(bildirim);
    return { sorun: var_, sonuc: 'eklendi' };
  }
  const sorun = {
    id: 's' + t.toString(36) + Math.random().toString(36).slice(2, 6),
    kat, lat: +lat.toFixed(4), lng: +lng.toFixed(4), yer: yer || 'Mavişehir',
    durum: 'bildirildi', gecmis: [{ durum: 'bildirildi', t }], bildirimler: [bildirim], gizli: false,
  };
  sorunlar.push(sorun);
  return { sorun, sonuc: 'yeni' };
}

function durumDegistir(sorun, durum, t = Date.now()) {
  const sira = Object.keys(DURUMLAR);
  sorun.gecmis = sorun.gecmis.filter((g) => sira.indexOf(g.durum) < sira.indexOf(durum));
  sorun.gecmis.push({ durum, t });
  sorun.durum = durum;
}

const gun = (t) => { const d = new Date(t); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };

// Selam her seferinde bildirimlerden yeniden hesaplanır. Gizlenen bildirimin puanı bu yüzden kendiliğinden düşer.
function selamHesapla(sorunlar) {
  const hareketler = [], gunluk = {}, rozetSayaci = {};
  const benim = sorunlar.filter((s) => !s.gizli && benimMi(s))
    .map((s) => ({ s, t: s.bildirimler.find((b) => b.kim === 'ben').t }))
    .sort((a, b) => a.t - b.t);
  for (const { s, t } of benim) {
    const g = gun(t);
    gunluk[g] = (gunluk[g] || 0) + 1;
    // Günlük sınırı aşan bildirimler haritada görünür ama hiç puan getirmez.
    const puanli = gunluk[g] <= PUAN.gunlukBildirim;
    rozetSayaci[s.kat] = (rozetSayaci[s.kat] || 0) + 1;
    if (!puanli) continue;
    hareketler.push({ t, puan: PUAN.bildirim, neden: 'Bildirim yaptın', sorun: s });
    const destek = s.bildirimler.filter((b) => b.kim !== 'ben' && b.t > t).sort((a, b) => a.t - b.t)[0];
    if (destek) hareketler.push({ t: destek.t, puan: PUAN.destek, neden: 'Bir komşun da bildirdi', sorun: s });
    const c = s.gecmis.find((x) => x.durum === 'cozuldu');
    if (c) hareketler.push({ t: c.t, puan: PUAN.cozum, neden: 'Sorun çözüldü', sorun: s });
  }
  const toplam = hareketler.reduce((a, h) => a + h.puan, 0);
  const i = RUTBELER.reduce((k, r, n) => (toplam >= r.esik ? n : k), 0);
  const rozetler = Object.entries(KATEGORILER).filter(([, k]) => k.rozet).map(([kat, k]) => ({
    kat, ad: k.rozet, sayi: Math.min(rozetSayaci[kat] || 0, PUAN.rozetEsigi), kazanildi: (rozetSayaci[kat] || 0) >= PUAN.rozetEsigi,
  }));
  return { toplam, rutbe: RUTBELER[i], sonraki: RUTBELER[i + 1] || null, rozetler, hareketler: hareketler.sort((a, b) => b.t - a.t) };
}

if (typeof module !== 'undefined') module.exports = {
  KATEGORILER, DURUMLAR, RUTBELER, PUAN, mesafe, bildirenSayisi, benimMi, ayniSorun, bildirimEkle, durumDegistir, selamHesapla, bolgeIcinde,
};
