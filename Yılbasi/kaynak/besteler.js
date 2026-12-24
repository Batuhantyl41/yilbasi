/* Sitenin kendi çaldığı parçalar. Geleneksel ezgiler telifsizdir, son ikisi bu site için yazıldı.
   Nota yazımı: "E4:1.5" = 4. oktav Mi, 1,5 vuruş. R = sus. */
(() => {
  const JB = 'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5';
  const JINGLE = JB + ' E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 ' + JB + ' G4:1 G4:1 F4:1 D4:1 C4:4';
  const TA = 'C4:.5 F4:.75 F4:.25 F4:1.5 G4:.5 A4:.75 A4:.25 A4:1.5 A4:.5 G4:.5 A4:.5 Bb4:1 E4:1 G4:1 F4:1 R:.5 ';
  const TB = 'C5:.5 C5:.5 A4:.5 D5:1.5 C5:.5 C5:.5 Bb4:.5 Bb4:1.5 Bb4:.5 Bb4:.5 G4:.5 C5:1.5 Bb4:.5 Bb4:.5 A4:.5 A4:1.5 ';
  const NA = 'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 ', N1 = 'E4:1.5 D4:.5 D4:2 ', N2 = 'D4:1.5 C4:.5 C4:2 ';
  const HAVUZ = ['A4', 'C5', 'D5', 'E5', 'G5', 'E5', 'D5', 'C5'];
  // Lo-fi ezgisi her açılışta aynı olsun diye sabit tohumlu rastgelelik
  let toh = 27; const r = () => (toh = toh * 16807 % 2147483647) / 2147483647;
  const lofi = Array.from({ length: 64 }, () => r() < .4 ? 'R:1' : HAVUZ[Math.floor(r() * 8)] + (r() < .3 ? ':.5 ' + HAVUZ[Math.floor(r() * 8)] + ':.5' : ':1')).join(' ');
  window.BESTELER = [
    { ad: 'Kar altında lo-fi', alt: 'Bu site için bestelendi', olcu: 4, bpm: 74, ton: 262, davul: true, tekrar: 3, akor: 'Fmaj7 Em7 Dm7 Cmaj7', ezgi: lofi },
    { ad: 'Jingle Bells', alt: 'Kızak çanlarıyla', olcu: 4, bpm: 176, ton: 350, can: true, akor: 'C C C C F C D G C C C C F C G C', ezgi: JINGLE },
    { ad: 'Sessiz Gece', alt: 'Ninni gibi', olcu: 3, bpm: 92, ton: 222, akor: 'C C C C G G C C F F C C F F C C G G C C C G C C',
      ezgi: 'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:3 C4:3' },
    { ad: 'Mutlu Noeller, Mutlu Yıllar', alt: 'We Wish You', olcu: 3, bpm: 168, ton: 140, on: 1, can: true, akor: 'G C A D B Em D G G D Em D G G D G',
      ezgi: 'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 D4:1 G4:1 G4:1 G4:1 F#4:2 F#4:1 G4:1 F#4:1 E4:1 D4:2 A4:1 B4:1 A4:1 G4:1 D5:1 D4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2' },
    { ad: 'Çam Ağacı', alt: 'O Tannenbaum', olcu: 3, bpm: 104, ton: 165, on: .5, akor: 'F F C F F F C F F C C F F F C F', ezgi: TA + TA + TB + TA },
    { ad: 'Neşeye Övgü', alt: 'Beethoven', olcu: 4, bpm: 126, ton: 42, akor: 'C G C G C G C C G G G G C G C C', ezgi: NA + N1 + NA + N2 + 'D4:1 D4:1 E4:1 C4:1 D4:1 E4:.5 F4:.5 E4:1 C4:1 D4:1 E4:.5 F4:.5 E4:1 D4:1 C4:1 D4:1 G3:2 ' + NA + N2 },
    { ad: 'Aslanın Valsi', alt: 'Bu site için bestelendi', olcu: 3, bpm: 132, ton: 28, akor: 'Am Am Dm Am F C E Am Am Am Dm Am F G C C',
      ezgi: 'A4:2 C5:1 E5:2 D5:.5 C5:.5 D5:2 F5:1 E5:3 F5:1 E5:1 D5:1 E5:1 C5:2 B4:1 D5:1 G#4:1 A4:3 A4:2 C5:1 E5:2 A5:1 F5:1 D5:1 F5:1 E5:3 A4:1 C5:1 F5:1 D5:1 G5:1 F5:1 E5:3 C5:3' }
  ];
})();
