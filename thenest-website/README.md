# The Nest Bakery & Coffee — Web Sitesi

Lapta, Girne'deki The Nest Bakery & Coffee için sıfırdan tasarlanmış, tek sayfalık statik web sitesi.
Marka renkleri (kahve `#3d2817`, karamel `#d4a574`, krem `#f5e6d3`, espresso `#1a1410`) ve logodaki adaçayı yeşili (`#899977`) korunmuştur.

## Bölümler
- **Hero** — editoryal tipografi, kemer formlu fotoğraf kompozisyonu, dönen rozet
- **Hikâye** — kaydırdıkça okunan metin + üç sütun (Şefin mutfağı / Kahve ritüeli / Kıbrıs'tan)
- **İmza lezzetler** — sürüklenebilir yatay vitrin
- **Günün ritmi** — sabahtan akşama, kaydırmaya bağlı görsel geçişi
- **Menü** — 26 kategori, 131 ürün; bölüm sekmeleri, anlık arama (Türkçe karakter duyarsız), diyet filtresi, alerjen hariç tutma, kart/liste görünümü, yapışkan kategori çubuğu, ürün detay penceresi (klavye ok tuşları ve mobilde kaydırma ile gezinme, paylaşma, `#urun-<id>` derin bağlantı)
- **Kahve barı**, **Galeri**, **Ziyaret** (harita, yol tarifi, WhatsApp), **Footer**
- Mobilde alttan sabit hızlı işlem çubuğu (Menü · Ara · WhatsApp · Yol tarifi)

## Teknik
- Derleme gerektirmez: düz HTML + CSS + JS. Herhangi bir statik barındırmaya (Netlify, Vercel, GitHub Pages, cPanel) klasörü olduğu gibi yükleyin.
- Fontlar (Fraunces, Manrope — SIL OFL) ve Lenis (yumuşak kaydırma, MIT) site içinde barındırılır; Google Fonts/CDN bağımlılığı yoktur.
- Görseller WebP, iki boyutta (`-s` 560px, `-l` 1000px), lazy-load.
- SEO: meta/OG etiketleri ve schema.org `CafeOrCoffeeShop` yapılandırılmış verisi.
- Erişilebilirlik: klavye ile gezinme, odak halkaları, `prefers-reduced-motion` desteği, semantik `<dialog>`.

## Düzenleme
| Ne | Nerede |
|---|---|
| Çalışma saatleri (şu an boş — doldurulunca "Ziyaret"te görünür) | `assets/js/config.js` → `hours` |
| Vitrin ürünleri, demleme yöntemleri | `assets/js/config.js` |
| Menü ürünleri, fiyatlar, açıklamalar | `assets/js/menu-data.js` |
| Renkler, yazı tipleri | `assets/css/styles.css` → `:root` |

**Menü veya config değiştikten sonra** menünün HTML'e yeniden yazılması için çalıştırın (JavaScript'siz görüntüleyiciler, link önizlemeleri ve arama motorları menüyü bu sayede görür):

```bash
npm i -D playwright && node tools/prerender.js
```

Yeni ürün görseli eklemek için `assets/img/menu/` içine `<id>-s.webp` ve `<id>-l.webp` koyup ürüne `"i":"<id>"` ekleyin.

## Yerelde çalıştırma
```bash
cd thenest-website && python3 -m http.server 8000
# http://localhost:8000
```

Menü verileri ve ürün fotoğrafları restoranın mevcut dijital menüsünden alınmıştır.
