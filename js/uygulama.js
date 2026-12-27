// Ekranlar ve etkileşim. Veriler yalnızca bu cihazın tarayıcısında (localStorage) tutulur.
const $ = (id) => document.getElementById(id);
const kac = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ANAHTAR = 'muhtarim-online-v1';
const GERCEK_BASVURU = 'Bu bir öğrenci projesi demosudur, bildirimler belediyeye iletilmez. Gerçek başvuru için <b>ALO 153</b>’ü ara.';

let D = yukle();
let kat = null;            // harita ve liste süzgeci
let listeTur = 'hepsi';    // hepsi | benim | cozuldu
let taslak = null;         // hazırlanmakta olan bildirim
let secim = false;         // haritada yer seçiliyor mu

function yukle() {
  try {
    const v = JSON.parse(localStorage.getItem(ANAHTAR));
    if (v && Array.isArray(v.sorunlar)) return v;
  } catch (e) { /* depolama yoksa örnekle başla */ }
  return { sorunlar: ornekSorunlar(), selamAcik: true };
}
function kaydet() {
  try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); return true; }
  catch (e) { bilgi('Kayıt alanı dolu. Fotoğraf bu oturumdan sonra saklanmayabilir.'); return false; }
}
let bilgiZ;
function bilgi(m) { const b = $('bilgi'); b.textContent = m; b.classList.add('acik'); clearTimeout(bilgiZ); bilgiZ = setTimeout(() => b.classList.remove('acik'), 3500); }

const tarih = (t) => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
function once(t) {
  const g = Math.floor((Date.now() - t) / 86400000);
  return g < 1 ? 'bugün' : g === 1 ? 'dün' : g < 30 ? g + ' gün önce' : tarih(t);
}
const bul = (id) => D.sorunlar.find((s) => s.id === id);
const durumEt = (s) => `<span class="durum ${s.durum}">${DURUMLAR[s.durum]}</span>`;
const kisiMetni = (s) => { const n = bildirenSayisi(s); return benimMi(s) ? (n === 1 ? 'Şimdilik tek bildiren sensin' : `Sen ve ${n - 1} komşun bildirdi`) : `${n} kişi bu sorunu bildirdi`; };

/* ---------- Görünümler ---------- */
const GORUNUM = ['harita', 'bildirimler', 'mahallem', 'yonetim'];
const gorunum = () => { const h = location.hash.slice(1); return GORUNUM.includes(h) ? h : 'harita'; };

