/* ============================================================
   SİTENİN BÜTÜN AYARLARI BURADA
   Sadece tırnak içindeki yazıları ve sayıları değiştir.
   Virgülleri ve tırnakları silmemeye dikkat et.
   Yazıların içinde {ad} geçen yere sevgilinin adı gelir.
   ============================================================ */
window.AYAR = {

  // --- İSİMLER ---
  sevgiliAdi: "Sevgilim",          // Örnek: "Elif"
  imza: "Seni çok seven ben",      // Mektubun altındaki imza
  yeniYil: 2027,

  // --- MÜZİK --- (dosyaları "muzik" klasörüne koy)
  // Birden fazla şarkı eklemek için satırı kopyala.
  // not: müzik odasında şarkının altında görünen küçük yazı.
  sarkilar: [
    { dosya: "sarki.mp3", ad: "Toprak Yağmura", not: "Bizim şarkımız, {ad}" },
  ],

  // --- 1. OYUN: ÇARKIFELEK ---
  hediyeSayisi: 8,                 // Kaç hediye varsa o kadar dilim (1 ile 40 arası)
  cikanHediyeCarktanSilinsin: true,// true: aynı numara iki kez çıkmaz
  // İstersen numaraya özel not yaz. Yazmadığın numarada hazır yazı çıkar.
  hediyeNotlari: {
    // 1: "Bunu görünce aklıma hemen sen geldin.",
    // 2: "Üşüdüğünde beni hatırla.",
  },

  // --- FOTOĞRAF NOTLARI --- (fotograflar/1.jpg, 2.jpg ... )
  // Hafıza oyununda eşleşince ve finaldeki albümde görünür.
  fotoNotlari: {
    // 1: "İlk fotoğrafımız",
    // 2: "O gün ne çok gülmüştük",
  },

  // --- 3. OYUN: KALP YAĞMURU ---
  yakalaHedef: 30,                 // Kazanmak için gereken puan
  yakalaSure: 45,                  // Saniye

  // --- 4. SÜS: ŞU AN BOŞ ---
  // Kazı kazan kaldırıldı, yerine yenisi gelecek. Aşağıdaki kuponlar şimdilik kullanılmıyor.
  kaziHakki: 3,                    // Kaç kart kazıyabilsin?
  kuponlar: [
    "Sınırsız sarılma hakkı",
    "Film gecesi: filmi sen seçiyorsun",
    "Sana kendi ellerimle yemek yapacağım",
    "Bir günlüğüne her dediğin olur",
    "20 dakikalık masaj",
    "Sürpriz bir buluşma, planı bende",
  ],

  // --- 5. OYUN: BİZ TESTİ ---
  // dogru: doğru seçeneğin sırası (1, 2, 3...). "hepsi" yazarsan her cevap doğru olur.
  sorular: [
    { soru: "Bu ilişkide kim daha çok seviyor?",
      secenekler: ["Ben", "Sen", "Berabere, uzatmalara gidiyor"],
      dogru: "hepsi", not: "İtiraz ediyorum, ben daha çok seviyorum." },
    { soru: "Üşüdüğünde ilk ne yaparız?",
      secenekler: ["Kaloriferi açarız", "Sarılırız", "Hırka ararız"],
      dogru: 2, not: "Kalorifer ikinci sırada." },
    { soru: "Bu gece saat tam 00.00 olunca ne olacak?",
      secenekler: ["Uyuyor olacağız", "Telefona bakacağız", "Yeni yıla sarılarak gireceğiz"],
      dogru: 3, not: "Bunu takvime yazdım bile." },
    { soru: "Yeni yılda en çok ne istiyorum?",
      secenekler: ["Seninle daha çok gezmek", "Seninle daha çok gülmek", "Seninle daha çok vakit"],
      dogru: "hepsi", not: "Hepsinde sen varsın, gerisi ayrıntı." },

    // Size özel sorular: baştaki // işaretlerini sil ve doldur.
    // { soru: "İlk nerede buluştuk?",
    //   secenekler: ["Kafede", "Sahilde", "Sinemada"],
    //   dogru: 2, not: "O günü hiç unutmadım." },
  ],

  // --- AĞACIN ALTINDAKİ ASLAN --- (her uyandığında sıradakini söyler)
  aslanSozleri: [
    "Ormanın kralı benim ama bu kalbin sahibi sensin, {ad}.",
    "Beni uyandırmaya cesaret eden ilk kişisin. Sevdim seni.",
    "Bir aslan kadar cesur, bir kedi kadar tatlısın.",
    "Kükrememden korkmadın mı? Tamam, hediyeleri hak ediyorsun.",
  ],

  // --- YENİ OYUNLAR --- (zor gelirse sayıları düşür)
  aslanHediye: 3,                  // 6. oyun: aslandan kaç hediye alınacak
  ritimHedef: 60,                  // 8. oyun: notaların yüzde kaçı tutulmalı
  kizakSure: 45,                   // 9. oyun: eve varış kaç saniye sürsün

  // --- FİNAL ---
  finalKilitli: true,              // false: final oyunlar bitmeden de açılır
  mektup: [
    "Bu siteyi yaparken fark ettim: bu yıldan aklımda kalan güzel şeylerin çoğunda sen varsın.",
    "Bazen büyük bir gün, bazen sıradan bir akşam. Yanımda sen olunca ikisi de aynı derecede güzeldi.",
    "Yeni yıldan çok bir şey istemiyorum. Daha çok gülelim, daha çok gezelim, zor günlerde de birbirimizin elini bırakmayalım.",
    "İyi ki varsın. Mutlu yıllar, {ad}.",
  ],
};
