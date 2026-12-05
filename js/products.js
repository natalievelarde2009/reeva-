// REEVA | products.js — catálogo de prendas (Marketplace, Home y closet). Edita aquí para agregar o cambiar piezas.
// Cada prenda es única (one of one): por eso la bolsa no tiene cantidades.
// ===== 1. PRENDAS =====
const PRODUCTS = [
  { id: 'chaqueta-hombros', name: 'Off-Shoulder Denim Jacket', cat: 'jackets', price: 85, size: 'M', isNew: true,
    made: '1 denim jacket', story: 'A classic jean jacket opened at the shoulders, re-cut into a halter neckline and closed with a zip.' },
  { id: 'chaleco-ojal', name: 'Keyhole Denim Vest', cat: 'tops', price: 52, size: 'S', isNew: true,
    made: '1 jeans + 1 shirt lining', story: 'Panels from an old pair of jeans shaped into a fitted vest with a keyhole front.' },
  { id: 'top-cuadros-tartan', name: 'Tartan Patchwork Top', cat: 'tops', price: 58, size: 'M', isNew: true,
    made: '3 flannel shirts + denim', story: 'Three flannel shirts cut on the bias and pieced together, finished with denim trims.' },
  { id: 'halter-pelo', name: 'Fur Trim Halter', cat: 'tops', price: 64, size: 'S',
    made: '1 suede skirt + faux fur collar', story: 'A suede skirt rebuilt as an asymmetric halter, with a fur collar from an old coat.' },
  { id: 'falda-estrella-cinturon', name: 'Belted Star Skirt', cat: 'bottoms', price: 46, size: 'S', isNew: true,
    made: '1 jeans + 1 belt', story: 'Black jeans turned into a wrap mini skirt, with a frayed star and a belt sewn across.' },
  { id: 'vestido-denim-gasa', name: 'Denim Chiffon Dress', cat: 'dresses', price: 78, size: 'M',
    made: '1 jeans + 1 chiffon skirt', story: 'A washed denim bodice layered over an old chiffon skirt for an asymmetric hem.' },
  { id: 'short-tul', name: 'Mesh Ruffle Shorts', cat: 'bottoms', price: 55, size: 'S',
    made: '1 jean shorts + mesh', story: 'Dark jean shorts with long mesh ruffles cut from a party dress.' },
  { id: 'jeans-tiras', name: 'Strip Patchwork Jeans', cat: 'bottoms', price: 72, size: 'L',
    made: '7 jeans', story: 'Dozens of denim strips in every wash, sewn side by side into wide-leg jeans.' },

  // ----- Prendas que vienen del marketplace de reeva.zip (fotos reales .webp) -----
  // img     = foto principal. img2 = segunda foto (se ve al pasar el mouse por la tarjeta).
  // oldPrice = precio antes de la oferta (se muestra tachado con la etiqueta Sale).
  // maker   = diseñador/a. OJO: nombres y notas son BORRADORES, cámbienlos por los reales.
  { id: 'star-print-sweater', name: 'Star Print Sweater', cat: 'tops', price: 10, oldPrice: 15, size: 'M',
    img: 'star-sweater.webp', img2: 'star-sweater-look.webp',
    maker: { n: 'Camila R.', note: 'This sweater came to us from a donation box with a tiny hole near the collar. I covered it with one star, then another, and I couldn’t stop.' },
    made: '1 sweater + fabric scraps', story: 'A cozy heather-grey sweater with leopard and denim star appliqués, handmade from reclaimed fabric.' },
  { id: 'shark-patchwork-hoodie', name: 'Shark Patchwork Hoodie', cat: 'tops', price: 25, oldPrice: 35, size: 'L',
    img: 'shark-hoodie-back.webp', img2: 'shark-hoodie-front.webp',
    maker: { n: 'Mateo S.', note: 'The whale shark is the first animal I ever drew. I stitched it from scraps of old school uniforms and shirts that nobody wanted.' },
    made: '1 hoodie + old uniforms', story: 'A navy hoodie with a whale-shark patchwork panel on the back, built from leftover denim and cotton pieces.' },
  { id: 'star-patch-jeans', name: 'Star Patch Jeans', cat: 'bottoms', price: 22, oldPrice: 30, size: 'M',
    img: 'star-jeans-front.webp', img2: 'star-jeans-back.webp',
    maker: { n: 'Valeria M.', note: 'Two pairs of jeans nobody wanted became one. The stars are cut from a pair that was too damaged to wear.' },
    made: '2 jeans', story: 'Wide-leg jeans with studded navy star patches on the hips. Made entirely from reclaimed denim.' },
  { id: 'patchwork-wide-leg-jeans', name: 'Patchwork Wide-Leg Jeans', cat: 'bottoms', price: 28, oldPrice: 38, size: 'L',
    img: 'patch-jeans-1.webp', img2: 'patch-jeans-2.webp',
    maker: { n: 'Andrés P.', note: 'I cut up five pairs of jeans on my kitchen floor and arranged the pieces like a puzzle.' },
    made: '5 jeans', story: 'Relaxed jeans pieced together from different washes of denim, with raw frayed edges. No two pairs are alike.' },
  { id: 'reeva-red-hoodie', name: 'REEVA Red Hoodie', cat: 'tops', price: 20, oldPrice: 28, size: 'M',
    img: 'red-hoodie-1.webp', img2: 'red-hoodie-2.webp',
    maker: { n: 'Lucía T.', note: 'This was our first community hoodie. The red came out a little different every time, and we decided that was the point.' },
    made: '1 hoodie', story: 'A soft brick-red hoodie with the REEVA emblem on the chest. Our everyday piece for the whole community.' },
  { id: 'wide-leg-light-jeans', name: 'Wide-Leg Light Jeans', cat: 'bottoms', price: 20, oldPrice: 28, size: 'S',
    img: 'light-jeans.webp',
    maker: { n: 'Diego C.', note: 'Someone donated these with the hems completely worn down. I rebuilt the waist and finished each leg by hand.' },
    made: '1 jeans', story: 'Light-wash jeans with a loose wide leg, restored and finished by hand to give them a second life.' }
];
// Las prendas con "img" usan esa foto; las demás usan el PNG recortado con su id.
// Prendas de diseñadores (id "d-...") traen su foto en p.data
const productImg = p => p.data || 'img/marketplace/' + (p.img || p.id + '.webp');
// Todo texto escrito por usuarios se escapa antes de ponerlo en HTML
const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const productImg2 = p => 'img/marketplace/' + p.img2;
const CATS = { jackets: 'Jackets', tops: 'Tops', bottoms: 'Bottoms', dresses: 'Dresses',
  'Upcycled Clothing': 'Upcycled Clothing', 'Eco Accessories': 'Eco Accessories', 'Sustainable Fashion': 'Sustainable Fashion' };
