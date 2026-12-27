// Harita: yerleşik sade Mavişehir çizimi + sorun iğneleri. İnternetten harita karosu yüklemez.
const SIMGE = {
  cop: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  su: '<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  yesil: '<path d="M5 19C4 9 10 4 20 4c0 10-5 15-13 13M5 21c1-5 4-9 9-11"/>',
  lamba: '<path d="M9 18h6M10 21h4M8.500 15A6 6 0 1 1 15.500 15v0H8.500z"/>',
  geri: '<path d="M7 9l3-5h4l2.500 4M18 11l3 5-2 4h-4M9 20H5l-2-4 2.500-4"/><path d="M17 4.500l-.5 3.500-3.500-.5M17 17.500L14.500 20l2.500 2.500M2.500 12.500l3-.8.9 3"/>',
  diger: '<path d="M12 4v10"/><circle cx="12" cy="19" r=".8"/>',
  harita: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  liste: '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  arti: '<path d="M12 5v14M5 12h14"/>',
  agac: '<path d="M12 21v-7M12 16l-3-2M12 3a5 5 0 0 0-4.500 7A4 4 0 0 0 9 17h6a4 4 0 0 0 1.500-7A5 5 0 0 0 12 3z"/>',
  ayar: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>',
};
const simge = (ad) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMGE[ad]}</svg>`;

const harita = (() => {
  const V = HARITA_VERISI;
  const map = L.map('map', { zoomControl: false, attributionControl: false, minZoom: 14, maxZoom: 18, zoomSnap: 0.5, maxBounds: [[38.4570, 27.0540], [38.4870, 27.0980]], maxBoundsViscosity: 0.9 });
  L.control.zoom({ position: 'bottomright', zoomInTitle: 'Yakınlaş', zoomOutTitle: 'Uzaklaş' }).addTo(map);
  L.control.attribution({ position: 'bottomleft', prefix: false }).addTo(map).addAttribution('Harita: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap katkıcıları</a>');
  const genis = matchMedia('(min-width:900px)').matches;
  map.setView(genis ? [38.4702, 27.0742] : [38.4695, 27.0747], genis ? 16 : 14.5);

  const ciz = L.svg({ padding: 0.6 });
  const alan = (l, fill, ek) => l.forEach((p) => L.polygon(p, { renderer: ciz, interactive: false, stroke: false, fillColor: fill, fillOpacity: 1, ...ek }).addTo(map));
  const yollar = [];
  const cizgi = (l, color, w, ek) => l.forEach((p) => yollar.push([L.polyline(p, { renderer: ciz, interactive: false, color, opacity: 1, lineJoin: 'round', lineCap: 'round', smoothFactor: 0.5, ...ek }).addTo(map), w]));
  alan(V.kara, '#F5F2EA');
  cizgi(V.kum, '#F5F2EA', 11);
  alan(V.park, '#BFE0B4');
  cizgi(V.dere, '#A9D3E6', 13);
  alan(V.golet, '#A9D3E6');
  alan(V.bina, '#DCD5C6');
  cizgi(V.yol, '#D9D2C3', 9.5); cizgi(V.yol, '#FFFFFF', 7);
  L.circle(V.albatros, { renderer: ciz, interactive: false, radius: 58, color: '#DCD5C6', fill: false }).addTo(map);
  cizgi(V.ana, '#DDAE4E', 16); cizgi(V.ana, '#FFD98A', 12.5);
  cizgi(V.ray, '#7C8798', 3); cizgi(V.ray, '#fff', 1.5, { dashArray: '7 7' });
  const etiketler = L.layerGroup(V.etiket.map(([ad, a, b]) => L.marker([a, b], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'etiket', html: ad }) })));
  const olcek = () => {
    const k = 2 ** (map.getZoom() - 16.5);
    yollar.forEach(([y, w]) => y.setStyle({ weight: Math.max(1, w * k) }));
    map.getZoom() >= 16 ? etiketler.addTo(map) : etiketler.remove();
  };
  map.on('zoomend', olcek); olcek();

  const igneler = L.layerGroup().addTo(map);
  function goster(sorunlar, kat, tikla) {
    igneler.clearLayers();
    for (const s of sorunlar) {
      if (s.gizli || (kat && s.kat !== kat)) continue;
      const n = bildirenSayisi(s), k = KATEGORILER[s.kat];
      const b = Math.min(38 + n * 2, 58);
      const icon = L.divIcon({ className: 'igne ' + s.durum, html: simge(s.kat) + `<i>${n}</i>`, iconSize: [b, b] });
      const m = L.marker([s.lat, s.lng], { icon, title: `${k.ad}, ${n} kişi bildirdi`, alt: `${k.ad}, ${n} kişi bildirdi, ${DURUMLAR[s.durum]}`, zIndexOffset: n * 10 });
      m.on('click', () => tikla(s)).addTo(igneler);
      m.getElement().style.setProperty('--k', k.renk);
      m.getElement().style.setProperty('--b', b + 'px');
    }
  }
  return { map, goster, igneSoluk: (v) => document.querySelectorAll('.igne').forEach((e) => e.classList.toggle('soluk', v)) };
})();
