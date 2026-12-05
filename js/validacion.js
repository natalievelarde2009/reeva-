// REEVA | validacion.js — validación compartida de formularios (cualquier <form data-validate>).
// Valida al enviar y vuelve a validar mientras la persona corrige. Muestra el error bajo el campo.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s\-()]{7,20}$/;
const NAME_RE = /^[\p{L}][\p{L}\s'.-]{1,59}$/u;

// Devuelve el mensaje de error de un campo, o '' si es válido
function fieldError(el) {
  const v = el.value.trim();
  if (el.required && !v) return 'This field is required.';
  if (!v) return '';
  if (el.type === 'email' && !EMAIL_RE.test(v)) return 'Enter a valid email, like name@email.com.';
  if (el.type === 'tel' && !PHONE_RE.test(v)) return 'Enter a valid phone number (digits, spaces, + or -).';
  if (el.name === 'name' && !NAME_RE.test(v)) return 'Use letters only (2–60 characters).';
  if (el.name === 'address' && v.length < 6) return 'Please enter a full address.';
  if (el.maxLength > 0 && v.length > el.maxLength) return 'Too long (max ' + el.maxLength + ' characters).';
  return '';
}

function showError(el, msg) {
  let box = el.parentElement.querySelector('.field-error[data-for="' + (el.name || el.type) + '"]');
  if (!box) {
    box = document.createElement('small');
    box.className = 'field-error';
    box.dataset.for = el.name || el.type;
    box.id = 'err-' + Math.random().toString(36).slice(2, 8);
    box.setAttribute('role', 'alert');
    el.insertAdjacentElement('afterend', box);
  }
  box.textContent = msg;
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (msg) el.setAttribute('aria-describedby', box.id); else el.removeAttribute('aria-describedby');
}

// Valida todo el formulario; enfoca el primer campo con error
function validateForm(form) {
  let first = null;
  form.querySelectorAll('input, select, textarea').forEach(el => {
    const msg = fieldError(el);
    showError(el, msg);
    if (msg && !first) first = el;
  });
  if (first) first.focus();
  return !first;
}
window.validateForm = validateForm;

document.querySelectorAll('form[data-validate]').forEach(form => {
  form.noValidate = true;
  // Se registra primero: si hay errores, bloquea los demás manejadores del submit
  form.addEventListener('submit', e => {
    if (!validateForm(form)) { e.preventDefault(); e.stopImmediatePropagation(); }
  });
  form.addEventListener('input', e => {
    if (e.target.getAttribute('aria-invalid') === 'true') showError(e.target, fieldError(e.target));
  });
});
