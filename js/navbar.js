// REEVA | navbar.js — navbar y menú móvil compartidos (se crean una sola vez para todas las páginas).
const nav = document.createElement('header');
nav.className = 'nav';
nav.innerHTML = `
  <div class="wrap nav__in">
    <a href="index.html" class="nav__logo" aria-label="REEVA home"><img src="img/shared/logo.webp" alt="REEVA"></a>
    <ul class="nav__links">
      ${PAGES.map(p => `<li><a href="${p.href}" data-key="${p.key}">${p.label}</a></li>`).join('')}
    </ul>
    <div class="nav__icons">
      <button class="icon-btn" id="loginOpen" type="button" aria-label="Log in">${ICONS.user}</button>
      <button class="icon-btn" id="bagBtn" type="button" aria-label="Open bag">${ICONS.bag}<span class="bag-count" id="bagCount">0</span></button>
      <button class="icon-btn nav__burger" id="burger" type="button" aria-label="Open menu">${ICONS.menu}</button>
    </div>
  </div>`;
document.body.prepend(nav);
// Enlace "saltar al contenido" (accesibilidad)
const mainEl = document.querySelector('main');
if (mainEl) { mainEl.id = mainEl.id || 'main'; nav.insertAdjacentHTML('beforebegin', `<a class="skip" href="#${mainEl.id}">Skip to content</a>`); }
const mmenu = document.createElement('nav');
mmenu.className = 'mmenu';
mmenu.innerHTML =
  `<button class="icon-btn mmenu__close" id="mclose" type="button" aria-label="Close menu">${ICONS.close}</button>` +
  PAGES.map(p => `<a href="${p.href}" data-key="${p.key}">${p.label}</a>`).join('');
document.body.appendChild(mmenu);
document.getElementById('burger').addEventListener('click', () => { mmenu.classList.add('open'); document.body.style.overflow = 'hidden'; });
document.getElementById('mclose').addEventListener('click', () => { mmenu.classList.remove('open'); document.body.style.overflow = ''; });

/* REEVA — Login modal */
const loginModalStyles = document.createElement("link");
loginModalStyles.rel = "stylesheet";
loginModalStyles.href = "css/login-modal.css";
document.head.appendChild(loginModalStyles);

const loginOverlay = document.createElement("div");
loginOverlay.className = "login-overlay";
loginOverlay.id = "loginOverlay";
loginOverlay.hidden = true;

loginOverlay.innerHTML = `
  <section class="login-modal" role="dialog"
    aria-modal="true" aria-labelledby="loginTitle">

    <button class="login-modal__close" id="loginClose"
      type="button" aria-label="Cerrar ventana">&times;</button>

    <header class="login-modal__brand">
      <img class="login-modal__logo"
        src="img/shared/logo.webp" alt="REEVA">
      <h2 id="loginTitle">Welcome back</h2>
      <p id="loginSubtitle">Log in to your REEVA account</p>
    </header>

    <div class="login-modal__tabs">
      <button type="button" id="modalLoginTab" class="active">Log in</button>
      <button type="button" id="modalSignupTab">Sign up</button>
    </div>

    <button type="button" class="login-modal__google" id="modalGoogle">
      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
        alt="">
      Continue with Google
    </button>

    <div class="login-modal__divider">OR CONTINUE WITH EMAIL</div>

    <form id="modalAuthForm" class="login-modal__form">
      <label id="modalNameWrap" hidden>
        Name
        <input id="modalName" type="text" maxlength="60" autocomplete="name">
      </label>

      <fieldset class="role-pick" id="modalRoleWrap" hidden>
        <legend>I want to join as</legend>
        <label><input type="radio" name="modalRole" value="client"><span><b>Client</b><small>Share sketch ideas.</small></span></label>
        <label><input type="radio" name="modalRole" value="designer"><span><b>Designer</b><small>Create and sell pieces.</small></span></label>
      </fieldset>

      <label id="modalStudioWrap" hidden>
        Studio or brand name (optional)
        <input id="modalStudio" type="text" maxlength="60" autocomplete="organization">
      </label>

      <label>
        Email address
        <input id="modalEmail" type="email"
          placeholder="you@example.com" autocomplete="email" required>
      </label>

      <label>
        Password
        <span class="pass-field">
          <input id="modalPassword" type="password"
            placeholder="Enter your password" minlength="6"
            autocomplete="current-password" required>
          <button type="button" id="modalEye" aria-pressed="false" aria-label="Show password"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="eye-slash" d="M4 4l16 16"/></svg></button>
        </span>
      </label>

      <button type="submit" class="login-modal__submit" id="modalSubmit">
        Log in
      </button>
    </form>

    <p class="login-modal__message" id="modalMessage"
      role="status" aria-live="polite"></p>
  </section>
`;

document.body.appendChild(loginOverlay);

const loginOpen = document.getElementById("loginOpen");
const loginClose = document.getElementById("loginClose");
const modalLoginTab = document.getElementById("modalLoginTab");
const modalSignupTab = document.getElementById("modalSignupTab");
const modalGoogle = document.getElementById("modalGoogle");
const modalAuthForm = document.getElementById("modalAuthForm");
const modalEmail = document.getElementById("modalEmail");
const modalPassword = document.getElementById("modalPassword");
const modalSubmit = document.getElementById("modalSubmit");
const modalMessage = document.getElementById("modalMessage");
const modalTitle = document.getElementById("loginTitle");
const modalSubtitle = document.getElementById("loginSubtitle");

function openLoginModal() {
  loginOverlay.hidden = false;
  document.body.style.overflow = "hidden";
  modalMessage.textContent = "";
  loginClose.focus();
}

function closeLoginModal() {
  loginOverlay.hidden = true;
  document.body.style.overflow = "";
  loginOpen.focus();
}

loginClose.addEventListener("click", closeLoginModal);
loginOverlay.addEventListener("click", event => {
  if (event.target === loginOverlay) closeLoginModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !loginOverlay.hidden) closeLoginModal();
});

// Cuentas, roles, prendas de diseñadores y buscador (módulos de Firebase)
const loadError = error => {
  console.error("Could not load REEVA accounts:", error);
  modalMessage.textContent = "Authentication could not be loaded. Please refresh.";
  loginOpen.onclick = openLoginModal;
};
import("./account.js").catch(loadError);
document.addEventListener("DOMContentLoaded", () => {
  import("./community.js").catch(error => console.error("Could not load community features:", error));
  if (document.body.dataset.page === "blog") import("./comments.js").catch(error => console.error("Could not load comments:", error));
});