const findProduct = id => PRODUCTS.find(p => p.id === id);
const CLOSET = [
  { id: 'chaqueta-hombros', name: 'Off-Shoulder Denim Jacket', type: 'Jacket', material: 'Denim', len: .56,
    made: '1 denim jacket', story: 'A classic jean jacket opened at the shoulders, re-cut into a halter neckline and closed with a zip.' },
  { id: 'chaleco-ojal', name: 'Keyhole Denim Vest', type: 'Top', material: 'Denim', len: .48,
    made: '1 jeans + 1 shirt lining', story: 'Panels from an old pair of jeans shaped into a fitted vest with a keyhole front.' },
  { id: 'top-cuadros-tartan', name: 'Tartan Patchwork Top', type: 'Top', material: 'Flannel', len: .56,
    made: '3 flannel shirts + denim', story: 'Three flannel shirts cut on the bias and pieced together, finished with denim trims.' },
  { id: 'halter-pelo', name: 'Fur Trim Halter', type: 'Top', material: 'Suede', len: .64,
    made: '1 suede skirt + faux fur collar', story: 'A suede skirt rebuilt as an asymmetric halter, with a fur collar from an old coat.' },
  { id: 'falda-estrella-cinturon', name: 'Belted Star Skirt', type: 'Skirt', material: 'Denim', len: .42, hanger: 'clip',
    made: '1 jeans + 1 belt', story: 'Black jeans turned into a wrap mini skirt, with a frayed star and a belt sewn across.' },
  { id: 'vestido-denim-gasa', name: 'Denim Chiffon Dress', type: 'Dress', material: 'Denim', len: .8,
    made: '1 jeans + 1 chiffon skirt', story: 'A washed denim bodice layered over an old chiffon skirt for an asymmetric hem.' },
  { id: 'short-tul', name: 'Mesh Ruffle Shorts', type: 'Shorts', material: 'Denim', len: .8, hanger: 'clip',
    made: '1 jean shorts + mesh', story: 'Dark jean shorts with long mesh ruffles cut from a party dress.' },
  { id: 'jeans-tiras', name: 'Strip Patchwork Jeans', type: 'Jeans', material: 'Denim', len: .84, hanger: 'clip',
    made: '7 jeans', story: 'Dozens of denim strips in every wash, sewn side by side into wide-leg jeans.' }
];

