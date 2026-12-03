
/* ==========================================
   REEVA - INICIALIZADOR GENERAL
   Activa las funciones correspondientes
   a cada página.
========================================== */

document.addEventListener('DOMContentLoaded', () => {

  // Identificar la página actual
  page = document.body.dataset.page || 'home';

  // Ejecutar la función de inicialización
  // correspondiente a la página
  if (typeof onShow !== 'undefined' &&
      typeof onShow[page] === 'function') {

    requestAnimationFrame(() => {
      onShow[page]();
    });

  }

});
