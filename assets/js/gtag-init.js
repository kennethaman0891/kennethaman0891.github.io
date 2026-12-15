(function () {
    'use strict';

    var script = document.querySelector('script[data-gtag-id]');
    var id = script ? script.getAttribute('data-gtag-id') : '';
    if (!id) return;

    window.dataLayer = window.dataLayer || [];
    function gtag() {
        window.dataLayer.push(arguments);
    }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', id, { anonymize_ip: true });
})();
