
/* =====================================
   REEVA - PAGE INITIALIZATION
===================================== */

document.addEventListener('DOMContentLoaded', function () {

    // Actualizar la página actual
    page = document.body.dataset.page || 'home';

    // Ejecutar la inicialización de la página
    if (typeof onShow !== 'undefined' &&
        typeof onShow[page] === 'function') {

        requestAnimationFrame(function () {
            onShow[page]();
        });

    }

});
