// REEVA | beta.js — página "Coming soon": muestra el nombre de la función pedida (?feature=Instagram).
// Solo letras, números y espacios, y siempre con textContent (nunca HTML).
const feature = (new URLSearchParams(location.search).get('feature') || '')
  .replace(/[^\p{L}\p{N} ]/gu, '').trim().slice(0, 40);
if (feature) document.getElementById('betaFeature').textContent = feature;
