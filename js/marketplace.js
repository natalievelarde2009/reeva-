// REEVA | marketplace.js — página Marketplace: filtros por categoría y favoritos, búsqueda y orden.
(() => {
  const grid = document.getElementById('grid');
  const chipsEl = document.getElementById('chips');
  const q = document.getElementById('q');
  const sortEl = document.getElementById('sort');
  let cat = 'all';
  document.getElementById('fCount').textContent = PRODUCTS.length;
  document.getElementById('fFrom').textContent = '$' + Math.min(...PRODUCTS.map(p => p.price));
  const strip = document.getElementById('strip');
  strip.innerHTML = '<div class="phead__track">' +
    [...PRODUCTS, ...PRODUCTS].map(p => `<img src="${productImg(p)}" alt="${p.name}">`).join('') + '</div>';
  function renderChips() {
  const cats = [['all', 'All'], ...Object.entries(CATS).filter(([k]) => PRODUCTS.some(p => p.cat === k)), ['fav', 'Favorites']];
  chipsEl.innerHTML = cats.map(([k, label]) => {
    const n = k === 'all' ? PRODUCTS.length : k === 'fav' ? favCount() : PRODUCTS.filter(p => p.cat === k).length;
    return `<button type="button" class="chip ${k === cat ? 'on' : ''}" data-cat="${k}" role="tab">${label} <span${k === 'fav' ? ' id="favN"' : ''}>${n}</span></button>`;
  }).join('');
  }
  renderChips();
  chipsEl.addEventListener('click', e => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    cat = b.dataset.cat;
    chipsEl.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b));
    render();
  });
  q.addEventListener('input', render);
  sortEl.addEventListener('change', render);
  function render() {
    const term = q.value.trim().toLowerCase();
    let list = PRODUCTS.filter(p =>
      (cat === 'all' || (cat === 'fav' ? isFav(p.id) : p.cat === cat)) &&
      (!term || (p.name + ' ' + p.story + ' ' + p.made + ' ' + (p.designer || p.maker?.n || '') + ' ' + CATS[p.cat]).toLowerCase().includes(term)));
    const s = sortEl.value;
    if (s === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (s === 'high') list = [...list].sort((a, b) => b.price - a.price);
    if (s === 'az') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (s === 'za') list = [...list].sort((a, b) => b.name.localeCompare(a.name));
    if (s === 'new') list = [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    grid.innerHTML = list.map(productCard).join('');
    [...grid.children].forEach((c, i) => { c.classList.remove('reveal'); c.style.animationDelay = (i % 8) * 45 + 'ms'; c.classList.add('pop'); });
    document.getElementById('empty').hidden = list.length > 0;
    document.getElementById('emptyMsg').textContent = cat === 'fav' ? 'Tap the heart on any piece to save it here.' : 'Try another word or category — new drops land every week.';
    document.getElementById('resCount').textContent = `Showing ${list.length} of ${PRODUCTS.length} pieces`;
  }
  // Al guardar o quitar un favorito: actualiza el contador y, si estás viendo Favorites, la lista
  document.addEventListener('reeva:favs', () => {
    document.getElementById('favN').textContent = favCount();
    if (cat === 'fav') render();
  });
  // Llegaron las prendas publicadas por diseñadores
  let linked = false;
  document.addEventListener('reeva:products', () => {
    document.getElementById('fCount').textContent = PRODUCTS.length;
    document.getElementById('fFrom').textContent = '$' + Math.min(...PRODUCTS.map(p => p.price));
    renderChips();
    render();
    const piece = new URLSearchParams(location.search).get('piece');
    if (!linked && piece && findProduct(piece)) { linked = true; quickView(piece); }
  });
  render();
})();

