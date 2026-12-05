// REEVA | animations.js — efectos compartidos: cinta (marquee) y aparición (reveal) al hacer scroll.
document.querySelectorAll('.marquee__track').forEach(t => { t.innerHTML += t.innerHTML; });
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
window.observeReveals = () => document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));

observeReveals();

// ----- Imagen faltante (idea de Elizabeth): si una foto no carga, muestra un recuadro con el nombre del archivo esperado -----
function imagenFaltante(img) {
  if (!img || img.tagName !== 'IMG' || img.dataset.fail || img.src.startsWith('data:')) return;
  img.dataset.fail = 1;
  const name = decodeURIComponent((img.getAttribute('src') || '').split('/').pop()).replace(/[<>&"']/g, '');
  img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="100%" height="100%" fill="#f2dcb9"/>' +
    '<text x="50%" y="46%" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#cb1b03">Missing image</text>' +
    '<text x="50%" y="57%" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#25799b">' + name + '</text></svg>');
}
document.addEventListener('error', e => imagenFaltante(e.target), true);          // fotos que fallan después
document.querySelectorAll('img').forEach(img => {                                  // fotos que ya fallaron antes de este script
  if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) imagenFaltante(img);
});
