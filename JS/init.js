
/* =====================================
   REEVA - PAGE INITIALIZATION
===================================== */

document.addEventListener('DOMContentLoaded', function () {

    const currentPage = document.body.dataset.page || 'home';

    if (typeof onShow !== 'undefined' &&
        typeof onShow[currentPage] === 'function') {

        requestAnimationFrame(() => {
            onShow[currentPage]();
        });

    }

});
