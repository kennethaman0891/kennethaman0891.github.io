/* =========================================================
 * main.js v2 - Frontend interactions
 * 1. Header background on scroll
 * 2. Scroll-to-top button
 * 3. Active nav link on scroll
 * 4. Scroll reveal (IntersectionObserver)
 * 5. Count-up stats
 * ========================================================= */

(function () {
    'use strict';

    // Enable JS-gated styles (scroll reveal hides content only with JS active)
    document.documentElement.classList.add('js');

    var header = document.getElementById('siteHeader');
    var scrollTopBtn = document.getElementById('scrollTop');
    var navLinks = document.querySelectorAll('.site-header .nav-link[href^="#"]');
    var sections = [];
    var ticking = false;

    // ---------- Nav / header ----------

    navLinks.forEach(function (link) {
        var id = link.getAttribute('href');
        var el = document.getElementById(id.replace('#', ''));
        if (el) {
            sections.push({ id: id, el: el, link: link });
        }
    });

    function onScroll() {
        var y = window.scrollY || document.documentElement.scrollTop;

        if (header) {
            header.classList.toggle('scrolled', y > 40);
        }

        if (scrollTopBtn) {
            scrollTopBtn.classList.toggle('show', y > 200);
        }

        if (sections.length > 0) {
            var current = '#hero';
            for (var i = sections.length - 1; i >= 0; i--) {
                if (sections[i].el.offsetTop - 140 <= y) {
                    current = sections[i].id;
                    break;
                }
            }
            sections.forEach(function (item) {
                item.link.classList.toggle('active', item.id === current);
                if (item.id === current) {
                    item.link.setAttribute('aria-current', 'page');
                } else {
                    item.link.removeAttribute('aria-current');
                }
            });
        }

        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            window.requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    onScroll();

    // ---------- Scroll reveal ----------

    var revealEls = document.querySelectorAll('[data-reveal]');

    function revealAll() {
        revealEls.forEach(function (el) {
            el.classList.add('in-view');
        });
    }

    if ('IntersectionObserver' in window) {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.01, rootMargin: '0px 0px 80px 0px' });

        revealEls.forEach(function (el) {
            revealObserver.observe(el);
        });
    } else {
        revealAll();
    }

    // Safety net: reveal anything still hidden shortly after load so
    // no content ever stays invisible (screenshots, no scroll, etc.).
    window.addEventListener('load', function () {
        setTimeout(revealAll, 1200);
    });

    // ---------- Count-up stats ----------

    var counters = document.querySelectorAll('[data-count]');
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function animateCount(el) {
        var target = parseFloat(el.getAttribute('data-count'));
        var decimals = (el.getAttribute('data-count').split('.')[1] || '').length;
        var duration = 1400;
        var start = null;

        function step(ts) {
            if (!start) start = ts;
            var progress = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 4); // easeOutQuart
            var value = target * eased;
            el.textContent = value.toFixed(decimals);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                el.textContent = target.toFixed(decimals);
            }
        }

        window.requestAnimationFrame(step);
    }

    if (counters.length) {
        if (reducedMotion || !('IntersectionObserver' in window)) {
            counters.forEach(function (el) {
                el.textContent = parseFloat(el.getAttribute('data-count')).toString();
            });
        } else {
            var countObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        animateCount(entry.target);
                        countObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.4 });

            counters.forEach(function (el) {
                countObserver.observe(el);
            });
        }
    }
    // ---------- Theme Toggle ----------

    var themeToggle = document.getElementById('themeToggle');
    var html = document.documentElement;
    var colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    var colorSchemeMq = window.matchMedia('(prefers-color-scheme: dark)');
    var STORAGE_KEY = 'portfolio-theme-override';

    function getStoredTheme() {
        try {
            localStorage.removeItem('portfolio-theme');
            var stored = localStorage.getItem(STORAGE_KEY);
            return (stored === 'light' || stored === 'dark') ? stored : null;
        } catch (e) {
            return null;
        }
    }

    function getSystemTheme() {
        return colorSchemeMq.matches ? 'dark' : 'light';
    }

    function applyTheme(theme, isOverride) {
        html.setAttribute('data-theme', theme);
        html.setAttribute('data-bs-theme', theme);
        if (colorSchemeMeta) {
            colorSchemeMeta.setAttribute('content', isOverride ? theme : 'light dark');
        }
        if (themeToggle) {
            themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
            themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
        }
    }

    function syncFromEnvironment() {
        var stored = getStoredTheme();
        applyTheme(stored || getSystemTheme(), Boolean(stored));
    }

    // Initialize theme without pinning system preference to localStorage
    syncFromEnvironment();

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            var current = html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            var target = current === 'dark' ? 'light' : 'dark';
            var system = getSystemTheme();
            var isOverride = target !== system;

            try {
                if (isOverride) {
                    localStorage.setItem(STORAGE_KEY, target);
                } else {
                    localStorage.removeItem(STORAGE_KEY);
                }
            } catch (e) {
                // Storage unavailable; still apply theme for current session
            }

            applyTheme(target, isOverride);
        });
    }

    // Follow OS theme changes when no explicit override is stored
    if (typeof colorSchemeMq.addEventListener === 'function') {
        colorSchemeMq.addEventListener('change', function () {
            if (!getStoredTheme()) {
                applyTheme(getSystemTheme(), false);
            }
        });
    }

    // Stay in sync across browser tabs
    window.addEventListener('storage', function (e) {
        if (e.key === STORAGE_KEY) {
            syncFromEnvironment();
        }
    });

    // ---------- Expertise horizontal drag + wheel scroll + marquee-style auto drift ----------
    var expertiseTrack = document.getElementById('expertiseScroll');
    if (expertiseTrack) {
        var isDown = false, startX, scrollLeft, isHovering = false, isDragging = false;
        expertiseTrack.addEventListener('mousedown', function (e) {
            isDown = true; isDragging = true; expertiseTrack.classList.add('dragging');
            startX = e.pageX - expertiseTrack.offsetLeft;
            scrollLeft = expertiseTrack.scrollLeft;
        });
        expertiseTrack.addEventListener('mouseleave', function () { isDown = false; isDragging = false; isHovering = false; expertiseTrack.classList.remove('dragging'); });
        expertiseTrack.addEventListener('mouseenter', function () { isHovering = true; });
        expertiseTrack.addEventListener('mouseup', function () { isDown = false; isDragging = false; expertiseTrack.classList.remove('dragging'); });
        expertiseTrack.addEventListener('mousemove', function (e) {
            if (!isDown) return; e.preventDefault();
            var x = e.pageX - expertiseTrack.offsetLeft;
            expertiseTrack.scrollLeft = scrollLeft - (x - startX);
        });
        expertiseTrack.addEventListener('touchstart', function () { isHovering = true; }, { passive: true });
        expertiseTrack.addEventListener('touchend', function () { setTimeout(function(){ isHovering = false; }, 1200); }, { passive: true });
        expertiseTrack.addEventListener('wheel', function (e) {
            // Let normal vertical page scrolling pass through; support Shift+Wheel for horizontal scroll
            if (!e.shiftKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
            if (expertiseTrack.scrollWidth <= expertiseTrack.clientWidth) return;
            e.preventDefault();
            expertiseTrack.scrollLeft += e.deltaY;
        }, { passive: false });

        // Auto-drift that mirrors the top marquee rhythm — pauses on hover/drag/focus/reduced-motion
        if (!reducedMotion) {
            var driftAccum = 0;
            var driftPaused = function(){ return isHovering || isDragging || isDown || document.hidden || expertiseTrack.matches(':focus-within'); };
            var drift = function(){
                if (!driftPaused() && expertiseTrack.scrollWidth > expertiseTrack.clientWidth) {
                    driftAccum += 0.45;
                    if (driftAccum >= 1) {
                        var step = Math.floor(driftAccum);
                        expertiseTrack.scrollLeft += step;
                        driftAccum -= step;
                    }
                    if (expertiseTrack.scrollLeft >= expertiseTrack.scrollWidth - expertiseTrack.clientWidth - 1) {
                        expertiseTrack.scrollLeft = 0;
                        driftAccum = 0;
                    }
                }
                requestAnimationFrame(drift);
            };
            requestAnimationFrame(drift);
        }
    }
    // Hero interactive architecture console tabs
    var heroConsole = document.querySelector('[data-hero-console]');
    if (heroConsole) {
        var consoleTabs = Array.prototype.slice.call(heroConsole.querySelectorAll('[data-console-tab]'));
        var consolePanels = Array.prototype.slice.call(heroConsole.querySelectorAll('[data-console-panel]'));

        var activateConsoleTab = function (tab, focusTab) {
            var targetId = tab.getAttribute('data-console-tab');
            consoleTabs.forEach(function (t) {
                var isSelected = t === tab;
                t.classList.toggle('is-active', isSelected);
                t.setAttribute('aria-selected', isSelected ? 'true' : 'false');
                t.setAttribute('tabindex', isSelected ? '0' : '-1');
            });
            consolePanels.forEach(function (panel) {
                var match = panel.getAttribute('data-console-panel') === targetId;
                panel.classList.toggle('is-active', match);
                panel.hidden = !match;
            });
            if (focusTab) {
                tab.focus();
            }
        };

        consoleTabs.forEach(function (tab, index) {
            tab.addEventListener('click', function () {
                activateConsoleTab(tab, false);
            });
            tab.addEventListener('keydown', function (e) {
                var nextIndex = null;
                if (e.key === 'ArrowRight') nextIndex = (index + 1) % consoleTabs.length;
                else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + consoleTabs.length) % consoleTabs.length;
                else if (e.key === 'Home') nextIndex = 0;
                else if (e.key === 'End') nextIndex = consoleTabs.length - 1;

                if (nextIndex !== null) {
                    e.preventDefault();
                    activateConsoleTab(consoleTabs[nextIndex], true);
                }
            });
        });
    }

    // Projects category filter
    var projFilterBtns = document.querySelectorAll('[data-proj-filter]');
    var projCards = document.querySelectorAll('#projGrid [data-proj-group]');
    var projVisibleCount = document.getElementById('projVisibleCount');

    if (projFilterBtns.length && projCards.length) {
        projFilterBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var group = btn.getAttribute('data-proj-filter');
                var visible = 0;

                projFilterBtns.forEach(function (b) {
                    var active = b === btn;
                    b.classList.toggle('is-active', active);
                    b.setAttribute('aria-pressed', active ? 'true' : 'false');
                });

                projCards.forEach(function (card) {
                    var match = group === 'all' || card.getAttribute('data-proj-group') === group;
                    card.hidden = !match;
                    if (match) {
                        card.classList.add('in-view');
                        visible++;
                    }
                });

                if (projVisibleCount) {
                    projVisibleCount.textContent = String(visible);
                }

                if (typeof ScrollTrigger !== 'undefined') {
                    ScrollTrigger.refresh();
                }
            });
        });
    }

    // Skills discipline filter
    var skillFilterBtns = document.querySelectorAll('[data-skill-filter]');
    var skillCapCards = document.querySelectorAll('#skillsCapsGrid [data-skill-group]');
    var skillsCapsGrid = document.getElementById('skillsCapsGrid');

    if (skillFilterBtns.length && skillCapCards.length) {
        skillFilterBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var group = btn.getAttribute('data-skill-filter');

                skillFilterBtns.forEach(function (b) {
                    var active = b === btn;
                    b.classList.toggle('is-active', active);
                    b.setAttribute('aria-pressed', active ? 'true' : 'false');
                });

                skillCapCards.forEach(function (card) {
                    var match = group === 'all' || card.getAttribute('data-skill-group') === group;
                    card.hidden = !match;
                    if (match) {
                        card.classList.add('in-view');
                    }
                });

                if (skillsCapsGrid) {
                    skillsCapsGrid.classList.toggle('is-filtered', group !== 'all');
                }

                if (typeof ScrollTrigger !== 'undefined') {
                    ScrollTrigger.refresh();
                }
            });
        });
    }

    // Close mobile navbar collapse after clicking a nav link/CTA, outside click, or Escape
    var mainNav = document.getElementById('mainNav');
    if (mainNav && typeof bootstrap !== 'undefined' && bootstrap.Collapse) {
        var hideMobileNav = function () {
            if (mainNav.classList.contains('show')) {
                bootstrap.Collapse.getOrCreateInstance(mainNav).hide();
            }
        };
        mainNav.querySelectorAll('.nav-link, .btn-cta').forEach(function (link) {
            link.addEventListener('click', hideMobileNav);
        });
        document.addEventListener('click', function (e) {
            if (header && !header.contains(e.target)) {
                hideMobileNav();
            }
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                hideMobileNav();
            }
        });
    }

    // Progressive enhancement for .contact-select dropdowns (desktop popover + mobile bottom sheet)
    var nativeSelects = document.querySelectorAll('select.contact-select');
    if (nativeSelects.length) {
        var openSelectWrapper = null;

        var closeSelect = function (wrapper, restoreFocus) {
            if (!wrapper) {
                return;
            }
            var trigger = wrapper.querySelector('.custom-select-trigger');
            var panel = wrapper.querySelector('.custom-select-panel');
            var backdrop = wrapper.querySelector('.custom-select-backdrop');
            wrapper.classList.remove('is-open');
            if (trigger) {
                trigger.setAttribute('aria-expanded', 'false');
                if (restoreFocus) {
                    trigger.focus();
                }
            }
            if (panel) {
                panel.hidden = true;
            }
            if (backdrop) {
                backdrop.hidden = true;
            }
            if (openSelectWrapper === wrapper) {
                openSelectWrapper = null;
            }
            document.body.classList.remove('has-select-sheet');
        };

        nativeSelects.forEach(function (selectEl) {
            if (selectEl.dataset.enhanced === 'true') {
                return;
            }
            selectEl.dataset.enhanced = 'true';

            var wrapper = document.createElement('div');
            wrapper.className = 'custom-select';
            selectEl.parentNode.insertBefore(wrapper, selectEl);
            wrapper.appendChild(selectEl);
            selectEl.classList.add('custom-select-native');
            selectEl.tabIndex = -1;
            selectEl.setAttribute('aria-hidden', 'true');

            var trigger = document.createElement('button');
            trigger.type = 'button';
            trigger.className = 'contact-input custom-select-trigger';
            trigger.setAttribute('aria-haspopup', 'listbox');
            trigger.setAttribute('aria-expanded', 'false');

            var valueSpan = document.createElement('span');
            valueSpan.className = 'custom-select-value';

            var chevronSpan = document.createElement('span');
            chevronSpan.className = 'custom-select-chevron';
            chevronSpan.setAttribute('aria-hidden', 'true');
            chevronSpan.innerHTML = '<i class="bi bi-chevron-down"></i>';

            trigger.appendChild(valueSpan);
            trigger.appendChild(chevronSpan);
            wrapper.appendChild(trigger);

            var backdrop = document.createElement('div');
            backdrop.className = 'custom-select-backdrop';
            backdrop.hidden = true;
            wrapper.appendChild(backdrop);

            var panel = document.createElement('div');
            panel.className = 'custom-select-panel';
            panel.setAttribute('role', 'listbox');
            panel.hidden = true;

            var labelEl = selectEl.id ? document.querySelector('label[for="' + selectEl.id + '"]') : null;
            var sheetTitle = labelEl ? labelEl.textContent.replace('*', '').trim() : 'Select an option';

            var sheetHead = document.createElement('div');
            sheetHead.className = 'custom-select-sheet-head';
            sheetHead.innerHTML = '<span class="custom-select-sheet-handle" aria-hidden="true"></span>' +
                '<div class="custom-select-sheet-bar">' +
                '<span class="custom-select-sheet-title">' + sheetTitle + '</span>' +
                '<button type="button" class="custom-select-sheet-close" aria-label="Close options"><i class="bi bi-x-lg" aria-hidden="true"></i></button>' +
                '</div>';
            panel.appendChild(sheetHead);

            var optionsList = document.createElement('div');
            optionsList.className = 'custom-select-options';
            panel.appendChild(optionsList);
            wrapper.appendChild(panel);

            var optionButtons = [];
            Array.prototype.forEach.call(selectEl.options, function (opt) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'custom-select-option';
                btn.setAttribute('role', 'option');
                btn.dataset.value = opt.value;
                if (opt.value === '') {
                    btn.classList.add('is-placeholder-opt');
                }
                var labelSpan = document.createElement('span');
                labelSpan.className = 'custom-select-option-label';
                labelSpan.textContent = opt.textContent;

                var checkSpan = document.createElement('span');
                checkSpan.className = 'custom-select-option-check';
                checkSpan.setAttribute('aria-hidden', 'true');
                checkSpan.innerHTML = '<i class="bi bi-check2"></i>';

                btn.appendChild(labelSpan);
                btn.appendChild(checkSpan);
                optionsList.appendChild(btn);
                optionButtons.push(btn);

                btn.addEventListener('click', function () {
                    selectEl.value = opt.value;
                    selectEl.dispatchEvent(new Event('change', { bubbles: true }));
                    syncDisplay();
                    closeSelect(wrapper, true);
                });
            });

            function syncDisplay() {
                var selectedOpt = selectEl.options[selectEl.selectedIndex] || selectEl.options[0];
                var currentVal = selectEl.value;
                valueSpan.textContent = selectedOpt ? selectedOpt.textContent : '';
                trigger.classList.toggle('is-placeholder', currentVal === '');
                optionButtons.forEach(function (btn) {
                    var isSel = btn.dataset.value === currentVal;
                    btn.classList.toggle('is-selected', isSel);
                    btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
                });
            }

            syncDisplay();

            var openSelect = function () {
                if (openSelectWrapper && openSelectWrapper !== wrapper) {
                    closeSelect(openSelectWrapper, false);
                }
                panel.hidden = false;
                backdrop.hidden = false;
                wrapper.classList.add('is-open');
                trigger.setAttribute('aria-expanded', 'true');
                openSelectWrapper = wrapper;
                if (window.matchMedia('(max-width: 640px)').matches) {
                    document.body.classList.add('has-select-sheet');
                }
                var activeBtn = wrapper.querySelector('.custom-select-option.is-selected') || optionButtons[0];
                if (activeBtn) {
                    activeBtn.focus();
                }
            };

            trigger.addEventListener('click', function () {
                if (wrapper.classList.contains('is-open')) {
                    closeSelect(wrapper, false);
                } else {
                    openSelect();
                }
            });

            trigger.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openSelect();
                }
            });

            panel.addEventListener('keydown', function (e) {
                var currentIdx = optionButtons.indexOf(document.activeElement);
                if (e.key === 'Escape') {
                    e.preventDefault();
                    closeSelect(wrapper, true);
                } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    var next = optionButtons[Math.min(currentIdx + 1, optionButtons.length - 1)] || optionButtons[0];
                    if (next) next.focus();
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    var prev = optionButtons[Math.max(currentIdx - 1, 0)] || optionButtons[0];
                    if (prev) prev.focus();
                } else if (e.key === 'Home') {
                    e.preventDefault();
                    if (optionButtons[0]) optionButtons[0].focus();
                } else if (e.key === 'End') {
                    e.preventDefault();
                    if (optionButtons.length) optionButtons[optionButtons.length - 1].focus();
                }
            });

            backdrop.addEventListener('click', function () {
                closeSelect(wrapper, true);
            });

            var sheetCloseBtn = sheetHead.querySelector('.custom-select-sheet-close');
            if (sheetCloseBtn) {
                sheetCloseBtn.addEventListener('click', function () {
                    closeSelect(wrapper, true);
                });
            }

            if (labelEl) {
                labelEl.addEventListener('click', function (e) {
                    e.preventDefault();
                    trigger.focus();
                });
            }

            selectEl.addEventListener('change', syncDisplay);
            if (selectEl.form) {
                selectEl.form.addEventListener('reset', function () {
                    setTimeout(syncDisplay, 0);
                });
            }
        });

        document.addEventListener('click', function (e) {
            if (openSelectWrapper && !openSelectWrapper.contains(e.target)) {
                closeSelect(openSelectWrapper, false);
            }
        });
    }
})();
