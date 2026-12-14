/* =========================================================
 * animations.js - GSAP Animation System
 * Implements Zajno-style animation principles:
 * 1. Easing - Natural acceleration/deceleration
 * 2. Offset & Delay - Staggered animations
 * 3. Fade-in/out - Smooth transitions
 * 4. Transform & Morph - Object transformations
 * 5. Masking - Clip-path reveals
 * 6. Dimension - 3D floating effects
 * 7. Parallax - Layered depth
 * 8. Zoom - Scale transitions
 * ========================================================= */

(function () {
    'use strict';

    // Wait for GSAP to load
    if (typeof gsap === 'undefined') {
        console.warn('GSAP not loaded yet. Animations will initialize when ready.');
        return;
    }

    // Register ScrollTrigger plugin
    if (typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
    }

    // =========================================================
    // 1. EASING DEFINITIONS (Zajno Principle #1)
    // =========================================================
    const EASING = {
        // Standard easing
        ease: 'power2.inOut',
        easeIn: 'power2.in',
        easeOut: 'power2.out',

        // Cubic - longer acceleration/deceleration
        cubic: 'power3.inOut',
        cubicIn: 'power3.in',
        cubicOut: 'power3.out',

        // Elastic - bouncy effect
        elastic: 'elastic.out(1, 0.3)',

        // Back - slight overshoot
        back: 'back.out(1.7)',
        backIn: 'back.in(1.7)',

        // Custom smooth
        smooth: 'power4.inOut',
        smoothOut: 'power4.out',
    };

    // =========================================================
    // 2. REDUCED MOTION CHECK
    // =========================================================
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
        // Make all elements visible immediately
        document.querySelectorAll('[data-reveal]').forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'none';
        });
        return; // Skip all animations
    }

    // =========================================================
    // 3. HERO ANIMATIONS
    // =========================================================
    function initHeroAnimations() {
        const hero = document.querySelector('.hero');
        if (!hero) return;

        const tl = gsap.timeline({
            defaults: { ease: EASING.cubicOut, clearProps: 'transform,opacity' }
        });

        tl.from('.hero-title', {
            opacity: 0,
            y: 26,
            duration: 0.85,
        });

        tl.from('.hero-role-pill', {
            opacity: 0,
            y: 12,
            stagger: 0.08,
            duration: 0.5,
        }, '-=0.45');

        tl.from('.hero-subtitle', {
            opacity: 0,
            y: 18,
            duration: 0.7,
        }, '-=0.35');

        tl.from('.hero-actions-wrap', {
            opacity: 0,
            y: 18,
            duration: 0.65,
        }, '-=0.4');

        tl.from('.hero-metric', {
            opacity: 0,
            y: 14,
            stagger: 0.08,
            duration: 0.55,
        }, '-=0.35');

        tl.from('.hero-visual', {
            opacity: 0,
            y: 28,
            scale: 0.98,
            duration: 0.85,
        }, '-=0.75');

        // Ambient grid parallax
        gsap.to('.grid-overlay', {
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 1,
            },
            y: 50,
            opacity: 0.2,
        });

        // Subtle hero scroll parallax
        gsap.to('.hero-grid', {
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 1.5,
            },
            y: 45,
            opacity: 0.15,
        });
    }

    // =========================================================
    // 4. SECTION REVEAL ANIMATIONS (Fade-in/out principle)
    // =========================================================
    function initSectionReveals() {
        // Section headings with enhanced animation (main.js handles [data-reveal] visibility)
        document.querySelectorAll('.section-head').forEach(head => {
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: head,
                    start: 'top 80%',
                }
            });

            // fromTo() with explicit end values: .from() would capture the
            // element's current opacity as its end value, and at init time
            // [data-reveal] elements are still at opacity 0 (no .in-view yet),
            // which pinned every section heading at opacity 0 forever.
            tl.fromTo(head.querySelector('.eyebrow'),
                { opacity: 0, y: 15 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    ease: EASING.easeOut,
                });

            tl.fromTo(head.querySelector('.section-title'),
                { opacity: 0, y: 20 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    ease: EASING.cubicOut,
                }, '-=0.3');

            if (head.querySelector('.section-lead')) {
                tl.fromTo(head.querySelector('.section-lead'),
                    { opacity: 0, y: 15 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.6,
                        ease: EASING.easeOut,
                    }, '-=0.4');
            }
        });
    }

    // =========================================================
    // 5. STAGGERED GRID ANIMATIONS (Offset & Delay principle)
    // =========================================================
    function initStaggerAnimations() {
        // Project cards stagger (scoped to #projects so #experience/#education are never gated)
        gsap.from('.projects .project-card', {
            scrollTrigger: {
                trigger: '.projects .row',
                start: 'top 75%',
            },
            opacity: 0,
            y: 40,
            stagger: {
                each: 0.15,
                from: 'start',
            },
            duration: 0.8,
            ease: EASING.cubicOut,
        });

        // Skill cards stagger
        gsap.from('.expertise-block', {
            scrollTrigger: {
                trigger: '.expertise-scroll-track',
                start: 'top 75%',
            },
            opacity: 0,
            y: 30,
            scale: 0.95,
            stagger: {
                each: 0.12,
                from: 'center',
            },
            duration: 0.7,
            ease: EASING.back,
        });

        // Service cards stagger — explicit end values so the tween can never
        // capture the pre-reveal (opacity 0) state as its destination.
        gsap.fromTo('.wid-card',
            { opacity: 0, y: 40, rotateX: 5 },
            {
                scrollTrigger: {
                    trigger: '#what-i-do .wid-grid',
                    start: 'top 75%',
                },
                opacity: 1,
                y: 0,
                rotateX: 0,
                stagger: {
                    each: 0.15,
                    from: 'start',
                },
                duration: 0.8,
                ease: EASING.cubicOut,
            }
        );

        // Tech tags stagger (per project card)
        document.querySelectorAll('.project-tech').forEach(group => {
            const tags = group.querySelectorAll('.tech-tag');
            if (!tags.length) return;
            gsap.from(tags, {
                scrollTrigger: {
                    trigger: group,
                    start: 'top 88%',
                },
                opacity: 0,
                scale: 0.85,
                stagger: {
                    each: 0.04,
                    from: 'start',
                },
                duration: 0.45,
                ease: EASING.back,
            });
        });

        // Skill tags stagger (per expertise block)
        document.querySelectorAll('.expertise-block-tags').forEach(group => {
            const tags = group.querySelectorAll('.expertise-tag');
            if (!tags.length) return;
            gsap.from(tags, {
                scrollTrigger: {
                    trigger: group,
                    start: 'top 88%',
                },
                opacity: 0,
                x: -10,
                stagger: {
                    each: 0.03,
                    from: 'start',
                },
                duration: 0.35,
                ease: EASING.easeOut,
                immediateRender: false,
            });
        });

        // Philosophy items (explicit end values so [data-reveal] never traps at opacity 0)
        gsap.fromTo('.philosophy-item',
            { opacity: 0, x: -30 },
            {
                scrollTrigger: {
                    trigger: '.philosophy-grid',
                    start: 'top 75%',
                },
                opacity: 1,
                x: 0,
                stagger: {
                    each: 0.15,
                    from: 'start',
                },
                duration: 0.7,
                ease: EASING.cubicOut,
                clearProps: 'transform,opacity',
            }
        );

        // Why cards
        gsap.from('.why-card', {
            scrollTrigger: {
                trigger: '.why-me .row',
                start: 'top 75%',
            },
            opacity: 0,
            y: 30,
            scale: 0.9,
            stagger: {
                each: 0.12,
                from: 'center',
            },
            duration: 0.6,
            ease: EASING.back,
        });

        // Mission/Vision cards
        gsap.from('.mv-card', {
            scrollTrigger: {
                trigger: '.about .row.mt-5',
                start: 'top 80%',
            },
            opacity: 0,
            y: 40,
            rotateY: 5,
            stagger: {
                each: 0.2,
                from: 'start',
            },
            duration: 0.8,
            ease: EASING.cubicOut,
        });

        // Fact items
        gsap.from('.fact-item', {
            scrollTrigger: {
                trigger: '.facts-list',
                start: 'top 80%',
            },
            opacity: 0,
            x: 20,
            stagger: {
                each: 0.1,
                from: 'start',
            },
            duration: 0.6,
            ease: EASING.easeOut,
        });
    }

    // =========================================================
    // 6. CARD 3D HOVER EFFECTS (Dimension principle)
    // =========================================================
    function initCardHoverEffects() {
        // Add perspective to cards
        const cards = document.querySelectorAll('.project-card, .wid-card, .expertise-block, .why-card, .mv-card');

        cards.forEach(card => {
            card.style.transformStyle = 'preserve-3d';
            card.style.perspective = '1000px';

            card.addEventListener('mousemove', (e) => {
                if (prefersReducedMotion) return;

                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateX = ((y - centerY) / centerY) * -5;
                const rotateY = ((x - centerX) / centerX) * 5;

                gsap.to(card, {
                    rotateX: rotateX,
                    rotateY: rotateY,
                    y: card.classList.contains('expertise-block') ? -6 : 0,
                    duration: 0.4,
                    ease: 'power2.out',
                    transformPerspective: 1000,
                });
            });

            card.addEventListener('mouseleave', () => {
                gsap.to(card, {
                    rotateX: 0,
                    rotateY: 0,
                    y: 0,
                    duration: 0.6,
                    ease: EASING.cubicOut,
                });
            });
        });
    }

    // =========================================================
    // 7. PARALLAX EFFECTS (Parallax principle)
    // =========================================================
    function initParallaxEffects() {
        // Marquee speed on scroll (grid-overlay parallax already handled in initHeroAnimations)
        gsap.to('.marquee-track', {
            scrollTrigger: {
                trigger: '.marquee',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.5,
            },
            x: -50,
        });
    }

    // =========================================================
    // 8. MASKING / CLIP-PATH REVEALS (Masking principle)
    // =========================================================
    function initMaskAnimations() {
        // Project bar reveal with clip-path
        document.querySelectorAll('.project-bar').forEach(bar => {
            gsap.from(bar, {
                scrollTrigger: {
                    trigger: bar,
                    start: 'top 90%',
                },
                scaleX: 0,
                transformOrigin: 'left center',
                duration: 0.8,
                ease: EASING.cubicOut,
            });
        });
    }

    // =========================================================
    // 9. TRANSFORM & MORPH ANIMATIONS (Transform principle)
    // =========================================================
    function initTransformAnimations() {
        // Icon scale on scroll
        document.querySelectorAll('.wid-icon, .mv-icon, .why-icon, .learning-icon').forEach(icon => {
            gsap.from(icon, {
                scrollTrigger: {
                    trigger: icon,
                    start: 'top 85%',
                },
                scale: 0,
                rotation: -15,
                duration: 0.6,
                ease: EASING.back,
            });
        });

        // Social links bounce (separate triggers for contact vs footer)
        gsap.from('.contact-social-link', {
            scrollTrigger: {
                trigger: '.contact-social',
                start: 'top 90%',
            },
            scale: 0,
            stagger: {
                each: 0.08,
                from: 'start',
            },
            duration: 0.5,
            ease: EASING.elastic,
        });

        gsap.from('.footer-social a', {
            scrollTrigger: {
                trigger: '.footer-social',
                start: 'top 92%',
            },
            scale: 0,
            stagger: {
                each: 0.08,
                from: 'start',
            },
            duration: 0.5,
            ease: EASING.elastic,
        });

        // Theme toggle rotation
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                gsap.fromTo(themeToggle, 
                    { rotation: 0 },
                    { rotation: 360, duration: 0.5, ease: EASING.cubicOut }
                );
            });
        }
    }

    // =========================================================
    // 10. ZOOM TRANSITIONS (Zoom principle)
    // =========================================================
    function initZoomAnimations() {
        // Scroll-to-top button zoom
        const scrollTopBtn = document.getElementById('scrollTop');
        if (scrollTopBtn) {
            scrollTopBtn.addEventListener('mouseenter', () => {
                gsap.to(scrollTopBtn, {
                    scale: 1.1,
                    duration: 0.3,
                    ease: EASING.back,
                });
            });

            scrollTopBtn.addEventListener('mouseleave', () => {
                gsap.to(scrollTopBtn, {
                    scale: 1,
                    duration: 0.3,
                    ease: EASING.easeOut,
                });
            });
        }
    }

    // =========================================================
    // 11. MICRO-INTERACTIONS
    // =========================================================
    function initMicroInteractions() {
        // Button hover effects
        document.querySelectorAll('.btn, .btn-cta, .project-link').forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                gsap.to(btn, {
                    scale: 1.02,
                    duration: 0.2,
                    ease: 'power2.out',
                });
            });

            btn.addEventListener('mouseleave', () => {
                gsap.to(btn, {
                    scale: 1,
                    duration: 0.3,
                    ease: EASING.easeOut,
                });
            });

            btn.addEventListener('mousedown', () => {
                gsap.to(btn, {
                    scale: 0.98,
                    duration: 0.1,
                });
            });

            btn.addEventListener('mouseup', () => {
                gsap.to(btn, {
                    scale: 1.02,
                    duration: 0.1,
                });
            });
        });

        // Nav link underline animation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('mouseenter', () => {
                gsap.to(link, {
                    '--underline-scale': 1,
                    duration: 0.3,
                    ease: EASING.easeOut,
                });
            });
        });

        // Form input focus effects (let CSS handle focus/validation rings cleanly)
        document.querySelectorAll('.contact-input').forEach(input => {
            input.addEventListener('focus', () => {
                gsap.to(input, {
                    scale: 1.01,
                    duration: 0.25,
                    ease: EASING.easeOut,
                });
            });

            input.addEventListener('blur', () => {
                gsap.to(input, {
                    scale: 1,
                    duration: 0.25,
                    ease: EASING.easeOut,
                    clearProps: 'transform',
                });
            });
        });
    }

    // =========================================================
    // 12. MARQUEE ENHANCEMENT
    // =========================================================
    function initMarqueeEnhancement() {
        // Marquee hover pause is handled natively in CSS via .marquee:hover .marquee-track
    }

    // =========================================================
    // 13. FOOTER ANIMATIONS
    // =========================================================
    function initFooterAnimations() {
        // Footer columns stagger
        gsap.from('.footer-main > div', {
            scrollTrigger: {
                trigger: '.site-footer',
                start: 'top 85%',
            },
            opacity: 0,
            y: 30,
            stagger: {
                each: 0.15,
                from: 'start',
            },
            duration: 0.7,
            ease: EASING.cubicOut,
        });

        // Footer bottom
        gsap.from('.footer-bottom', {
            scrollTrigger: {
                trigger: '.footer-bottom',
                start: 'top 95%',
            },
            opacity: 0,
            duration: 0.8,
            ease: EASING.easeOut,
        });
    }

    // =========================================================
    // 14. LOADING ANIMATION
    // =========================================================
    function initLoadingAnimation() {
        // Smooth page load
        gsap.from('body', {
            opacity: 0,
            duration: 0.5,
            ease: 'power2.out',
        });
    }

    // =========================================================
    // 15. FAILSAFE — reveal anything stuck hidden
    //    If a ScrollTrigger never fires (layout shift, resize,
    //    horizontal container), els stay at opacity 0 forever.
    //    Force them visible once they've scrolled past their
    //    trigger zone.
    // =========================================================
    function initStuckRevealFailsafe() {
        const selector = [
            '.expertise-tag', '.tech-tag', '.fact-item', '.philosophy-item',
            '.why-card', '.mv-card', '.project-card', '.wid-card',
            '.expertise-block', '.footer-main > div', '.footer-bottom',
        ].join(', ');

        const fix = () => {
            const scrollY = window.scrollY || window.pageYOffset;
            document.querySelectorAll(selector).forEach((el) => {
                const top = el.getBoundingClientRect().top + scrollY;
                // Element has scrolled well past the viewport top, so its
                // trigger zone ('top 85%' etc.) has definitely fired.
                if (top < scrollY - 100 && parseFloat(getComputedStyle(el).opacity) < 1) {
                    gsap.set(el, { opacity: 1, x: 0, y: 0, scale: 1 });
                }
            });
        };

        window.addEventListener('scroll', () => requestAnimationFrame(fix), { passive: true });
        window.setTimeout(fix, 4000); // also self-heal after load even without scroll
    }

    // =========================================================
    // INITIALIZE ALL ANIMATIONS
    // =========================================================
    function init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', init);
            return;
        }

        // Small delay to ensure GSAP is fully loaded
        setTimeout(() => {
            initLoadingAnimation();
            initHeroAnimations();
            initSectionReveals();
            initStaggerAnimations();
            initCardHoverEffects();
            initParallaxEffects();
            initMaskAnimations();
            initTransformAnimations();
            initZoomAnimations();
            initMicroInteractions();
            initMarqueeEnhancement();
            initFooterAnimations();
            initStuckRevealFailsafe();

            // Refresh ScrollTrigger after all animations are set up
            if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.refresh();
            }

            console.log('🎬 Portfolio animations initialized');
        }, 100);
    }

    // Start initialization
    init();

    // Handle dynamic content (if any)
    window.addEventListener('load', () => {
        if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
        }
    });

})();
