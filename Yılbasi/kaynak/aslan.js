/* Aslan: çizimi ve kodla üretilen sesleri. Hem müzik odası hem oyunlar kullanır. */
(() => {
  const yele = (cx, cy, r, b, n, renk) => Array.from({ length: n }, (_, i) => {
    const a = i / n * Math.PI * 2;
    return `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r).toFixed(1)}" r="${b}" fill="${renk}"/>`;
  }).join('');
  const kafa = `<g class="as-kafa">
    <g class="as-yele">${yele(160, 82, 40, 17, 14, '#8a3d14')}${yele(160, 82, 31, 15, 12, '#b8571b')}</g>
    <circle cx="131" cy="53" r="11" fill="#e79a35"/><circle cx="131" cy="54" r="6" fill="#a9501f"/>
    <circle cx="189" cy="53" r="11" fill="#e79a35"/><circle cx="189" cy="54" r="6" fill="#a9501f"/>
    <ellipse cx="160" cy="82" rx="35" ry="33" fill="#f4b04a"/>
    <g class="as-kapali" fill="none" stroke="#4a1f0c" stroke-width="3.4" stroke-linecap="round"><path d="M138 77q7 6 14 0M168 77q7 6 14 0"/></g>
    <g class="as-mutlu" fill="none" stroke="#4a1f0c" stroke-width="3.4" stroke-linecap="round"><path d="M138 79q7-8 14 0M168 79q7-8 14 0"/></g>
    <g class="as-acik"><ellipse cx="145" cy="76" rx="6.5" ry="7.5" fill="#fff"/><ellipse cx="175" cy="76" rx="6.5" ry="7.5" fill="#fff"/><circle cx="146" cy="77" r="4" fill="#3a1a08"/><circle cx="174" cy="77" r="4" fill="#3a1a08"/><circle cx="147.500" cy="75" r="1.400" fill="#fff"/><circle cx="175.500" cy="75" r="1.400" fill="#fff"/></g>
    <g class="as-kas" fill="none" stroke="#8a3d14" stroke-width="4" stroke-linecap="round"><path d="M135 64l16 5M185 64l-16 5"/></g>
    <g class="as-agiz-acik"><path d="M141 95Q160 88 179 95 184 126 160 129 136 126 141 95z" fill="#6d1420"/><path d="M147 119q13-11 26 0-6 9-13 9t-13-9z" fill="#f0788a"/><path d="M145 95l5 11 5-12zM175 95l-5 11-5-12z" fill="#fff"/></g>
    <g class="as-agiz"><ellipse cx="150" cy="98" rx="13" ry="10" fill="#ffe3b0"/><ellipse cx="170" cy="98" rx="13" ry="10" fill="#ffe3b0"/><path d="M160 94v6q-5 7-11 3M160 100q5 7 11 3" fill="none" stroke="#4a1f0c" stroke-width="2.6" stroke-linecap="round"/></g>
    <path d="M151 86h18q1 6-9 11-10-5-9-11z" fill="#4a1f0c"/>
    <g class="as-sapka"><path d="M127 49Q134 8 178 10 199 14 207 41L196 45Q190 34 184 33 192 42 191 50z" fill="#d3203f"/><circle cx="203" cy="46" r="9" fill="#fff"/><rect x="121" y="43" width="76" height="14" rx="7" fill="#fff" transform="rotate(3 160 50)"/></g>
  </g>`;
  const govde = `<ellipse cx="118" cy="160" rx="104" ry="8" fill="#000" opacity=".16"/>
    <g class="as-kuyruk"><path d="M42 138Q4 134 14 100" fill="none" stroke="#e79a35" stroke-width="9" stroke-linecap="round"/><path d="M14 106Q-4 92 12 74 30 88 14 106z" fill="#8a3d14"/></g>
    <g class="as-nefes"><path d="M34 158Q22 92 92 88 160 84 178 158z" fill="#eda23d"/><ellipse cx="62" cy="136" rx="32" ry="24" fill="#f4b04a"/></g>
    <rect x="40" y="144" width="54" height="16" rx="8" fill="#f4b04a"/>`;
  const pati = `<g fill="#f9bf62"><rect x="118" y="138" width="42" height="22" rx="11"/><rect x="164" y="138" width="42" height="22" rx="11"/></g><path d="M130 152v6M141 152v6M178 152v6M189 152v6" stroke="#c97b22" stroke-width="2.4" stroke-linecap="round"/>`;

  const stil = document.createElement('style');
  stil.textContent = `
  .aslan{overflow:visible;display:block}
  .aslan .as-acik,.aslan .as-mutlu,.aslan .as-kas,.aslan .as-agiz-acik{display:none}
  .aslan.uyanik .as-acik,.aslan.kukre .as-acik,.aslan.kukre .as-kas,.aslan.kukre .as-agiz-acik,.aslan.mutlu .as-mutlu{display:inline}
  .aslan.uyanik .as-kapali,.aslan.kukre .as-kapali,.aslan.mutlu .as-kapali,.aslan.kukre .as-agiz{display:none}
  .aslan .as-kafa{transform-origin:160px 110px;transition:transform .35s cubic-bezier(.3,1.5,.5,1)}
  .aslan .as-nefes{transform-origin:100px 160px;animation:as-nefes 3.6s ease-in-out infinite}
  .aslan .as-kuyruk{transform-origin:42px 138px;animation:as-kuyruk 5s ease-in-out infinite}
  .aslan:not(.uyanik):not(.kukre):not(.mutlu) .as-kafa{transform:translateY(20px) rotate(5deg)}
  .aslan.kukre .as-kafa{transform:translateY(-8px) scale(1.16);animation:as-titre .09s linear infinite}
  .aslan.mutlu .as-kuyruk{animation-duration:1.1s}
  @keyframes as-nefes{50%{transform:scaleY(1.05)}}
  @keyframes as-kuyruk{50%{transform:rotate(14deg)}}
  @keyframes as-titre{50%{translate:2px 1px}}`;
  document.head.append(stil);

  const ciz = (sinif = '', yalnizKafa = false) => yalnizKafa
    ? `<svg class="aslan ${sinif}" viewBox="98 0 124 142" aria-hidden="true">${kafa}</svg>`
    : `<svg class="aslan ${sinif}" viewBox="-6 0 236 170" aria-hidden="true">${govde}${kafa}${pati}</svg>`;

  const gurultu = (ctx, sn) => {
    const b = ctx.createBuffer(1, ctx.sampleRate * sn, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = b; return s;
  };
  /* Kükreme: hırıltılı ses telleri + nefes, boğaz filtreleri ve vadi yankısı */
  function kukre(ctx, hedef = ctx.destination, guc = 1) {
    const t = ctx.currentTime + .02, L = 2.3;
    const cik = ctx.createGain();
    cik.gain.setValueAtTime(.0001, t);
    cik.gain.exponentialRampToValueAtTime(.55 * guc, t + .22);
    cik.gain.setValueAtTime(.55 * guc, t + 1.1);
    cik.gain.exponentialRampToValueAtTime(.0001, t + L);
    const bogaz = ctx.createGain(); bogaz.gain.value = .6;
    const hirilti = ctx.createOscillator(), hg = ctx.createGain();
    hirilti.type = 'sawtooth'; hirilti.frequency.setValueAtTime(34, t); hirilti.frequency.linearRampToValueAtTime(21, t + L);
    hg.gain.value = .42; hirilti.connect(hg).connect(bogaz.gain);
    const egri = new Float32Array(1024).map((_, i) => Math.tanh((i / 512 - 1) * 3.2));
    const boz = ctx.createWaveShaper(); boz.curve = egri;
    for (const [k, g] of [[1, .5], [1.013, .4], [.5, .45]]) {
      const o = ctx.createOscillator(), v = ctx.createGain(); o.type = 'sawtooth'; v.gain.value = g;
      o.frequency.setValueAtTime(82 * k, t); o.frequency.exponentialRampToValueAtTime(158 * k, t + .4);
      o.frequency.exponentialRampToValueAtTime(118 * k, t + 1.2); o.frequency.exponentialRampToValueAtTime(52 * k, t + L);
      o.connect(v).connect(bogaz); o.start(t); o.stop(t + L);
    }
    const n = gurultu(ctx, L), ng = ctx.createGain(); ng.gain.value = .5; n.connect(ng).connect(bogaz); n.start(t);
    bogaz.connect(boz);
    for (const [f, q, g] of [[240, 1.4, 1.1], [620, 2.2, .9], [1250, 2.5, .4]]) {
      const b = ctx.createBiquadFilter(), v = ctx.createGain(); b.type = 'bandpass'; b.Q.value = q; v.gain.value = g;
      b.frequency.setValueAtTime(f * .7, t); b.frequency.linearRampToValueAtTime(f * 1.15, t + .45); b.frequency.linearRampToValueAtTime(f * .6, t + L);
      boz.connect(b).connect(v).connect(cik);
    }
    const yanki = ctx.createDelay(1), yg = ctx.createGain(), yf = ctx.createBiquadFilter();
    yanki.delayTime.value = .31; yg.gain.value = .3; yf.type = 'lowpass'; yf.frequency.value = 900;
    cik.connect(hedef); cik.connect(yanki); yanki.connect(yf).connect(yg); yg.connect(yanki); yg.connect(hedef);
    hirilti.start(t); hirilti.stop(t + L);
    setTimeout(() => yg.disconnect(), 5500);
  }
  /* Mırıltı: sakin, 24 Hz titreşimli alçak ses. Süre biterken kendiliğinden susar. */
  function mirla(ctx, hedef = ctx.destination, sure = 2.2, guc = 1) {
    const t = ctx.currentTime + .02, n = gurultu(ctx, sure), f = ctx.createBiquadFilter(), v = ctx.createGain(), z = ctx.createGain(), o = ctx.createOscillator(), og = ctx.createGain();
    f.type = 'lowpass'; f.frequency.value = 260; v.gain.value = .5; o.type = 'sawtooth'; o.frequency.value = 24; og.gain.value = .5;
    z.gain.setValueAtTime(.0001, t); z.gain.linearRampToValueAtTime(1.6 * guc, t + .3); z.gain.setValueAtTime(1.6 * guc, t + sure - .5); z.gain.linearRampToValueAtTime(.0001, t + sure);
    o.connect(og).connect(v.gain); n.connect(f).connect(v).connect(z).connect(hedef); n.start(t); o.start(t); o.stop(t + sure);
  }
  window.ASLAN = { ciz, kukre, mirla };
})();
