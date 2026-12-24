/* Müzik odası: pikap, çalma listesi, ses kimyası, ortam sesleri, görselleştirici */
(() => {
  const $ = id => document.getElementById(id), A = window.AYAR || {};
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const oku = (k, d) => { try { const v = localStorage.getItem('ybm_' + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
  const yaz = (k, v) => { try { localStorage.setItem('ybm_' + k, JSON.stringify(v)); } catch {} };
  const sikistir = (v, a, b) => Math.max(a, Math.min(b, v));
  const metin = s => String(s || '').replaceAll('{ad}', A.sevgiliAdi || '');

  /* Bilgisayardan çift tıkla açılınca (file://) tarayıcı klasördeki şarkıyı çalar ama
     içini okutmaz; o yüzden o şarkılar efekt zincirine giremez. Listeye eklenen dosyalar girer. */
  const YEREL = location.protocol === 'file:';

  /* ---------- Ses motoru ---------- */
  // iPhone sessiz moddayken de ses gelsin (destekleyen iOS sürümlerinde)
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  let ctx, M;
  function motor() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return M; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; };
    const f = (tur, hz) => { const n = ctx.createBiquadFilter(); n.type = tur; n.frequency.value = hz; return n; };
    M = { giris: g(1), bas: f('lowshelf', 160), orta: f('peaking', 1100), tiz: f('highshelf', 4200), hp: f('highpass', 20), lp: f('lowpass', 20000), kuru: g(1), islak: g(0), salon: ctx.createConvolver(), toplam: g(1), analiz: ctx.createAnalyser(), ortam: g(1), kis: g(1), ana: g(ses), sinir: ctx.createDynamicsCompressor() };
    const L = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, L, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 2.6); }
    M.salon.buffer = ir; M.analiz.fftSize = 1024; M.analiz.smoothingTimeConstant = .8;
    M.giris.connect(M.bas).connect(M.orta).connect(M.tiz).connect(M.hp).connect(M.lp);
    M.lp.connect(M.kuru).connect(M.toplam); M.lp.connect(M.salon).connect(M.islak).connect(M.toplam);
    M.toplam.connect(M.analiz); M.analiz.connect(M.kis); M.ortam.connect(M.kis);
    M.kis.connect(M.ana).connect(M.sinir).connect(ctx.destination);
    ctx.createMediaElementSource(aGraf).connect(M.giris);
    havaUygula(); eqUygula();
    return M;
  }
  const yumusat = (p, v, s = .08) => p.setTargetAtTime(v, ctx.currentTime, s);

  /* ---------- Durum ---------- */
  const aDuz = new Audio(), aGraf = new Audio();
  aDuz.preload = aGraf.preload = 'auto';
  aDuz.preservesPitch = aGraf.preservesPitch = true;
  let ses = oku('ses', .7), sessiz = false, kisik = 1, hiz = 1, karisik = oku('karisik', false), tekrar = oku('tekrar', 'liste');
  let liste = [], sira = 0, calmali = false, surukle = null, gorsel = oku('gorsel', 'koy'), calgi = oku('calgi', 'kutu'), hava = 'dogal';
  const eq = { bas: 0, orta: 0, tiz: 0 };
  const simdi = () => liste[sira];
  const ses01 = () => sessiz ? 0 : ses;
  function sesUygula() { aDuz.volume = sikistir(ses01() * kisik, 0, 1); if (M) { yumusat(M.ana.gain, ses01()); yumusat(M.kis.gain, kisik); } }

  /* ---------- Kodla çalınan besteler ---------- */
  const YARI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + YARI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function derle(b) {
    const v = 60 / b.bpm, ol = [], on = b.on || 0;
    const notalar = b.ezgi.trim().split(/\s+/).map(n => { const [ad, u] = n.split(':'); return [ad, +u]; });
    const boy = notalar.reduce((a, n) => a + n[1], 0), akorlar = b.akor.split(' ').map(a => {
      const m = /^([A-G][#b]?)(.*)$/.exec(a), kok = midi(m[1] + '3'), minor = /^m(?!aj)/.test(m[2]);
      const s = [0, minor ? 3 : 4, 7]; if (/maj7/.test(m[2])) s.push(11); else if (/7/.test(m[2])) s.push(10);
      return s.map(x => kok + x);
    });
    const tur = b.tekrar || 2;
    for (let k = 0; k < tur; k++) {
      let t = k * boy;
      for (const [ad, u] of notalar) {
        if (ad !== 'R') {
          ol.push({ t: t * v, k: 'ezgi', hz: hz(midi(ad) + 12), d: u * v, g: .2 });
          if (k % 2 && !b.davul) ol.push({ t: t * v, k: 'ezgi', hz: hz(midi(ad) + 24), d: u * v, g: .06 });
        }
        t += u;
      }
      for (let o = 0, vur = on; vur < boy - .01; o++, vur += b.olcu) {
        const a = akorlar[o % akorlar.length], T = (k * boy + vur) * v;
        ol.push({ t: T, k: 'bas', hz: hz(a[0] - 12), d: v * (b.olcu - 1), g: .24 });
        if (b.davul) {
          a.forEach((n, i) => ol.push({ t: T + i * .025, k: 'ped', hz: hz(n + 12), d: v * 3.8, g: .05 }));
          if (vur + 4 <= boy + .01) for (let q = 0; q < 8; q++) {
            if (q === 0 || q === 5) ol.push({ t: T + q * v / 2, k: 'kick', g: .5 });
            if (q === 2 || q === 6) ol.push({ t: T + q * v / 2, k: 'trampet', g: .13 });
            ol.push({ t: T + (q + (q % 2 ? .16 : 0)) * v / 2, k: 'zil', g: q % 2 ? .035 : .055 });
          }
        } else for (let q = 1; q < b.olcu; q++) {
          if (vur + q >= boy) break;
          a.slice(b.olcu === 4 && q === 2 ? 0 : 1).forEach(n => ol.push({ t: T + q * v, k: 'akor', hz: hz(n + 12), d: v * 1.4, g: .045 }));
        }
        if (b.can && k) for (let q = 0; q < b.olcu; q++) ol.push({ t: T + q * v, k: 'can', g: q ? .05 : .09 });
      }
    }
    ol.sort((x, y) => x.t - y.t);
    return { olay: ol, sure: tur * boy * v + 2 };
  }
  let gurBuf;
  function gurKaynak() {
    if (!gurBuf) { gurBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = gurBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(); s.buffer = gurBuf; return s;
  }
  function zarf(t, g, d) { const v = ctx.createGain(); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + d); return v; }
  function osil(tur, f, t, d, g, cik) { const o = ctx.createOscillator(), v = zarf(t, g, d); o.type = tur; o.frequency.value = f; o.connect(v).connect(cik); o.start(t); o.stop(t + d + .05); return o; }
  function vurus(t, d, g, tur, f, cik) { const s = gurKaynak(), b = ctx.createBiquadFilter(), v = zarf(t, g, d); b.type = tur; b.frequency.value = f; s.connect(b).connect(v).connect(cik); s.start(t, Math.random() * .5, d + .05); }
  const CALGI = {
    kutu: (o, t, c) => [[1, 1], [2, .3], [4, .14]].forEach(([k, g]) => osil('sine', o.hz * k, t, 1.5 / Math.sqrt(k), o.g * g, c)),
    piyano: (o, t, c) => [[.5, .75], [1, .4], [1.5, .1], [2, .12]].forEach(([k, g]) => osil('triangle', o.hz * k, t, Math.max(.7, o.d * 1.7), o.g * g * 1.3, c)),
    can: (o, t, c) => [[.5, .55], [1, .5], [1.19, .22], [1.5, .18], [2.74, .14]].forEach(([k, g]) => osil('sine', o.hz * k, t, 3.2 / Math.sqrt(k + .5), o.g * g, c)),
    atari: (o, t, c) => osil('square', o.hz / 2, t, Math.max(.12, o.d * .85), o.g * .4, c)
  };
  function calOlay(o, t, c) {
    if (o.k === 'ezgi') CALGI[calgi](o, t, c);
    else if (o.k === 'bas') osil('triangle', o.hz, t, Math.max(.5, o.d), o.g, c);
    else if (o.k === 'akor') osil('triangle', o.hz, t, o.d, o.g, c);
    else if (o.k === 'ped') { osil('triangle', o.hz, t, o.d, o.g, c); osil('sine', o.hz * 1.004, t, o.d, o.g, c); }
    else if (o.k === 'kick') { const k = osil('sine', 120, t, .32, o.g, c); k.frequency.setValueAtTime(120, t); k.frequency.exponentialRampToValueAtTime(42, t + .16); }
    else if (o.k === 'trampet') vurus(t, .17, o.g, 'bandpass', 1900, c);
    else if (o.k === 'zil') vurus(t, .05, o.g, 'highpass', 7500, c);
    else if (o.k === 'can') { vurus(t, .12, o.g, 'highpass', 6500, c); osil('sine', 4100 + Math.random() * 500, t, .16, o.g * .22, c); }
  }
  /* Sıralayıcı: konumu bilen, sarılabilen küçük bir "kaset" */
  const kaset = { konum: 0, bas: 0, i: 0, sayac: null, grup: null, bilgi: null };
  const kasetYer = () => kaset.sayac ? Math.max(0, (ctx.currentTime - kaset.bas) * hiz) : kaset.konum;
  function kasetCal() {
    kasetDur(); motor();
    const { olay, sure } = kaset.bilgi;
    if (kaset.konum >= sure - .1) kaset.konum = 0;
    kaset.grup = ctx.createGain(); kaset.grup.connect(M.giris);
    kaset.bas = ctx.currentTime + .08 - kaset.konum / hiz;
    kaset.i = olay.findIndex(o => o.t >= kaset.konum - .001); if (kaset.i < 0) kaset.i = olay.length;
    const besle = () => {
      while (kaset.i < olay.length && kaset.bas + olay[kaset.i].t / hiz < ctx.currentTime + 1.4) {
        const o = olay[kaset.i++]; calOlay(o, Math.max(ctx.currentTime, kaset.bas + o.t / hiz), kaset.grup);
      }
      if (kasetYer() >= sure) bitti();
    };
    kaset.sayac = setInterval(besle, 200); besle();
  }
  function kasetDur() {
    if (!kaset.sayac) return;
    kaset.konum = kasetYer(); clearInterval(kaset.sayac); kaset.sayac = null; kaset.grup.disconnect();
  }

  /* ---------- Çalma ---------- */
  const el = () => simdi().graf ? aGraf : aDuz;
  const yer = () => { const s = simdi(); return !s ? 0 : s.beste ? kasetYer() : el().currentTime || 0; };
  const sure = () => { const s = simdi(); return !s ? 0 : s.beste ? kaset.bilgi.sure : (isFinite(el().duration) ? el().duration : 0); };
  function sar(t) {
    const s = simdi(); t = sikistir(t, 0, Math.max(0, sure() - .05));
    if (s.beste) { const c = !!kaset.sayac; kasetDur(); kaset.konum = t; if (c) kasetCal(); } else el().currentTime = t;
    zaman();
  }
  function yukle(adresNo = 0) {
    kasetDur(); aDuz.pause(); aGraf.pause();
    const s = simdi();
    if (s.beste) { s.bilgi ||= derle(s.beste); kaset.bilgi = s.bilgi; kaset.konum = 0; }
    else { s.no = adresNo; el().src = s.adresler[adresNo]; el().playbackRate = el().defaultPlaybackRate = hiz; }
  }
  function cal() {
    calmali = true;
    const s = simdi();
    if (s.beste) {
      kasetCal();
      setTimeout(() => { if (ctx.state !== 'running' && calmali) { kasetDur(); kaset.konum = 0; calmali = false; ekran(); } }, 2500); // tarayıcı dokunuş istiyor
    } else {
      if (s.graf) motor();
      el().play().catch(e => { if (e.name === 'NotAllowedError') { calmali = false; ekran(); } });
    }
    ekran(); dongu();
  }
  function dur() { calmali = false; kasetDur(); aDuz.pause(); aGraf.pause(); ekran(); }
  function gec(i, basla = calmali) { sira = (i + liste.length) % liste.length; yukle(); listeCiz(); basla ? cal() : ekran(); }
  function ileri() {
    if (karisik && liste.length > 1) { let i; do i = Math.floor(Math.random() * liste.length); while (i === sira); gec(i); } else gec(sira + 1);
  }
  const geri = () => yer() > 3 ? sar(0) : gec(sira - 1);
  function bitti() { if (tekrar === 'tek' || liste.length < 2) { kasetDur(); if (simdi().beste) kaset.konum = 0; else el().currentTime = 0; cal(); } else ileri(); }
  for (const a of [aDuz, aGraf]) {
    a.addEventListener('ended', bitti);
    a.addEventListener('loadedmetadata', zaman);
    a.addEventListener('error', () => {
      const s = simdi(); if (!s || s.beste || el() !== a) return;
      if (s.no + 1 < s.adresler.length) yukle(s.no + 1);
      else {
        if (s.eklenen) duyur(`"${s.ad}" bu tarayıcıda açılamadı.`);
        liste.splice(sira, 1); sira = sira % liste.length; yukle(); listeCiz(); // bulunamayan şarkıyı atla
      }
      calmali ? cal() : ekran();
    });
  }

  /* ---------- Ses havası, ekolayzer, ortam ---------- */
  const HAVALAR = { dogal: ['Doğal', 20, 20000, 0], plak: ['Eski plak', 90, 5200, .06], radyo: ['Eski radyo', 480, 2700, .03], salon: ['Konser salonu', 30, 14000, .55], kar: ['Kar altında', 20, 620, .22] };
  function havaUygula() { if (!M) return; const [, hp, lp, i] = HAVALAR[hava]; yumusat(M.hp.frequency, hp); yumusat(M.lp.frequency, lp); yumusat(M.islak.gain, i); yumusat(M.kuru.gain, 1 - i * .4); }
  function eqUygula() { if (M) for (const k in eq) yumusat(M[k].gain, eq[k]); }

  const ORTAM = {
    somine: ['Şömine', (d, sr) => { let k = 0, p = 0; for (let i = 0; i < d.length; i++) { k = k * .985 + (Math.random() * 2 - 1) * .015; if (Math.random() < 9 / sr) p = .3 + Math.random() * .7; p *= .993; d[i] = k * 1.6 + (Math.random() * 2 - 1) * p * .5; } }],
    ruzgar: ['Kar rüzgârı', (d, sr) => { let a = 0, b = 0; const n = d.length; for (let i = 0; i < n; i++) { const e = .5 + .3 * Math.sin(i / n * 2 * Math.PI * 2) + .2 * Math.sin(i / n * 2 * Math.PI * 5), c = .015 + .05 * e; a += ((Math.random() * 2 - 1) - a) * c; b += (a - b) * c * 2; d[i] = b * 3.2 * e; } }],
    cingirak: ['Kızak çanları', (d, sr) => { const n = d.length, ad = 16; for (let k = 0; k < ad; k++) { const s = Math.floor(k * n / ad), g = k % 2 ? .5 : 1; for (const f of [3900, 4720, 5630, 6480]) for (let i = 0; i < sr * .3; i++) d[(s + i) % n] += Math.sin(i / sr * f * 6.283) * Math.exp(-i / sr * 17) * .07 * g; } }],
    cizirti: ['Plak cızırtısı', (d, sr) => { let p = 0; for (let i = 0; i < d.length; i++) { if (Math.random() < 14 / sr) p = (Math.random() - .5) * 1.4; p *= .8; d[i] = p + (Math.random() * 2 - 1) * .012; } }],
    aslan: ['Mırlayan aslan', (d, sr) => { let a = 0; const n = d.length; for (let i = 0; i < n; i++) { a += ((Math.random() * 2 - 1) - a) * .035; const s = i / n * 3 % 1, z = Math.pow(Math.sin(Math.PI * s), .6), f = (i / sr * 24) % 1; d[i] = a * 3.6 * z * Math.pow(1 - f, 1.4); } }]
  };
  const ortam = {};
  function ortamAyar(ad, v) {
    motor();
    if (!ortam[ad] && v > 0) {
      const b = ctx.createBuffer(1, ctx.sampleRate * 8, ctx.sampleRate); ORTAM[ad][1](b.getChannelData(0), ctx.sampleRate);
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(M.ortam); s.start(); ortam[ad] = g;
    }
    if (ortam[ad]) yumusat(ortam[ad].gain, v * .9);
  }

  /* ---------- Ekran ---------- */
  const ss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  let dt;
  function duyur(s) { $('duyuru').textContent = s; $('duyuru').classList.add('var'); clearTimeout(dt); dt = setTimeout(() => $('duyuru').classList.remove('var'), 4200); }
  function zaman() {
    const t = surukle ? surukle.t : yer(), s = sure();
    $('gecen').textContent = ss(t); $('toplam').textContent = s ? ss(s) : '';
    if (document.activeElement !== $('serit') || !$('serit').matches(':active')) $('serit').value = s ? t / s * 1000 : 0;
    $('serit').style.setProperty('--d', (s ? t / s * 100 : 0) + '%'); $('serit').setAttribute('aria-valuetext', ss(t));
    $('calar').style.setProperty('--d', (s ? t / s * 100 : 0) + '%');
    $('kol').style.transform = `rotate(${calmali || surukle ? 17 + (s ? t / s : 0) * 19 : 0}deg)`;
  }
  function ekran() {
    const s = simdi();
    for (const id of ['ikon', 'ikon2']) $(id).setAttribute('d', calmali ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4v16l13-8z');
    for (const id of ['oynat', 'oynat2']) $(id).setAttribute('aria-label', calmali ? 'Müziği durdur' : 'Müziği başlat');
    $('ad').textContent = $('oAd').textContent = s.ad; $('oAlt').textContent = metin(s.not || s.alt);
    document.body.classList.toggle('caliyor', calmali);
    $('oda').style.setProperty('--ton', s.ton); $('calar').style.setProperty('--ton', s.ton);
    $('efektNot').hidden = !!(s.beste || s.graf); $('calgiKap').hidden = !s.beste;
    $('karistir').setAttribute('aria-pressed', karisik); $('tekrarla').setAttribute('aria-pressed', tekrar === 'tek');
    $('tekrarla').setAttribute('aria-label', tekrar === 'tek' ? 'Tek şarkıyı tekrarla: açık' : 'Tek şarkıyı tekrarla: kapalı');
    document.querySelectorAll('#liste li').forEach((l, i) => l.classList.toggle('su-an', i === sira));
    if ('mediaSession' in navigator && window.MediaMetadata) { navigator.mediaSession.metadata = new MediaMetadata({ title: s.ad, artist: metin(A.sevgiliAdi) + ' için' }); navigator.mediaSession.playbackState = calmali ? 'playing' : 'paused'; }
    zaman();
  }
  function listeCiz() {
    $('liste').replaceChildren(...liste.map((s, i) => {
      const l = document.createElement('li'), b = document.createElement('button'), ad = document.createElement('b'), alt = document.createElement('small'), k = document.createElement('i');
      b.type = 'button'; k.style.setProperty('--ton', s.ton); ad.textContent = s.ad; alt.textContent = metin(s.not || s.alt); b.append(k, ad, alt); b.onclick = () => gec(i, true); l.append(b);
      if (s.eklenen) { const x = document.createElement('button'); x.type = 'button'; x.className = 'sil'; x.textContent = '×'; x.setAttribute('aria-label', s.ad + ' şarkısını listeden çıkar'); x.onclick = () => cikar(s); l.append(x); }
      l.classList.toggle('su-an', i === sira); return l;
    }));
  }

  /* ---------- Eklenen şarkılar bu tarayıcıda saklanır ---------- */
  const depo = (is, kip = 'readwrite') => new Promise((ok, hata) => {
    const r = indexedDB.open('yilbasi', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('muzik');
    r.onerror = () => hata(r.error);
    r.onsuccess = () => {
      const tx = r.result.transaction('muzik', kip), q = is(tx.objectStore('muzik'));
      tx.oncomplete = () => { ok(q.result); r.result.close(); }; tx.onabort = tx.onerror = () => { hata(tx.error || q.error); r.result.close(); };
    };
  });
  const tonBul = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  const dosyaSarki = (f, id) => ({ ad: (f.name || 'Şarkı').replace(/\.[^.]+$/, ''), alt: 'Senin eklediğin', adresler: [URL.createObjectURL(f)], graf: true, eklenen: id, ton: tonBul(f.name || 'x') });
  async function ekle(dosyalar) {
    const ses = [...dosyalar].filter(f => f.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|flac|aac)$/i.test(f.name));
    if (!ses.length) { duyur('Bu bir ses dosyasına benzemiyor. mp3, m4a ya da wav dene.'); return; }
    const yeni = ses.map((f, i) => dosyaSarki(f, `s-${Date.now()}-${i}`));
    liste.unshift(...yeni); sira = 0; yukle(); listeCiz(); cal();
    try { for (const [i, f] of ses.entries()) await depo(d => d.put(f, yeni[i].eklenen)); duyur(yeni.length > 1 ? `${yeni.length} şarkı eklendi.` : `"${yeni[0].ad}" eklendi.`); }
    catch { duyur('Şarkı çalıyor ama saklanamadı, yalnızca bu açılışta listede kalır.'); }
  }
  function cikar(s) {
    const i = liste.indexOf(s), aktif = i === sira; liste.splice(i, 1);
    if (aktif) { sira = i % liste.length; yukle(); calmali ? cal() : ekran(); } else if (i < sira) sira--;
    listeCiz(); URL.revokeObjectURL(s.adresler[0]); depo(d => d.delete(s.eklenen)).catch(() => {});
  }

  /* ---------- Görselleştirici ---------- */
  const N = 48, bant = new Float32Array(N); let ham, vurma = 0, ortBas = 0, plakAci = 0, son = 0, donuyor = false;
  const kv = $('gorsel'), kx = kv.getContext('2d'), mv = $('mini'), mx = mv.getContext('2d');
  const taneler = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), h: .3 + Math.random(), r: .8 + Math.random() * 2.4 }));
  const evler = Array.from({ length: N }, (_, i) => ({ cati: (i * 7) % 3, p: (i * 13) % 5 }));
  function olc(t) {
    const s = simdi(), okunur = M && (s.beste || s.graf);
    if (okunur) { ham ||= new Uint8Array(M.analiz.frequencyBinCount); M.analiz.getByteFrequencyData(ham); }
    for (let i = 0; i < N; i++) {
      let v = 0;
      if (okunur) { const a = Math.floor(2 * Math.pow(150, i / N)), b = Math.max(a + 1, Math.floor(2 * Math.pow(150, (i + 1) / N))); for (let j = a; j < b; j++) v = Math.max(v, ham[j]); v = Math.pow(v / 255, 1.5); }
      else if (calmali) v = Math.max(0, (.34 + .22 * Math.sin(t / 310 + i * .7) + .2 * Math.sin(t / 170 + i * 1.9) + .24 * Math.pow(Math.max(0, Math.sin(t / 260)), 6)) * (1 - i / N * .55)); // okunamayan dosyada sakin bir dalga
      bant[i] += (v - bant[i]) * (v > bant[i] ? .5 : .13);
    }
    let b = 0; for (let i = 0; i < 8; i++) b += bant[i] / 8;
    if (b > ortBas * 1.12 && b > .16) vurma = 1; ortBas += (b - ortBas) * .06; vurma *= .91;
  }
  const e01 = i => (i * 0.618) % 1;
  const GORSEL = {
    /* Kar altındaki köy: her ev bir frekans, ses yükselince ev büyür ve pencereleri yanar */
    koy(x, G, Y, t, h) {
      const n = Math.round(sikistir(G / 52, 8, 28)), g = G / n, taban = Y;
      for (let i = 0; i < n; i++) {
        const u = bant[Math.floor(Math.abs(i - n / 2) * 2 / n * 34)], y = 24 + e01(i) * 22 + u * Y * .24, X = i * g, e = evler[i];
        x.fillStyle = `hsl(${h + 6} 45% ${13 + (i % 3) * 3}%)`; x.fillRect(X, taban - y, g + 1, y);
        x.beginPath(); x.moveTo(X - 2, taban - y); x.lineTo(X + g / 2, taban - y - g * (.45 + e.cati * .14)); x.lineTo(X + g + 2, taban - y); x.fillStyle = '#f4f7ff'; x.fill();
        const w = g * .24, sat = Math.floor((y - 10) / (w * 2.4));
        for (let r = 0; r < sat; r++) for (let c = 0; c < 2; c++) { x.fillStyle = `rgba(255,209,102,${(r + c + e.p) % 4 ? .15 + u * 1.1 : .08})`; x.fillRect(X + g * (.2 + c * .38), taban - y + 9 + r * w * 2.4, w, w * 1.3); }
      }
    },
    /* Işık tacı: plağın çevresinde ışınlar */
    halka(x, G, Y, t, h) {
      const r = $('plak').getBoundingClientRect(), o = $('oda').getBoundingClientRect(), cx = r.left - o.left + r.width / 2, cy = r.top - o.top + r.height / 2, R = r.width / 2 + 14;
      x.lineCap = 'round'; x.lineWidth = Math.max(3, R / 34);
      for (let i = 0; i < N * 2; i++) {
        const u = bant[i < N ? i : 2 * N - 1 - i], a = i / (N * 2) * Math.PI * 2 + Math.PI / 2, L = 5 + u * R * .75;
        x.strokeStyle = `hsl(${h + u * 70} 95% ${58 + u * 20}%)`; x.beginPath(); x.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); x.lineTo(cx + Math.cos(a) * (R + L), cy + Math.sin(a) * (R + L)); x.stroke();
      }
    },
    /* Kutup ışığı perdeleri */
    aurora(x, G, Y, t, h) {
      x.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 4; k++) {
        const ust = i => Y * (.52 - k * .06) + Math.sin(i * .16 + t / 1700 + k * 2) * Y * .08 - bant[(i * (k + 1) + k * 5) % N] * Y * .34;
        const g = x.createLinearGradient(0, Y * .05, 0, Y * .8); g.addColorStop(0, `hsla(${h + 90 + k * 34} 90% 60% / 0)`); g.addColorStop(.55, `hsla(${h + 90 + k * 34} 90% 58% / .3)`); g.addColorStop(1, `hsla(${h + 130 + k * 34} 90% 50% / 0)`);
        x.fillStyle = g; x.beginPath(); x.moveTo(0, Y * .8); for (let i = 0; i <= N; i++) x.lineTo(i / N * G, ust(i)); x.lineTo(G, Y * .8); x.fill();
      }
      x.globalCompositeOperation = 'source-over';
    },
    /* Kalp atışı: iç içe kalpler vuruşla genişler */
    kalp(x, G, Y, t, h) {
      const cx = G / 2, cy = Y * .47, S = Math.min(G, Y) / 40;
      for (let k = 6; k >= 0; k--) {
        const u = bant[k * 5], s = S * (.25 + k * .15 + u * .12) * (1 + vurma * .1); x.beginPath();
        for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, d = s; x.lineTo(cx + 16 * Math.sin(a) ** 3 * d, cy - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * d); }
        x.closePath(); x.lineJoin = 'round'; x.lineWidth = 3 + u * 9; x.strokeStyle = `hsla(${345 + k * 6} 95% ${62 + k * 3}% / ${.2 + u * .8})`; x.stroke();
      }
    }
  };
  function boyutla() { kv.style.marginBottom = -kv.clientHeight + 'px'; const o = Math.min(devicePixelRatio || 1, 2); for (const c of [kv, mv]) { const w = c.clientWidth * o, h = c.clientHeight * o; if (w && (c.width !== Math.round(w) || c.height !== Math.round(h))) { c.width = w; c.height = h; c.getContext('2d').setTransform(o, 0, 0, o, 0, 0); } } }
  const odaAcik = () => $('oda').classList.contains('acik');
  function ciz(t) {
    const h = simdi().ton; olc(t);
    if (odaAcik()) {
      const G = kv.clientWidth, Y = kv.clientHeight; kx.clearRect(0, 0, G, Y);
      GORSEL[gorsel](kx, G, Y, t, h);
      kx.fillStyle = 'rgba(255,255,255,.7)'; kx.beginPath();
      for (const k of taneler) { if (!az) k.y += k.h * (1 + vurma * 3) / Y; if (k.y > 1.02) { k.y = -.02; k.x = Math.random(); } const X = k.x * G + Math.sin(t / 1400 + k.h * 9) * 12; kx.moveTo(X + k.r, k.y * Y); kx.arc(X, k.y * Y, k.r, 0, 7); }
      kx.fill(); $('oda').style.setProperty('--vur', az ? 0 : vurma.toFixed(3)); $('plak').style.transform = `rotate(${plakAci}deg)`;
    }
    const w = mv.clientWidth, y = mv.clientHeight; mx.clearRect(0, 0, w, y); mx.fillStyle = '#ffd166';
    for (let i = 0; i < 16; i++) { const v = 2 + bant[i * 2] * (y - 3); mx.fillRect(i * w / 16, y - v, w / 16 - 2, v); }
    $('miniPlak').style.transform = `rotate(${plakAci}deg)`; zaman();
  }
  let durgun = 0;
  function dongu() {
    if (donuyor) return; donuyor = true; son = performance.now(); durgun = 0;
    requestAnimationFrame(function kare(t) {
      const gec = Math.min(.05, (t - son) / 1000); son = t; if (calmali && !surukle && !az) plakAci = (plakAci + gec * 200 * hiz) % 360;
      ciz(t); durgun = calmali ? 0 : durgun + 1;
      if (odaAcik() || durgun < 90) requestAnimationFrame(kare); else donuyor = false;
    });
  }

  /* ---------- Plağı elle çevirme ---------- */
  const aciBul = e => { const r = $('plak').getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  let sonCizik = 0;
  function cizik(hizi) { // DJ sesi
    motor(); if (ctx.currentTime - sonCizik < .06) return; sonCizik = ctx.currentTime;
    const t = ctx.currentTime, s = gurKaynak(), b = ctx.createBiquadFilter(), v = zarf(t, .22, .1); b.type = 'bandpass'; b.Q.value = 3; b.frequency.value = sikistir(500 + Math.abs(hizi) * 130, 500, 4200); s.connect(b).connect(v).connect(M.kis); s.start(t, Math.random() * .8, .12);
  }
  $('plak').addEventListener('pointerdown', e => { if (!sure()) return; $('plak').setPointerCapture(e.pointerId); surukle = { a: aciBul(e), t: yer(), oynadi: 0, calsin: calmali }; });
  $('plak').addEventListener('pointermove', e => {
    if (!surukle) return; const a = aciBul(e); let d = a - surukle.a; if (d > 180) d -= 360; if (d < -180) d += 360;
    if (!surukle.oynadi && Math.abs(d) < 2) return;
    if (!surukle.oynadi && surukle.calsin) { if (simdi().beste) kasetDur(); else el().pause(); }
    surukle.a = a; surukle.oynadi += Math.abs(d); plakAci += d; surukle.t = sikistir(surukle.t + d / 360 * 8, 0, sure() - .1); cizik(d); dongu();
  });
  const birak = () => {
    const s = surukle; if (!s) return; surukle = null;
    if (!s.oynadi) return calmali ? dur() : cal();
    kasetDur(); if (simdi().beste) kaset.konum = s.t; else el().currentTime = s.t; if (s.calsin) cal(); else zaman();
  };
  $('plak').addEventListener('pointerup', birak); $('plak').addEventListener('pointercancel', birak);

  /* ---------- Düğmeler ---------- */
  const oynat = () => calmali ? dur() : cal();
  $('oynat').onclick = $('oynat2').onclick = oynat; $('sonraki').onclick = $('sonraki2').onclick = ileri; $('onceki').onclick = geri;
  $('karistir').onclick = () => { karisik = !karisik; yaz('karisik', karisik); ekran(); };
  $('tekrarla').onclick = () => { tekrar = tekrar === 'tek' ? 'liste' : 'tek'; yaz('tekrar', tekrar); ekran(); };
  $('serit').oninput = e => { const t = e.target.value / 1000 * sure(); if (sure()) sar(t); };
  $('ses').value = ses * 100; $('ses').oninput = e => { ses = e.target.value / 100; sessiz = false; yaz('ses', ses); sesUygula(); };
  $('hiz').oninput = e => { const c = simdi().beste && kaset.sayac; if (c) kasetDur(); hiz = +e.target.value; aDuz.playbackRate = aGraf.playbackRate = hiz; $('hizYazi').textContent = hiz.toFixed(2).replace('.', ',') + '×'; if (c) kasetCal(); };
  for (const k in eq) $('eq-' + k).oninput = e => { eq[k] = +e.target.value; motor(); eqUygula(); };
  const secim = (kap, secenek, deger, is) => {
    $(kap).append(...Object.entries(secenek).map(([k, ad]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = ad; b.setAttribute('aria-pressed', k === deger); b.onclick = () => { [...$(kap).children].forEach(z => z.setAttribute('aria-pressed', z === b)); is(k); }; return b; }));
  };
  if (!GORSEL[gorsel]) gorsel = 'koy'; if (!CALGI[calgi]) calgi = 'kutu';
  secim('gorselSec', { koy: 'Köy', halka: 'Işık tacı', aurora: 'Kutup ışığı', kalp: 'Kalp atışı' }, gorsel, k => { gorsel = k; yaz('gorsel', k); });
  secim('havaSec', Object.fromEntries(Object.entries(HAVALAR).map(([k, v]) => [k, v[0]])), hava, k => { hava = k; motor(); havaUygula(); });
  secim('calgiSec', { kutu: 'Müzik kutusu', piyano: 'Piyano', can: 'Çan kulesi', atari: 'Atari' }, calgi, k => { calgi = k; yaz('calgi', k); if (kaset.sayac) kasetCal(); });
  for (const k in ORTAM) {
    const l = document.createElement('label'), y = document.createElement('span'), r = document.createElement('input'); l.className = 'ayar'; y.textContent = ORTAM[k][0];
    Object.assign(r, { type: 'range', min: 0, max: 100, value: 0 }); r.oninput = () => ortamAyar(k, r.value / 100); l.append(y, r); $('ortamlar').append(l);
  }
  const sekmeler = [...document.querySelectorAll('[role=tab]')];
  const sekmeAc = s => sekmeler.forEach(b => { const a = b === s; b.setAttribute('aria-selected', a); b.tabIndex = a ? 0 : -1; $(b.getAttribute('aria-controls')).hidden = !a; });
  sekmeler.forEach((b, i) => { b.onclick = () => sekmeAc(b); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.stopPropagation(); const n = sekmeler[(i + d + sekmeler.length) % sekmeler.length]; sekmeAc(n); n.focus(); } }; });

  function odaDegis(ac) {
    $('oda').classList.toggle('acik', ac); $('oda').inert = !ac; $('sahne').inert = ac; $('odaAc').setAttribute('aria-expanded', ac);
    $('odaYazi').textContent = ac ? 'Oyuna dön' : 'Müzik odası';
    if (ac) { boyutla(); dongu(); $('oynat2').focus({ preventScroll: true }); } else $('odaAc').focus();
  }
  $('odaAc').onclick = $('miniPlakDugme').onclick = () => odaDegis(!odaAcik()); $('odaKapat').onclick = () => odaDegis(false);
  $('dosya').onchange = e => { if (e.target.files.length) ekle(e.target.files); e.target.value = ''; };
  addEventListener('dragover', e => { e.preventDefault(); $('oda').classList.add('birak'); });
  addEventListener('dragleave', e => { if (!e.relatedTarget) $('oda').classList.remove('birak'); });
  addEventListener('drop', e => { e.preventDefault(); $('oda').classList.remove('birak'); if (e.dataTransfer.files.length) ekle(e.dataTransfer.files); });
  addEventListener('keydown', e => {
    if (!odaAcik()) return; if (e.key === 'Escape') return odaDegis(false);
    if (/^(INPUT|BUTTON)$/.test(e.target.tagName)) return;
    if (e.key === ' ') { e.preventDefault(); oynat(); } if (e.key === 'ArrowRight') sar(yer() + 5); if (e.key === 'ArrowLeft') sar(yer() - 5);
  });
  addEventListener('resize', boyutla);
  $('etiket').innerHTML = ASLAN.ciz('mutlu', true);
  $('odaAslan').innerHTML = ASLAN.ciz('mutlu');
  $('odaAslan').onclick = () => {
    const s = $('odaAslan').firstChild; if (s.classList.contains('kukre')) return;
    motor(); kisik = .25; sesUygula(); s.setAttribute('class', 'aslan kukre'); ASLAN.kukre(ctx, M.ana, .9); document.body.classList.add('sars');
    setTimeout(() => { s.setAttribute('class', 'aslan mutlu'); kisik = 1; sesUygula(); document.body.classList.remove('sars'); }, 2100);
  };
  if ('mediaSession' in navigator) for (const [k, f] of [['play', cal], ['pause', dur], ['nexttrack', ileri], ['previoustrack', geri]]) try { navigator.mediaSession.setActionHandler(k, f); } catch {}

  /* ---------- Sayfalarla konuşma ---------- */
  /* Telefonlar sesi yalnızca dokunuş anında açar. Sayfalar bu yüzden buraya doğrudan ulaşır. */
  const uyandir = () => { if (!ctx || ctx.state !== 'running') motor(); };
  for (const o of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(o, uyandir, { capture: true, passive: true });
  window.YB_MUZIK = { uyandir, baslat: () => { if (!calmali) cal(); } };
  addEventListener('message', e => {
    if (e.source !== $('sahne').contentWindow) return;
    if (e.data === 'muzik-baslat' && !calmali) cal();
    if (e.data === 'muzik-kis') { kisik = .12; sesUygula(); }
    if (e.data === 'muzik-ac') { kisik = 1; sesUygula(); }
    if (e.data && /^#[0-9a-f]{6}$/i.test(e.data.tema)) document.documentElement.style.setProperty('--tema', e.data.tema);
  });
  $('sahne').addEventListener('load', () => { kisik = 1; sesUygula(); });

  /* Windows uzantıyı gizlediği için "sarki.mp3.mp3" de denenir */
  liste = [
    ...(A.sarkilar || []).map(s => ({ ad: s.ad, not: s.not, alt: 'Bizim şarkımız', graf: !YEREL, ton: tonBul(s.ad), adresler: [s.dosya, s.dosya + '.mp3'].map(d => 'muzik/' + encodeURIComponent(d)) })),
    ...(window.BESTELER || []).map(b => ({ ad: b.ad, alt: b.alt, beste: b, ton: b.ton }))
  ];
  yukle(); listeCiz(); sesUygula(); ekran(); boyutla(); ciz(0);
  Promise.all([depo(d => d.getAll(), 'readonly'), depo(d => d.getAllKeys(), 'readonly')]).then(([f, k]) => {
    if (!f.length) return; const eski = calmali ? simdi() : null;
    liste.unshift(...f.map((x, i) => dosyaSarki(x, k[i])));
    if (eski) sira = liste.indexOf(eski); else { sira = 0; yukle(); }
    listeCiz(); ekran();
  }).catch(() => {});

  /* Sayfa: #2-hafiza.html gibi bir adres geldiyse onu aç */
  const istenen = location.hash.slice(1);
  $('sahne').src = 'sayfalar/' + (/^[\w-]+\.html$/.test(istenen) ? istenen : 'giris.html');
})();
