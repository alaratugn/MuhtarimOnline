const test = require('node:test');
const assert = require('node:assert');
const m = require('../js/mantik.js');
const A = { lat: 38.4700, lng: 27.0750 };
const G = 86400000, T = new Date(2026, 0, 10, 12).getTime();
const ekle = (l, o) => m.bildirimEkle(l, { kat: 'su', ...A, t: T, ...o });

test('yakındaki aynı sorun tek noktada toplanır ve kişi sayılır', () => {
  const l = [];
  assert.equal(ekle(l, { kim: 'x' }).sonuc, 'yeni');
  assert.equal(ekle(l, { lat: 38.4703 }).sonuc, 'eklendi');
  assert.equal(l.length, 1);
  assert.equal(m.bildirenSayisi(l[0]), 2);
});
test('aynı kişi aynı sorunu iki kez sayamaz', () => {
  const l = []; ekle(l); assert.equal(ekle(l).sonuc, 'zaten'); assert.equal(m.bildirenSayisi(l[0]), 1);
});
test('farklı kategori, uzak nokta ve çözülmüş sorun birleştirilmez', () => {
  const l = []; ekle(l);
  assert.equal(ekle(l, { kat: 'cop' }).sonuc, 'yeni');
  assert.equal(ekle(l, { lat: 38.4720 }).sonuc, 'yeni');
  m.durumDegistir(l[0], 'cozuldu');
  assert.equal(ekle(l).sonuc, 'yeni');
});
test('Selam: 5 bildirim + 10 komşu + 20 çözüm', () => {
  const l = []; const { sorun } = ekle(l);
  assert.equal(m.selamHesapla(l).toplam, 5);
  ekle(l, { kim: 'x', t: T + 1 }); ekle(l, { kim: 'y', t: T + 2 });
  assert.equal(m.selamHesapla(l).toplam, 15);
  m.durumDegistir(sorun, 'cozuldu', T + G);
  const s = m.selamHesapla(l);
  assert.equal(s.toplam, 35); assert.equal(s.rutbe.ad, 'Balkon Gözcüsü');
  sorun.gizli = true; assert.equal(m.selamHesapla(l).toplam, 0);
});
test('sonradan katılan kişi destek puanı almaz', () => {
  const l = []; ekle(l, { kim: 'x', t: T - 5 }); ekle(l); assert.equal(m.selamHesapla(l).toplam, 5);
});
test('günde en çok 3 bildirim puan getirir', () => {
  const l = []; for (let i = 0; i < 5; i++) ekle(l, { lat: 38.466 + i * 0.002, t: T + i });
  assert.equal(l.length, 5); assert.equal(m.selamHesapla(l).toplam, 15);
});
test('durum geri alınırsa sonraki aşamalar silinir', () => {
  const l = []; const { sorun } = ekle(l);
  m.durumDegistir(sorun, 'inceleniyor'); m.durumDegistir(sorun, 'cozuldu'); m.durumDegistir(sorun, 'inceleniyor');
  assert.deepEqual(sorun.gecmis.map((g) => g.durum), ['bildirildi', 'inceleniyor']);
});