function ciz() {
  const g = gorunum();
  document.body.dataset.gorunum = g;
  document.querySelectorAll('.alt a').forEach((a) => (a.dataset.g === g ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  harita.goster(D.sorunlar, kat, (s) => { if (!secim) ayrinti(s.id); });
  if (secim) harita.igneSoluk(true);
  suzgecCiz();
  const s = selamHesapla(D.sorunlar);
  $('ustSelam').hidden = !D.selamAcik;
  $('ustSelam').textContent = s.toplam + ' Selam';
  $('panel').innerHTML = { harita: listeEkrani, bildirimler: listeEkrani, mahallem: () => mahallemEkrani(s), yonetim: yonetimEkrani }[g]();
}

function suzgecCiz() {
  $('suzgec').innerHTML = `<button type="button" data-kat="" aria-pressed="${!kat}">Hepsi</button>` +
    Object.entries(KATEGORILER).map(([k, v]) => `<button type="button" data-kat="${k}" aria-pressed="${kat === k}" style="--k:${v.renk}">${simge(k)}${v.ad}</button>`).join('');
}

function listeEkrani() {
  const l = D.sorunlar.filter((s) => !s.gizli && (!kat || s.kat === kat))
    .filter((s) => (listeTur === 'benim' ? benimMi(s) : listeTur === 'cozuldu' ? s.durum === 'cozuldu' : true))
    .sort((a, b) => (a.durum === 'cozuldu') - (b.durum === 'cozuldu') || bildirenSayisi(b) - bildirenSayisi(a) || b.gecmis[0].t - a.gecmis[0].t);
  const acik = D.sorunlar.filter((s) => !s.gizli && s.durum !== 'cozuldu');
  const kisi = acik.reduce((a, s) => a + bildirenSayisi(s), 0);
  const btn = (k, ad) => `<button type="button" data-tur="${k}" aria-pressed="${listeTur === k}">${ad}</button>`;
  return `<div class="basi"><h1>Mahallede neler var?</h1><p>${acik.length} açık sorun için ${kisi} bildirim yapıldı. En çok bildirilen en üstte.</p></div>
  <div class="secim" role="group" aria-label="Listeyi süz">${btn('hepsi', 'Hepsi')}${btn('benim', 'Benimkiler')}${btn('cozuldu', 'Çözülenler')}</div>
  ${kat ? `<p class="kucuk">Yalnızca ${KATEGORILER[kat].ad.toLocaleLowerCase('tr')} gösteriliyor. <a href="#" data-katsil>Süzgeci kaldır</a></p>` : ''}
  ${l.length ? `<ul class="liste">${l.map((s) => `<li><button type="button" class="satir" data-ac="${kac(s.id)}" style="--k:${KATEGORILER[s.kat].renk}">
    <span class="kisi">${bildirenSayisi(s)}<small>kişi</small></span>
    <span><b>${KATEGORILER[s.kat].ad}</b>${kac(s.yer)}<span class="meta">${durumEt(s)}<span>${once(s.gecmis[0].t)}</span>${benimMi(s) ? '<span>Sen de bildirdin</span>' : ''}</span></span></button></li>`).join('')}</ul>`
    : `<p style="padding:24px 0">${listeTur === 'benim' ? 'Henüz bildirimin yok. Aşağıdaki <b>Bildir</b> düğmesiyle ilkini yap.' : 'Bu süzgeçte sorun yok.'}</p>`}`;
}

function mahallemEkrani(s) {
  const g = D.sorunlar.filter((x) => !x.gizli), say = (d) => g.filter((x) => x.durum === d).length;
  const park = `<div class="park">${parkCiz(D.sorunlar)}</div>
  <div class="basi"><h1>Mahalle Parkı</h1><p>Her bildirim bir tohum eker. İncelenince fidan, çözülünce ağaç olur. Şu an ${say('bildirildi')} tohum, ${say('inceleniyor')} fidan ve ${say('cozuldu')} ağaç var.</p></div>`;
  if (!D.selamAcik) return park;
  const o = s.sonraki ? Math.round(((s.toplam - s.rutbe.esik) / (s.sonraki.esik - s.rutbe.esik)) * 100) : 100;
  return `${park}<div class="sutun">
  <section><h2>${s.rutbe.ad}</h2><p style="margin:4px 0 10px">${s.toplam} Selam topladın.${s.sonraki ? ` ${s.sonraki.ad} olmana ${s.sonraki.esik - s.toplam} Selam kaldı.` : ' Mahallenin en yüksek rütbesindesin.'}</p>
  <div class="cubuk" role="img" aria-label="Sonraki rütbeye ilerleme: yüzde ${o}"><i style="width:${o}%"></i></div></section>
  <section><h2 style="margin-bottom:12px">Rozetler</h2><div class="rozetler">${s.rozetler.map((r) => `<div class="rozet ${r.kazanildi ? 'var' : ''}" style="--k:${KATEGORILER[r.kat].renk}"><span class="simge">${simge(r.kat)}</span><b>${r.ad}</b><span class="kucuk">${r.kazanildi ? 'Kazanıldı' : `${r.sayi}/${PUAN.rozetEsigi} bildirim`}</span></div>`).join('')}</div></section>
  <section><h2 style="margin-bottom:6px">Rütbeler</h2><ul class="rutbeler">${RUTBELER.map((r) => `<li class="${r === s.rutbe ? 'simdi' : ''}"><span>${r.ad}</span><span>${r.esik} Selam</span></li>`).join('')}</ul></section>
  <section><h2 style="margin-bottom:6px">Selam nasıl toplanır?</h2>
    <div class="hareket"><b>+${PUAN.bildirim}</b><span>Sorun bildirince (günde en çok ${PUAN.gunlukBildirim} bildirim puan getirir)</span></div>
    <div class="hareket"><b>+${PUAN.destek}</b><span>Bildirdiğin sorunu bir komşun da bildirince</span></div>
    <div class="hareket"><b>+${PUAN.cozum}</b><span>Bildirdiğin sorun çözülünce</span></div></section>
  ${s.hareketler.length ? `<section><h2 style="margin-bottom:6px">Son hareketlerin</h2>${s.hareketler.slice(0, 8).map((h) => `<div class="hareket"><b>+${h.puan}</b><span>${h.neden}<br><span class="kucuk">${KATEGORILER[h.sorun.kat].ad}, ${once(h.t)}</span></span></div>`).join('')}</section>` : ''}</div>`;
}

function yonetimEkrani() {
  const l = [...D.sorunlar].sort((a, b) => b.gecmis[0].t - a.gecmis[0].t);
  return `<div class="basi"><h1>Yönetim</h1><p>Sunum için yönetici gözünden ekran. Gerçek sürümde bu bölüme yalnızca yetkili kişiler girebilir.</p></div>
  <label class="anahtar"><input type="checkbox" id="selamAc" ${D.selamAcik ? 'checked' : ''}> Selam puanı ve rütbeler açık</label>
  <div class="dugmeler" style="margin:8px 0 14px"><button type="button" class="ikincil" data-is="profil">Örnek profil yükle</button><button type="button" class="tehlike" data-is="sifirla">Demoyu sıfırla</button></div>
  ${l.map((s) => `<div class="yon ${s.gizli ? 'gizli' : ''}" data-id="${kac(s.id)}"><div><b>${KATEGORILER[s.kat].ad}</b>, ${kac(s.yer)}<div class="kucuk">${bildirenSayisi(s)} kişi, ${once(s.gecmis[0].t)}${s.gizli ? ', gizlendi' : ''}${s.ornek ? '' : ', bu cihazdan'}</div></div>
    <select aria-label="Durum: ${KATEGORILER[s.kat].ad}, ${kac(s.yer)}">${Object.entries(DURUMLAR).map(([k, v]) => `<option value="${k}" ${s.durum === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <div class="dugmeler"><button type="button" class="ikincil" data-is="komsu" ${s.durum === 'cozuldu' ? 'hidden' : ''}>Komşu bildirimi ekle</button><button type="button" class="ikincil" data-is="gizle">${s.gizli ? 'Yeniden göster' : 'Gizle'}</button></div></div>`).join('')}`;
}

/* ---------- Kart ---------- */
const kart = $('kart');
function kartAc(h) { kart.innerHTML = `<div class="ic">${h}</div>`; if (!kart.open) kart.showModal(); kart.scrollTop = 0; }
const kapatBtn = '<button type="button" class="kapat" data-kapat aria-label="Kapat">×</button>';

function ayrinti(id) {
  const s = bul(id); if (!s) return;
  const k = KATEGORILER[s.kat], sira = Object.keys(DURUMLAR);
  const notlar = s.bildirimler.filter((b) => b.not), foto = s.bildirimler.find((b) => b.foto);
  const acikBen = s.durum !== 'cozuldu' && !benimMi(s);
  kartAc(`<div class="kbas" style="--k:${k.renk}"><span class="simge">${simge(s.kat)}</span><div><h2>${k.ad}</h2><p>${kac(s.yer)}</p></div>${kapatBtn}</div>
  <div class="buyuk"><b>${bildirenSayisi(s)}</b><span>${kisiMetni(s)}</span></div>
  <ol class="asama">${sira.map((d) => { const g = s.gecmis.find((x) => x.durum === d); return `<li class="${sira.indexOf(d) <= sira.indexOf(s.durum) ? 'ok' : ''}"><b>${DURUMLAR[d]}</b>${g ? tarih(g.t) : sira.indexOf(d) < sira.indexOf(s.durum) ? '' : 'Bekliyor'}</li>`; }).join('')}</ol>
  ${foto ? `<img class="foto" src="${kac(foto.foto)}" alt="Bildirime eklenen fotoğraf">` : ''}
  ${notlar.slice(-4).map((b) => `<p class="not">“${kac(b.not)}” <span class="kucuk">${b.kim === 'ben' ? 'Sen' : 'Bir komşun'}, ${once(b.t)}</span></p>`).join('')}
  ${acikBen ? `<button type="button" class="ana" data-aynisi="${kac(s.id)}">Aynı sorunu bildir</button>` : ''}
  <p class="kucuk">${s.ornek ? 'Bu kayıt örnek veridir. ' : ''}${GERCEK_BASVURU}</p>`);
}

/* ---------- Bildirim akışı: yer seç, formu doldur, gönder ---------- */
function yerSec() {
  location.hash = 'harita'; ciz();
  if (kart.open) kart.close();
  secim = true; document.body.classList.add('yer-sec');
  $('nisan').hidden = $('yerCubugu').hidden = false;
  harita.igneSoluk(true);
  setTimeout(() => { harita.map.invalidateSize(); if (harita.map.getZoom() < 16) harita.map.setZoom(16); yerDenetle(); }, 50);
}
function yerBitir() { secim = false; document.body.classList.remove('yer-sec'); $('nisan').hidden = $('yerCubugu').hidden = true; harita.igneSoluk(false); }
function yerDenetle() {
  if (!secim) return;
  const c = harita.map.getCenter(), ic = bolgeIcinde(c.lat, c.lng);
  $('yerTamam').disabled = !ic;
  $('yerBilgi').textContent = ic ? 'Haritayı kaydır, iğneyi sorunun üstüne getir.' : 'Burası pilot bölgenin dışında. İğneyi Mavişehir’e getir.';
}

function form() {
  const t = taslak;
  kartAc(`<div class="kbas"><div><h2>Sorunu bildir</h2></div>${kapatBtn}</div>
  <form id="f" class="sutun" style="gap:18px">
    <fieldset><legend>Ne gördün?</legend><div class="katlar">${Object.entries(KATEGORILER).map(([k, v]) => `<label style="--k:${v.renk}"><input type="radio" name="kat" value="${k}" ${t.kat === k ? 'checked' : ''} required>${simge(k)}${v.ad}</label>`).join('')}</div></fieldset>
    <div id="ayni"></div>
    <div><label class="lbl" for="fYer">Yerin kısa tarifi (isteğe bağlı)</label><input class="dosya" id="fYer" maxlength="60" placeholder="Örneğin: park girişi" value="${kac(t.yer)}"></div>
    <div><label class="lbl" for="fNot">Kısa açıklama (isteğe bağlı)</label><textarea id="fNot" maxlength="280" placeholder="Ne zamandır böyle, nasıl bir durum?">${kac(t.not)}</textarea></div>
    <div><label class="lbl" for="fFoto">Fotoğraf (isteğe bağlı)</label><input class="dosya" id="fFoto" type="file" accept="image/*"><div id="onizleme">${t.foto ? `<img class="foto" style="margin-top:8px" src="${t.foto}" alt="Seçtiğin fotoğraf">` : ''}</div>
    <p class="kucuk" style="margin-top:6px">Yüz, plaka, isim veya ev adresi paylaşma.</p></div>
    <div class="dugmeler"><button type="button" class="ikincil" id="yeriDegis">Yeri değiştir</button><button class="ana">Bildir</button></div>
    <p class="kucuk">${GERCEK_BASVURU}</p>
  </form>`);
  ayniGoster();
}
function ayniGoster() {
  const y = $('ayni'); if (!y) return;
  const s = taslak.kat && ayniSorun(D.sorunlar, taslak.kat, taslak);
  y.innerHTML = !s ? '' : benimMi(s) ? '<p class="haber">Bu sorunu zaten bildirdin, bir kişi bir kez sayılır.</p>'
    : `<p class="haber mavi"><b>Bu sorunu ${bildirenSayisi(s)} kişi bildirdi.</b> Senin bildirimin aynı noktaya eklenecek ve ${bildirenSayisi(s) + 1} kişi olacaksınız.</p>`;
}
// Küçültmek için yeniden çizmek, fotoğraftaki gizli konum bilgisini de siler.
async function fotoKucult(dosya) {
  const url = URL.createObjectURL(dosya);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const o = Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * o); c.height = Math.round(im.naturalHeight * o);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.72);
  } finally { URL.revokeObjectURL(url); }
}
function gonder() {
  const onceki = selamHesapla(D.sorunlar);
  const { sorun, sonuc } = bildirimEkle(D.sorunlar, taslak);
  if (sonuc === 'zaten') { ayrinti(sorun.id); bilgi('Bu sorunu zaten bildirdin.'); return; }
  kaydet(); taslak = null; ciz();
  const s = selamHesapla(D.sorunlar), n = bildirenSayisi(sorun), art = s.toplam - onceki.toplam;
  kartAc(`<div class="ic sonuc" style="padding:8px 0 0">
    ${D.selamAcik ? `<div class="puan">+${art}</div><h2>${art ? 'Selam kazandın' : 'Bildirimin eklendi'}</h2>${art ? '' : `<p>Bugünkü ${PUAN.gunlukBildirim} puanlı bildirim hakkını kullandın.</p>`}` : '<h2>Bildirimin eklendi</h2>'}
    <p>${n === 1 ? 'Bu sorunu ilk bildiren sensin.' : `Bu sorunu bildiren ${n}. kişisin.`} ${sonuc === 'yeni' ? 'Mahalle parkına bir tohum ektin.' : ''}</p>
    ${D.selamAcik && s.rutbe !== onceki.rutbe ? `<p class="haber mavi">Yeni rütben: <b>${s.rutbe.ad}</b></p>` : ''}
    <div class="dugmeler" style="width:100%"><button type="button" class="ikincil" data-git="mahallem">Parkı gör</button><button type="button" class="ana" data-ac="${sorun.id}">Bildirimi gör</button></div>
    <p class="kucuk">${GERCEK_BASVURU}</p></div>`);
}

/* ---------- Olaylar ---------- */
document.querySelectorAll('.alt a').forEach((a) => { const [i, ad] = { harita: ['harita', 'Harita'], bildirimler: ['liste', 'Bildirimler'], mahallem: ['agac', 'Mahallem'], yonetim: ['ayar', 'Yönetim'] }[a.dataset.g]; a.innerHTML = simge(i) + ad; });
$('bildirBtn').innerHTML = `<span>${simge('arti')}</span>Bildir`;
$('bildirBtn').onclick = () => { taslak = { kat, not: '', yer: '', foto: null }; yerSec(); };

addEventListener('hashchange', () => { if (secim && gorunum() !== 'harita') { yerBitir(); taslak = null; } ciz(); $('panel').scrollTop = 0; setTimeout(() => harita.map.invalidateSize(), 0); });
harita.map.on('move', yerDenetle);
$('yerVazgec').onclick = () => { yerBitir(); taslak = null; };
$('yerTamam').onclick = () => { const c = harita.map.getCenter(); taslak.lat = +c.lat.toFixed(4); taslak.lng = +c.lng.toFixed(4); yerBitir(); form(); };
$('yerKonum').onclick = () => {
  if (!navigator.geolocation) return bilgi('Bu cihazda konum kullanılamıyor. İğneyi elle yerleştir.');
  navigator.geolocation.getCurrentPosition(
    ({ coords: c }) => (bolgeIcinde(c.latitude, c.longitude) ? harita.map.setView([c.latitude, c.longitude], 17) : bilgi('Şu an Mavişehir dışındasın. İğneyi elle yerleştir.')),
    () => bilgi('Konum alınamadı. İğneyi elle yerleştir.'), { timeout: 8000 });
};
$('suzgec').onclick = (e) => { const b = e.target.closest('[data-kat]'); if (b) { kat = b.dataset.kat || null; const x = $('suzgec').scrollLeft; ciz(); $('suzgec').scrollLeft = x; } };

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-ac],[data-id][role=button],[data-tur],[data-katsil],[data-kapat],[data-git],[data-aynisi],[data-is]');
  if (!t) return;
  const d = t.dataset;
  if ('kapat' in d) kart.close();
  else if (d.tur) { listeTur = d.tur; ciz(); }
  else if ('katsil' in d) { e.preventDefault(); kat = null; ciz(); }
  else if (d.git) { kart.close(); location.hash = d.git; }
  else if (d.aynisi) { const s = bul(d.aynisi); taslak = { kat: s.kat, lat: s.lat, lng: s.lng, yer: s.yer, not: '', foto: null }; form(); }
  else if (d.is) yonetimIsi(d.is, t);
  else ayrinti(d.ac || d.id);
});
document.addEventListener('keydown', (e) => { const g = e.target.closest?.('g[data-id]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ayrinti(g.dataset.id); } });
kart.addEventListener('click', (e) => { if (e.target === kart) kart.close(); if (e.target.id === 'yeriDegis') { formuOku(); yerSec(); harita.map.setView([taslak.lat, taslak.lng], 17); } });

const formuOku = () => { taslak.not = $('fNot').value.trim(); taslak.yer = $('fYer').value.trim(); };
kart.addEventListener('change', async (e) => {
  if (e.target.name === 'kat') { taslak.kat = e.target.value; ayniGoster(); }
  if (e.target.id === 'fFoto') {
    const f = e.target.files[0]; if (!f) return;
    const tt = taslak;
    try { tt.foto = await fotoKucult(f); if (taslak === tt && $('onizleme')) $('onizleme').innerHTML = `<img class="foto" style="margin-top:8px" src="${tt.foto}" alt="Seçtiğin fotoğraf">`; }
    catch (x) { bilgi('Bu fotoğraf açılamadı. JPG veya PNG dene.'); }
  }
});
kart.addEventListener('submit', (e) => { e.preventDefault(); if (!taslak) return; formuOku(); gonder(); });

$('panel').addEventListener('change', (e) => {
  if (e.target.id === 'selamAc') D.selamAcik = e.target.checked;
  else if (e.target.matches('.yon select')) { const s = bul(e.target.closest('.yon').dataset.id); durumDegistir(s, e.target.value); bilgi('Durum: ' + DURUMLAR[s.durum]); }
  else return;
  kaydet(); yerindeCiz();
});
function yerindeCiz() { const y = $('panel').scrollTop; ciz(); $('panel').scrollTop = y; }
function yonetimIsi(is, t) {
  if (is === 'sifirla') {
    if (t.dataset.emin !== '1') { t.dataset.emin = '1'; t.textContent = 'Eminsen tekrar bas'; return; }
    D = { sorunlar: ornekSorunlar(), selamAcik: true }; bilgi('Demo başa döndü.');
  } else if (is === 'profil') { ornekProfilEkle(D.sorunlar); bilgi('Örnek profil yüklendi. Mahallem ekranına bak.'); }
  else {
    const s = bul(t.closest('.yon').dataset.id);
    if (is === 'gizle') s.gizli = !s.gizli;
    if (is === 'komsu') { s.bildirimler.push({ kim: 'komsu' + s.bildirimler.length + '-' + Date.now(), not: '', foto: null, t: Date.now() }); bilgi(`Artık ${bildirenSayisi(s)} kişi bildirdi.`); }
  }
  kaydet(); yerindeCiz();
}

ciz();
// Telefona uygulama olarak eklenebilsin ve çevrimdışı açılsın (yalnızca kendi sitesinde yayınlandığında).
if (location.hostname.endsWith('github.io') && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
