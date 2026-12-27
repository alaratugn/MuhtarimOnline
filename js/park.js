// Mahalle Parkı: her sorun bir bitkidir. Bildirildi = tohum, inceleniyor = fidan, çözüldü = ağaç.
function parkCiz(sorunlar) {
  const W = 420, H = 270;
  const s = [...sorunlar].filter((x) => !x.gizli).sort((a, b) => a.gecmis[0].t - b.gecmis[0].t).slice(-30);
  const sutun = s.length > 18 ? 10 : 6, sira = Math.max(1, Math.ceil(s.length / sutun));
  const r = (i) => { const x = Math.sin(i * 127.1 + 3) * 43758.5; return x - Math.floor(x); };
  const bitki = (x, i) => {
    const row = Math.floor(i / sutun), col = i % sutun;
    const px = 38 + (col + (row % 2) * 0.45) * ((W - 80) / sutun) + r(i) * 14;
    const py = 176 + row * (72 / Math.max(1, sira - 1 || 1)) + r(i + 50) * 6;
    const o = (0.8 + (py - 176) / 200) * (sutun > 6 ? 0.8 : 1);
    const renk = ['#2E7D3A', '#3C9148', '#25703A'][i % 3];
    const sekil = {
      bildirildi: '<ellipse rx="11" ry="4.500" fill="#7A5533"/><path d="M0-2v-7M0-7c-5 0-6-4-6-4 4-1 6 1 6 4zM0-8c4 0 5-4 5-4-4 0-5 1-5 4z" fill="#6FBF57" stroke="#4E9A3C" stroke-width="1.500"/>',
      inceleniyor: '<ellipse rx="11" ry="4" fill="#4d9a4c"/><path d="M0 0v-24" stroke="#7A5533" stroke-width="3"/><circle cy="-28" r="9" fill="#7CC465"/><circle cx="-6" cy="-21" r="6" fill="#69B554"/>',
      cozuldu: `<ellipse rx="20" ry="5" fill="#4d9a4c"/><path d="M0 0v-32" stroke="#6B4728" stroke-width="7"/><circle cy="-52" r="21" fill="${renk}"/><circle cx="-14" cy="-38" r="15" fill="${renk}"/><circle cx="14" cy="-38" r="15" fill="${renk}"/><circle cx="-6" cy="-58" r="8" fill="#fff" opacity=".13"/><g fill="#E8447A"><circle cx="-12" cy="-42" r="2.500"/><circle cx="8" cy="-56" r="2.500"/><circle cx="14" cy="-36" r="2.500"/></g>`,
    }[x.durum];
    return { py, h: `<g role="button" tabindex="0" data-id="${x.id}" aria-label="${KATEGORILER[x.kat].ad}, ${DURUMLAR[x.durum]}" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${o.toFixed(2)})"><rect x="-20" y="-40" width="40" height="46" fill="transparent"/>${sekil}</g>` };
  };
  const blok = (x, y, w, h, c) => {
    let p = '';
    for (let i = 0; i < Math.floor(h / 13) - 1; i++) for (let j = 0; j < 3; j++) p += `<rect x="${x + 5 + j * (w - 10) / 3}" y="${y + 7 + i * 13}" width="${(w - 10) / 3 - 4}" height="6" fill="#7FA9C9"/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>${p}`;
  };
  return `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Mahalle parkı">
<rect width="${W}" height="${H}" fill="#BFE3F2"/><circle cx="352" cy="38" r="17" fill="#FFE08A"/>
<path d="M0 112q60-26 120-12t130-14 170 14v60H0z" fill="#9CC3D8"/>
${blok(24, 58, 40, 86, '#F3EDE2')}${blok(72, 40, 40, 104, '#FBF7EF')}${blok(120, 66, 40, 78, '#EFE6D6')}${blok(250, 52, 40, 92, '#FBF7EF')}${blok(298, 74, 44, 70, '#F3EDE2')}
<rect y="130" width="${W}" height="16" fill="#4C9CC4"/><path d="M185 130l10-26v26zM197 130l0-20 9 20z" fill="#fff"/><path d="M180 131h30l-5 6h-20z" fill="#C9184A"/>
<path d="M0 146q210-12 420 0v124H0z" fill="#8CCB74"/><path d="M-10 262q120-44 220-40t220-50" fill="none" stroke="#EBDDBD" stroke-width="13"/>
${s.map(bitki).sort((a, b) => a.py - b.py).map((b) => b.h).join('')}</svg>`;
}
