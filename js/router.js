// REEVA | router.js — marca el enlace activo del menú según <body data-page="..."> y dibuja la bolsa.
document.querySelectorAll('[data-key]').forEach(link => {
  const current = document.body.dataset.page;
  link.classList.toggle('active', link.dataset.key === current);
  if (link.dataset.key === current) link.setAttribute('aria-current', 'page');
});
if (typeof renderBag === 'function') renderBag();
