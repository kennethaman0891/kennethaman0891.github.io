(function () {
    var root = document.documentElement;
    root.classList.add('js');

    var saved = null;
    try {
        localStorage.removeItem('portfolio-theme');
        saved = localStorage.getItem('portfolio-theme-override');
    } catch (e) {}

    var valid = (saved === 'light' || saved === 'dark') ? saved : null;
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = valid || (prefersDark ? 'dark' : 'light');

    root.setAttribute('data-theme', theme);
    root.setAttribute('data-bs-theme', theme);

    if (valid) {
        var meta = document.querySelector('meta[name="color-scheme"]');
        if (meta) {
            meta.setAttribute('content', valid);
        }
    }
})();
