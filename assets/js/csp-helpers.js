(function () {
    'use strict';

    // CSP-compliant inline style replacement
    // Reads data-reveal-delay and data-bg-color attributes and sets CSS custom properties
    function applyDataAttributes() {
        // Handle reveal delays
        document.querySelectorAll('[data-reveal-delay]').forEach(function (el) {
            var delay = el.getAttribute('data-reveal-delay');
            if (delay) {
                el.style.setProperty('--reveal-delay', delay + 'ms');
            }
        });

        // Handle background colors
        document.querySelectorAll('[data-bg-color]').forEach(function (el) {
            var color = el.getAttribute('data-bg-color');
            if (color) {
                el.style.setProperty('background-color', color);
            }
        });
    }

    // Run as early as possible
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyDataAttributes);
    } else {
        applyDataAttributes();
    }
})();
