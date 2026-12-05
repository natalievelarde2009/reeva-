// REEVA | components.js — parte compartida por TODAS las páginas: lista de páginas, íconos, footer, bolsa y vista rápida.
// Editar el footer aquí lo cambia en todo el sitio. El menú está en navbar.js.
const PAGES = [
  { key: 'home', href: 'index.html', label: 'Home' },
  { key: 'collections', href: 'collection-centers.html', label: 'Collections Centers' },
  { key: 'about', href: 'about-reeva.html', label: 'About REEVA' },
  { key: 'marketplace', href: 'marketplace.html', label: 'Marketplace' },
  { key: 'blog', href: 'blog.html', label: 'Blog' }
];
// Página actual: cada HTML la declara en <body data-page="...">
const page = document.body.dataset.page || '';
const ICONS = {
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 8h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 8h16M4 16h11"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l16 16M20 4L4 20"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 3v11a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.5 4 5 4"/></svg>'
};

const SOCIAL = { instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook', youtube: 'YouTube', x: 'X', linkedin: 'LinkedIn' };
const footer = document.createElement('footer');
footer.className = 'footer';
footer.innerHTML = `
  <div class="wrap">
    <div class="footer__top">
      <div class="footer__brand">
        <img src="img/shared/logo.webp" alt="REEVA">
        <p>REEVA connects people, emerging designers and sustainable fashion to give every garment a second life.</p>
      </div>
      <div>
        <h4>Explore</h4>
        <ul>${PAGES.map(p => `<li><a href="${p.href}">${p.label}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h4>Contact</h4>
        <ul>
          <li><a href="mailto:contacto@reeva.pa">contacto@reeva.pa</a></li>
          <li><a href="tel:+50780000000">+507 8000-0000</a></li>
          <li><address>123 Innovation Street,<br>Panama City</address></li>
        </ul>
      </div>
      <div>
        <h4>Follow us</h4>
        <div class="footer__social">
          ${['instagram', 'tiktok', 'facebook', 'youtube', 'x', 'linkedin'].map(k => `<a role="img" aria-label="${SOCIAL[k]}">${ICONS[k]}</a>`).join('')}
        </div>
      </div>
    </div>
    <p class="footer__big" aria-hidden="true">REEVA</p>
    <div class="footer__bottom">
      <p>© 2026 REEVA. All rights reserved.</p>
      <p class="footer__legal"><a href="faq.html">FAQ</a> · <a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a></p>
      <p>Where Every Garment Tells a New Story.</p>
    </div>
  </div>`;
document.body.appendChild(footer);
document.body.insertAdjacentHTML('beforeend', `
  <div class="scrim" id="scrim"></div>
  <div class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="mName">
    <button class="icon-btn modal__close" id="mClose" type="button" aria-label="Close">${ICONS.close}</button>
    <div class="modal__img"><img id="mImg" alt="Product photo"></div>
    <div class="modal__body">
      <span class="eyebrow" id="mCat"></span>
      <h3 id="mName"></h3>
      <span class="modal__price" id="mPrice"></span>
      <div class="modal__chips" id="mChips"></div>
      <p class="modal__story" id="mStory"></p>
      <p class="modal__made" id="mMade"></p>
      <p class="modal__maker" id="mMaker" hidden></p>
      <button class="btn" id="mAdd" type="button">Add to bag <span class="arr">&rarr;</span></button>
    </div>
  </div>
  <aside class="drawer" id="drawer" aria-label="Your bag">
    <div class="drawer__head"><h3>Your bag</h3><button class="icon-btn" id="dClose" type="button" aria-label="Close bag">${ICONS.close}</button></div>
    <ul class="drawer__list" id="dList"></ul>
    <div class="drawer__foot">
      <div class="drawer__total"><span>Total</span><span id="dTotal">$0</span></div>
      <a class="btn" id="dCheckout" href="checkout.html">Checkout <span class="arr">&rarr;</span></a>
      <p class="drawer__note" id="dNote"></p>
    </div>
  </aside>
  <div class="toast" id="toast"></div>`);
