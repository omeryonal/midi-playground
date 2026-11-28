/*
 * The Nest — site ayarları.
 * Bu dosyayı düzenleyerek vitrin ürünlerini ve çalışma saatlerini değiştirebilirsiniz.
 */
window.NEST_CONFIG = {
  // Çalışma saatleri: doldurulduğunda "Ziyaret" bölümünde gösterilir.
  // Örnek: ["Pzt – Cum · 08:00 – 23:00", "Cmt – Paz · 09:00 – 23:00"]
  hours: [],

  // "İmza lezzetler" vitrininde gösterilecek ürünler (menu-data.js içindeki id'ler)
  signatures: [
    "kibris-usulu-kahvalti-tabagi",
    "grill-chicken-nest-burger",
    "egg-benedict-croissant",
    "fettuccine-al-pesto",
    "grilled-salmon-bowl",
    "pesto-chicken-pizza",
    "fly-cheese-steak-sandwich",
    "salty-bacon-pancakes",
    "lotus-latte",
    "iced-strawberry-matcha"
  ],

  // Kahve barı bölümündeki demleme yöntemleri
  brews: [
    { id: "chemex", note: "Kalın filtre, temiz ve parlak fincan" },
    { id: "v60-dripper", note: "Spiral döküm, berrak ve dengeli" },
    { id: "origami", note: "Hızlı akış, yumuşak gövde" },
    { id: "japanese-cold-drip", note: "Soğuk suyla, damla damla" },
    { id: "filter-kahve", note: "Günün klasiği" }
  ]
};
