/* Bütün sayfaların kullandığı ortak araçlar */
(() => {
  // Sayfa tek başına açıldıysa müzik çalarlı ana sayfanın içine al
  if (window === window.top) { location.replace('../index.html#' + location.pathname.split('/').pop()); return; }
  if (!window.AYAR) {
    addEventListener('DOMContentLoaded', () => {
      document.body.innerHTML = '<p style="padding:40px;font-size:20px">ayarlar.js dosyasında bir yazım hatası var. Son değiştirdiğin satırda eksik tırnak ya da virgül olabilir.</p>';
    });
    throw new Error('ayarlar.js okunamadı');
  }
  const A = window.AYAR;
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const oku = (k, d) => { try { const v = localStorage.getItem('yb_' + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
  const kaydet = (k, v) => { try { localStorage.setItem('yb_' + k, JSON.stringify(v)); } catch {} };
  const metin = s => String(s).replaceAll('{ad}', A.sevgiliAdi);
  const karistir = d => { d = [...d]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };

  const MOTIF = {
    kalp: '<path fill="#e0325a" d="M32 56S6 40 6 22A14 14 0 0 1 32 15 14 14 0 0 1 58 22C58 40 32 56 32 56z"/><path fill="none" stroke="#ff9db4" stroke-width="4" stroke-linecap="round" d="M14 24q0-8 8-9"/>',
    yildiz: '<path fill="#ffc233" stroke="#ffc233" stroke-width="5" stroke-linejoin="round" d="m32 8 7 16 17 2-13 12 4 17-15-9-15 9 4-17L8 26l17-2z"/>',
    hediye: '<path fill="#3d6fd1" d="M10 28h44v28H10z"/><path fill="#5d8cea" d="M6 18h52v12H6z"/><path fill="#ffd166" d="M27 18h10v38H27z"/><path fill="none" stroke="#ffd166" stroke-width="5" d="M32 18C20 18 16 6 24 6s8 12 8 12 0-12 8-12 4 12-8 12z"/>',
    cam: '<path fill="#8a5a34" d="M28 50h8v10h-8z"/><path fill="#1f7a4d" d="M32 4 46 22H41L52 37H46L58 52H6L18 37H12L23 22H18z"/><circle cx="26" cy="30" r="3" fill="#ffd166"/><circle cx="38" cy="36" r="3" fill="#ff8fab"/><circle cx="25" cy="45" r="3" fill="#fff6e6"/><circle cx="42" cy="46" r="3" fill="#ffd166"/>',
    kar: '<g stroke="#4d8fd6" stroke-width="5" stroke-linecap="round"><path d="M32 6v52M9.5 19l45 26M9.5 45l45-26"/><path d="m25 11 7 7 7-7M25 53l7-7 7 7M11 28l9-3-2-9M53 36l-9 3 2 9M11 36l9 3-2 9M53 28l-9-3 2-9" fill="none"/></g>',
    baston: '<g fill="none"><path stroke="#d92347" stroke-width="13" stroke-linecap="round" d="M22 55V23a11 11 0 0 1 22 0v5"/><g stroke="#fff" stroke-width="5"><path d="m15 53 14-7M15 41l14-7M15 29l14-7M23 11l7 11M43 13l-6 11"/></g></g>',
    kardanadam: '<circle cx="32" cy="44" r="17" fill="#fff" stroke="#b9d4ee" stroke-width="2"/><circle cx="32" cy="21" r="12" fill="#fff" stroke="#b9d4ee" stroke-width="2"/><path fill="#d92347" d="M21 28q11 7 22 0l1 5q-12 7-24 0z"/><path fill="#f0803c" d="m32 21 11 3-11 2z"/><g fill="#3a1220"><circle cx="28" cy="18" r="1.8"/><circle cx="36" cy="18" r="1.8"/><circle cx="32" cy="42" r="2"/><circle cx="32" cy="50" r="2"/><path d="M24 2h16v8H24zM19 9h26v3H19z"/></g>',
    buz: '<path fill="#8fd0f5" d="M14 8h36L42 26l-4-6-6 38-6-34-5 6z"/><path fill="#d6f0ff" d="M18 8h8l2 14-4-6z"/>'
  };
  const motif = ad => `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64" aria-hidden="true">${MOTIF[ad]}</svg>`;

  /* fotograflar/1.jpg ... 12.jpg dosyalarını kendiliğinden bulur */
  const dene = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(src); i.onerror = () => ok(null); i.src = src; });
  async function fotolar() {
    const hepsi = await Promise.all(Array.from({ length: 12 }, async (_, i) => {
      for (const u of ['jpg', 'jpeg', 'png', 'webp', 'jpg.jpg', 'jpg.jpeg', 'png.png']) {
        const src = await dene(`../fotograflar/${i + 1}.${u}`);
        if (src) return { no: i + 1, src, not: (A.fotoNotlari || {})[i + 1] || '' };
      }
      return null;
    }));
    return hepsi.filter(Boolean);
  }

  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  let ctx;
  const sesAc = () => { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume().catch(() => {}); return ctx; };
  // Müzik dokunuş anında başlamalı, mesajla gecikirse telefon izin vermeyebilir. Dosyadan açılınca mesaja döner.
  const kabuk = m => {
    if (m === 'muzik-baslat') try { parent.YB_MUZIK.baslat(); return; } catch {}
    parent.postMessage(m, '*');
  };
  const uyandir = () => { try { sesAc(); } catch {} try { parent.YB_MUZIK.uyandir(); } catch {} };
  for (const o of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(o, uyandir, { capture: true, passive: true });
  const nota = (hz, bas = 0, sure = .2, guc = .12, tur = 'triangle') => {
    try {
      sesAc();
      const t = ctx.currentTime + bas, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tur; o.frequency.value = hz; g.gain.setValueAtTime(guc, t); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + sure);
    } catch {}
  };
  const ses = {
    tik: () => nota(1300, 0, .04, .05, 'square'),
    guzel: () => { nota(660); nota(990, .09, .3); },
    yanlis: () => nota(190, 0, .25),
    kazan: () => [523, 659, 784, 1047].forEach((h, i) => nota(h, i * .11, .45)),
    zipla: () => { nota(420, 0, .12, .07, 'sine'); nota(640, .06, .14, .07, 'sine'); },
    // Aslan kükrerken müzik kısılır, sonra kendiliğinden açılır
    kukre: () => { try { kabuk('muzik-kis'); ASLAN.kukre(sesAc()); setTimeout(() => kabuk('muzik-ac'), 2300); } catch {} },
    mirla: () => { try { ASLAN.mirla(sesAc()); } catch {} }
  };

  /* Oyun listesi: ağaç ve final buradan okur. bos: henüz hazırlanmamış, finali kilitlemez. */
  const OYUNLAR = [
    { no: 1, ad: 'Çarkıfelek', adres: '1-carkifelek.html', renk: '#c2213f' },
    { no: 2, ad: 'Hafıza', adres: '2-hafiza.html', renk: '#3d6fd1' },
    { no: 3, ad: 'Kalp yağmuru', adres: '3-kalp-yagmuru.html', renk: '#d3487a' },
    { no: 4, ad: 'Yakında', adres: '4-kazi-kazan.html', renk: '#a8794a', bos: true },
    { no: 5, ad: 'Biz testi', adres: '5-biz-testi.html', renk: '#2f6b57' },
    { no: 6, ad: 'Uyuyan aslan', adres: '6-uyuyan-aslan.html', renk: '#d9822b' },
    { no: 7, ad: 'Yıldızlar', adres: '7-yildizlar.html', renk: '#2b3a8c' },
    { no: 8, ad: 'Çan ritmi', adres: '8-can-ritmi.html', renk: '#a02bc4' },
    { no: 9, ad: 'Kızak', adres: '9-kizak.html', renk: '#1c8aa6' }
  ];
  const kalanOyun = () => OYUNLAR.filter(o => !o.bos && !bitenler().includes(o.no)).length;

  function tuval(id) {
    const c = document.createElement('canvas'); c.id = id; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
    const boy = () => { const o = Math.min(devicePixelRatio || 1, 2); c.width = innerWidth * o; c.height = innerHeight * o; c.getContext('2d').setTransform(o, 0, 0, o, 0, 0); };
    boy(); addEventListener('resize', boy); return c;
  }
  /* Havada süzülen parçacıklar. sekil: daire | kalp | yildiz | pul, yon: 1 aşağı, -1 yukarı, parla: yanıp sönsün */
  function parca({ adet = 55, sekil = 'daire', renkler = ['#fff'], yon = 1, boyut = [1, 4], hiz = 1, parla = false, opak = .75 } = {}) {
    if (az) return;
    const c = tuval('kar'), x = c.getContext('2d');
    const p = Array.from({ length: adet }, (_, i) => ({ x: Math.random(), y: Math.random(), r: boyut[0] + Math.random() * (boyut[1] - boyut[0]), h: (.3 + Math.random() * .8) * hiz, f: Math.random() * 7, c: renkler[i % renkler.length] }));
    (function ciz(t) {
      x.clearRect(0, 0, innerWidth, innerHeight);
      for (const k of p) {
        k.y += yon * k.h / innerHeight;
        if (k.y > 1.03) { k.y = -.03; k.x = Math.random(); } else if (k.y < -.03) { k.y = 1.03; k.x = Math.random(); }
        x.save(); x.translate(k.x * innerWidth + Math.sin(t / 1500 + k.f) * 14, k.y * innerHeight);
        x.globalAlpha = parla ? opak * (.5 + .5 * Math.sin(t / 500 + k.f * 3)) : opak; x.fillStyle = k.c; x.beginPath();
        const r = k.r;
        if (sekil === 'kalp') { x.rotate(Math.sin(t / 900 + k.f) * .3); x.moveTo(0, r); x.bezierCurveTo(-r * 2, -r * .4, -r * .9, -r * 1.5, 0, -r * .5); x.bezierCurveTo(r * .9, -r * 1.5, r * 2, -r * .4, 0, r); }
        else if (sekil === 'yildiz') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .35 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } }
        else if (sekil === 'pul') { x.rotate(t / 700 + k.f); x.rect(-r, -r * .4 * Math.sin(t / 400 + k.f), r * 2, r * .8); }
        else x.arc(0, 0, r, 0, 7);
        x.fill(); x.restore();
      }
      requestAnimationFrame(ciz);
    })(0);
  }
  const kar = adet => parca({ adet });
  /* Yoğun kar: arkada küçük taneler, arada kristaller, önde birkaç iri tane. Rüzgâr kendiliğinden ve fareyle değişir. */
  function karYagisi({ adet = 150, kristal = 20, on = 12 } = {}) {
    if (az) return;
    if (innerWidth < 700) { adet = Math.round(adet * .55); kristal = Math.round(kristal * .55); on = Math.round(on * .5); }
    const arka = tuval('kar').getContext('2d'), one = tuval('karOn').getContext('2d');
    const yap = (n, r0, r1, tur) => Array.from({ length: n }, () => { const r = r0 + Math.random() * (r1 - r0); return { x: Math.random() * innerWidth, y: Math.random() * innerHeight, r, tur, h: 22 + r * (tur === 'kristal' ? 4 : 13), f: Math.random() * 7, o: .5 + Math.random() * .45 }; });
    const geri = [...yap(adet, .8, 3.4, 'tane'), ...yap(kristal, 6, 13, 'kristal')], ileri = yap(on, 5, 9, 'iri');
    let hedef = 0, ruzgar = 0, son = 0;
    addEventListener('pointermove', e => { hedef = (e.clientX / innerWidth - .5) * 70; });
    const ciz = (x, k, t, dt) => {
      k.y += k.h * dt; k.x += (ruzgar * (.4 + k.h / 90) + Math.sin(t / 1400 + k.f) * 12) * dt;
      if (k.y > innerHeight + 20) { k.y = -20; k.x = Math.random() * innerWidth; }
      if (k.x > innerWidth + 20) k.x = -20; else if (k.x < -20) k.x = innerWidth + 20;
      x.save(); x.translate(k.x, k.y); x.beginPath();
      if (k.tur === 'kristal') {
        x.globalAlpha = k.o; x.rotate(t / 2600 + k.f); x.strokeStyle = '#eaf5ff'; x.lineWidth = 1.3; x.lineCap = 'round';
        for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.moveTo(0, 0); x.lineTo(0, k.r); x.moveTo(-k.r * .28, k.r * .86); x.lineTo(0, k.r * .58); x.lineTo(k.r * .28, k.r * .86); }
        x.stroke();
      } else {
        x.globalAlpha = k.tur === 'iri' ? .4 : k.o; x.fillStyle = '#fff'; x.arc(0, 0, k.r, 0, 7); x.fill();
      }
      x.restore();
    };
    requestAnimationFrame(function dongu(t) {
      const dt = Math.min((t - son) / 1000, .05); son = t;
      ruzgar += (hedef + Math.sin(t / 5000) * 22 - ruzgar) * dt;
      arka.clearRect(0, 0, innerWidth, innerHeight); one.clearRect(0, 0, innerWidth, innerHeight);
      for (const k of geri) ciz(arka, k, t, dt);
      for (const k of ileri) ciz(one, k, t, dt);
      requestAnimationFrame(dongu);
    });
  }
  function konfeti() {
    if (az) return;
    document.getElementById('konfeti')?.remove();
    const c = tuval('konfeti'), x = c.getContext('2d'), renk = ['#ffd166', '#ff8fab', '#c2213f', '#1f7a4d', '#3d6fd1', '#fff6e6'];
    // Açık bir dialog her şeyin üstünde durur; popover konfetiyi onun da önüne alır
    if (c.showPopover) { c.popover = 'manual'; c.showPopover(); }
    const p = Array.from({ length: 130 }, () => ({ x: innerWidth / 2, y: innerHeight * .45, vx: (Math.random() - .5) * 17, vy: -5 - Math.random() * 12, a: Math.random() * 6, b: 5 + Math.random() * 7, r: renk[Math.floor(Math.random() * 6)] }));
    let n = 0;
    (function ciz() {
      x.clearRect(0, 0, innerWidth, innerHeight);
      for (const k of p) {
        k.vy += .33; k.vx *= .985; k.x += k.vx; k.y += k.vy; k.a += .15;
        x.save(); x.translate(k.x, k.y); x.rotate(k.a); x.fillStyle = k.r; x.fillRect(-k.b / 2, -k.b / 4, k.b, k.b / 2); x.restore();
      }
      if (++n < 170 && c.isConnected) requestAnimationFrame(ciz); else c.remove();
    })();
  }
  let bt;
  function bildir(s) {
    document.querySelector('.bildirim')?.remove(); clearTimeout(bt);
    const b = document.createElement('div'); b.className = 'bildirim'; b.setAttribute('role', 'status'); b.textContent = s;
    document.body.append(b); bt = setTimeout(() => b.remove(), 3200);
  }
  const bitenler = () => oku('biten', []);
  const bitir = no => kaydet('biten', [...new Set([...bitenler(), no])]);
  function sifirla() {
    try { Object.keys(localStorage).filter(k => k.startsWith('yb_')).forEach(k => localStorage.removeItem(k)); } catch {}
  }
  window.YB = { A, az, oku, kaydet, metin, karistir, motif, fotolar, ses, kar, karYagisi, konfeti, bildir, bitenler, bitir, sifirla, kabuk, OYUNLAR, kalanOyun, parca, sesAc, nota };
  // Alttaki müzik çubuğu açık sayfanın rengine bürünsün
  addEventListener('DOMContentLoaded', () => kabuk({ tema: document.querySelector('meta[name=theme-color]')?.content || '#7d1230' }));
})();
