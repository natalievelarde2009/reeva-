
/* =====================================
   REEVA - INITIALIZATION SYSTEM
===================================== */

// Global page functions
var onShow = window.onShow || {};

// Current page
var page = document.body.dataset.page || 'home';

// Initialize page when HTML is ready
document.addEventListener('DOMContentLoaded', function () {

    page = document.body.dataset.page || 'home';

    if (typeof onShow[page] === 'function') {
        requestAnimationFrame(function () {
            onShow[page]();
        });
    }

});
