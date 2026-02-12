/* ══════════════════════════════════════════════════════════════
   H2B — Advanced Motion Layer v3
   GSAP + ScrollTrigger · Luxury Cursor · Cinematic Scroll
   GPU-accelerated · prefers-reduced-motion safe
   ══════════════════════════════════════════════════════════════ */

(function () {
    'use strict';

    // ── Reduced-motion guard ──
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = () => window.innerWidth < 768;
    const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    /* ─── Motion Constants ─── */
    const M = {
        dur: { fast: 0.35, norm: 0.7, slow: 1.1, hero: 1.3, reveal: 1.4 },
        ease: { smooth: 'power3.out', elegant: 'power2.out', gentle: 'power2.inOut', linear: 'none', bounce: 'back.out(1.4)' },
        dist: { xs: mobile() ? 6 : 8, sm: mobile() ? 8 : 14, md: mobile() ? 14 : 22, lg: mobile() ? 20 : 36 },
        stagger: { tight: 0.06, norm: 0.1, loose: 0.18 },
    };

    // ── Immediate visibility for reduced-motion ──
    if (reducedMotion) {
        document.querySelectorAll('.reveal-on-scroll').forEach(el => {
            el.style.opacity = '1'; el.style.transform = 'none';
        });
        ['#hero-badge', '#hero-heading', '#hero-sub', '#hero-cta', '#hero-arrow'].forEach(s => {
            const el = document.querySelector(s); if (el) el.style.opacity = '1';
        });
        document.body.classList.add('motion-ready');
        return; // skip all animation setup
    }

    // ── Register GSAP ──
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
    gsap.defaults({ force3D: true, overwrite: 'auto' });

    /* ═══════════════════════════════════════════════════════════
       0. PAGE ENTRANCE TRANSITION
    ═══════════════════════════════════════════════════════════ */
    gsap.fromTo('body', { opacity: 0, y: 12 }, {
        opacity: 1, y: 0, duration: 0.38, ease: M.ease.elegant,
        onComplete: () => document.body.classList.add('motion-ready'),
    });

    /* ═══════════════════════════════════════════════════════════
       1. SCROLL PROGRESS BAR
    ═══════════════════════════════════════════════════════════ */
    const progressBar = document.getElementById('scroll-progress');
    if (progressBar) {
        gsap.to(progressBar, {
            width: '100%',
            ease: M.ease.linear,
            scrollTrigger: {
                trigger: document.documentElement,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.3,
            },
        });
    }

    /* ═══════════════════════════════════════════════════════════
       2. FLOATING GOLD PARTICLES
    ═══════════════════════════════════════════════════════════ */
    const particlesContainer = document.getElementById('hero-particles');
    if (particlesContainer && !mobile()) {
        const particleCount = 20;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('hero-particle');
            const size = Math.random() * 4 + 2;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.bottom = '-10px';
            particle.style.animationDuration = (Math.random() * 8 + 6) + 's';
            particle.style.animationDelay = (Math.random() * 10) + 's';
            particlesContainer.appendChild(particle);
        }
    }

    /* ═══════════════════════════════════════════════════════════
       3. CUSTOM LUXURY CURSOR (desktop + non-touch only)
    ═══════════════════════════════════════════════════════════ */
    if (!touch && !mobile()) {
        const dot = document.getElementById('cursor-dot');
        const ring = document.getElementById('cursor-ring');

        if (dot && ring) {
            let mx = window.innerWidth / 2, my = window.innerHeight / 2;
            let dx = mx, dy = my, rx = mx, ry = my;
            const lerpDot = 0.18, lerpRing = 0.09;

            document.addEventListener('mousemove', e => { mx = e.pageX; my = e.pageY; }, { passive: true });

            // Show cursor once mouse moves
            document.addEventListener('mousemove', function show() {
                dot.style.opacity = '1'; ring.style.opacity = '1';
                document.removeEventListener('mousemove', show);
            });

            // Lerp loop
            function cursorLoop() {
                dx += (mx - dx) * lerpDot; dy += (my - dy) * lerpDot;
                rx += (mx - rx) * lerpRing; ry += (my - ry) * lerpRing;
                dot.style.transform = `translate(${dx - 4}px, ${dy - 4}px)`;
                ring.style.transform = `translate(${rx - 20}px, ${ry - 20}px)`;
                requestAnimationFrame(cursorLoop);
            }
            requestAnimationFrame(cursorLoop);

            // Cursor state changes
            const hoverTargets = {
                'a, .btn-interactive': 'cursor-link',
                'button': 'cursor-link',
                '.card-interactive': 'cursor-card',
            };

            Object.entries(hoverTargets).forEach(([sel, cls]) => {
                document.querySelectorAll(sel).forEach(el => {
                    el.addEventListener('mouseenter', () => ring.classList.add(cls));
                    el.addEventListener('mouseleave', () => ring.classList.remove(cls));
                });
            });
        }
    }

    /* ═══════════════════════════════════════════════════════════
       4. NAVBAR — Entrance + Shrink + Mobile Menu
    ═══════════════════════════════════════════════════════════ */
    const navbar = document.getElementById('navbar');
    const navLogo = navbar ? navbar.querySelector('.nav-logo') : null;
    const desktopNavLinks = document.querySelectorAll('nav .nav-link');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileLinks = document.querySelectorAll('#mobile-menu .mobile-link');
    let menuOpen = false;

    // 4a. Navbar entrance animation — logo + links slide in
    if (navbar) {
        const navEntrance = gsap.timeline({ defaults: { ease: M.ease.smooth }, delay: 0.2 });

        if (navLogo) {
            navEntrance.fromTo(navLogo,
                { opacity: 0, x: -20 },
                { opacity: 1, x: 0, duration: M.dur.norm },
                0
            );
        }

        if (desktopNavLinks.length) {
            navEntrance.fromTo(desktopNavLinks,
                { opacity: 0, y: -12 },
                { opacity: 1, y: 0, duration: M.dur.norm, stagger: 0.08 },
                0.15
            );
        }

        if (mobileMenuBtn) {
            navEntrance.fromTo(mobileMenuBtn,
                { opacity: 0, x: 20 },
                { opacity: 1, x: 0, duration: M.dur.norm },
                0.1
            );
        }
    }

    // 4b. Navbar shrink on scroll
    if (navbar) {
        ScrollTrigger.create({
            start: 'top -80',
            onUpdate: () => {
                if (window.scrollY > 80) {
                    navbar.classList.add('navbar-scrolled');
                } else {
                    navbar.classList.remove('navbar-scrolled');
                }
            },
        });
    }

    // 4c. Mobile menu toggle
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            menuOpen = !menuOpen;

            if (menuOpen) {
                // Open menu
                mobileMenu.classList.add('menu-open');

                // Stagger-animate links
                gsap.fromTo(mobileLinks,
                    { opacity: 0, y: 30, scale: 0.95 },
                    {
                        opacity: 1, y: 0, scale: 1,
                        duration: 0.5,
                        ease: M.ease.smooth,
                        stagger: 0.08,
                        delay: 0.1,
                    }
                );

                // Swap icon to X
                const icon = mobileMenuBtn.querySelector('[data-lucide]');
                if (icon) {
                    icon.setAttribute('data-lucide', 'x');
                    if (window.lucide) lucide.createIcons();
                }
            } else {
                // Close menu
                gsap.to(mobileLinks, {
                    opacity: 0, y: -20,
                    duration: 0.25,
                    stagger: 0.04,
                    ease: M.ease.elegant,
                    onComplete: () => mobileMenu.classList.remove('menu-open'),
                });

                // Swap icon back to menu
                const icon = mobileMenuBtn.querySelector('[data-lucide]');
                if (icon) {
                    icon.setAttribute('data-lucide', 'menu');
                    if (window.lucide) lucide.createIcons();
                }
            }
        });

        // Close mobile menu when a link is clicked
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (menuOpen) {
                    menuOpen = false;
                    gsap.to(mobileLinks, {
                        opacity: 0, y: -20,
                        duration: 0.25, stagger: 0.04, ease: M.ease.elegant,
                        onComplete: () => mobileMenu.classList.remove('menu-open'),
                    });
                    const icon = mobileMenuBtn.querySelector('[data-lucide]');
                    if (icon) {
                        icon.setAttribute('data-lucide', 'menu');
                        if (window.lucide) lucide.createIcons();
                    }
                }
            });
        });
    }

    /* ═══════════════════════════════════════════════════════════
       5. ACTIVE NAV LINK HIGHLIGHT on Scroll
    ═══════════════════════════════════════════════════════════ */
    const navLinks = document.querySelectorAll('nav a[href^="#"]');
    const sections = ['desserts', 'story', 'experience', 'contact'];

    sections.forEach(sectionId => {
        const section = document.getElementById(sectionId);
        if (!section) return;

        ScrollTrigger.create({
            trigger: section,
            start: 'top 40%',
            end: 'bottom 40%',
            onEnter: () => highlightNav(sectionId),
            onEnterBack: () => highlightNav(sectionId),
        });
    });

    function highlightNav(activeId) {
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === '#' + activeId) {
                link.classList.add('nav-active');
            } else {
                link.classList.remove('nav-active');
            }
        });
    }

    /* ═══════════════════════════════════════════════════════════
       6. CINEMATIC HERO SEQUENCE
    ═══════════════════════════════════════════════════════════ */
    // 6a. Character split for hero heading
    const heroHeading = document.getElementById('hero-heading');
    if (heroHeading) {
        const originalHTML = heroHeading.innerHTML;
        // Split text nodes into characters, preserve HTML tags
        const parts = originalHTML.split(/(<[^>]+>)/g);
        let result = '';
        parts.forEach(part => {
            if (part.startsWith('<')) {
                result += part; // keep tags as-is
            } else {
                // Split text into characters
                result += part.split('').map(char => {
                    if (char === ' ') return ' ';
                    return `<span class="hero-char" style="display:inline-block;opacity:0">${char}</span>`;
                }).join('');
            }
        });
        heroHeading.innerHTML = result;
        heroHeading.style.opacity = '1'; // container visible, chars hidden
    }

    // 6b. Page-load entrance timeline
    const heroTL = gsap.timeline({ defaults: { ease: M.ease.smooth }, delay: 0.45 });
    heroTL
        .fromTo('#hero-badge', { opacity: 0, y: M.dist.sm, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: M.dur.norm }, 0)
        .fromTo('.hero-char',
            { opacity: 0, y: M.dist.md, rotateX: -40 },
            { opacity: 1, y: 0, rotateX: 0, duration: M.dur.norm, ease: M.ease.smooth, stagger: 0.025 },
            0.2)
        .fromTo('#hero-sub', { opacity: 0, y: M.dist.md, filter: 'blur(4px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: M.dur.slow }, 0.6)
        .fromTo('#hero-cta', { opacity: 0, y: M.dist.sm, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: M.dur.norm, ease: M.ease.bounce }, 0.85)
        .fromTo('#hero-arrow', { opacity: 0 }, { opacity: 1, duration: M.dur.slow }, 1.1);

    // Gentle float
    gsap.to('#hero-arrow', { y: 7, duration: 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 2.2 });

    // 6c. Scroll-driven cinematic exit (hero fades + parallax on scroll)
    const heroContent = document.querySelector('#hero .relative.z-10');
    const heroImg = document.querySelector('#hero img');

    if (heroContent) {
        gsap.to(heroContent, {
            opacity: 0, y: -40, scale: 0.97, filter: 'blur(3px)', ease: M.ease.linear,
            scrollTrigger: { trigger: '#hero', start: 'top top', end: '60% top', scrub: 1.2 },
        });
    }
    if (heroImg && !mobile()) {
        gsap.to(heroImg, {
            y: 80, scale: 1.06, ease: M.ease.linear,
            scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1.5 },
        });
    }

    /* ═══════════════════════════════════════════════════════════
       7. SECTION REVEALS — Scroll Storytelling
          Each section animates independently, never simultaneously
    ═══════════════════════════════════════════════════════════ */
    document.querySelectorAll('.reveal-on-scroll').forEach(el => {
        // Skip dessert cards — those use sequential reveal below
        if (el.classList.contains('card-interactive')) return;

        const children = el.querySelectorAll(':scope > *, h2, h3, h4, p, blockquote, a');

        gsap.fromTo(el,
            { opacity: 0, y: M.dist.md },
            {
                opacity: 1, y: 0, duration: M.dur.slow, ease: M.ease.smooth,
                scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            }
        );

        if (children.length > 1) {
            gsap.fromTo(children,
                { opacity: 0, y: M.dist.xs },
                {
                    opacity: 1, y: 0, duration: M.dur.norm, ease: M.ease.elegant,
                    stagger: M.stagger.norm,
                    scrollTrigger: { trigger: el, start: 'top 85%', once: true },
                }
            );
        }
    });

    /* ═══════════════════════════════════════════════════════════
       8. SVG DIVIDER — Draw-On Animation
    ═══════════════════════════════════════════════════════════ */
    document.querySelectorAll('.svg-draw').forEach(svg => {
        ScrollTrigger.create({
            trigger: svg,
            start: 'top 85%',
            once: true,
            onEnter: () => svg.classList.add('is-drawn'),
        });
    });

    /* ═══════════════════════════════════════════════════════════
       9. DESSERT TEXTURE REVEALS — Sequential, one-at-a-time
          Clip-path + opacity + gentle scale (max 1.03)
    ═══════════════════════════════════════════════════════════ */
    const dessertCards = document.querySelectorAll('.card-interactive');

    dessertCards.forEach((card, i) => {
        const img = card.querySelector('img');
        const textBlock = card.querySelector('.text-center');

        // Card container slide in with stagger
        gsap.fromTo(card,
            { opacity: 0, y: M.dist.md, rotateY: i % 2 === 0 ? -3 : 3 },
            {
                opacity: 1, y: 0, rotateY: 0, duration: M.dur.slow, ease: M.ease.smooth,
                scrollTrigger: { trigger: card, start: 'top 88%', once: true },
            }
        );

        // Image: creamy clip-path reveal from center + slow scale
        if (img) {
            gsap.fromTo(img,
                { clipPath: 'inset(50% 0% 50% 0%)', opacity: 0.3, scale: 1.05 },
                {
                    clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, scale: 1,
                    duration: M.dur.reveal, ease: M.ease.gentle,
                    scrollTrigger: { trigger: card, start: 'top 85%', once: true },
                }
            );
        }

        // Text staggers after image
        if (textBlock) {
            const textEls = textBlock.querySelectorAll('h3, p');
            gsap.fromTo(textEls,
                { opacity: 0, y: M.dist.xs },
                {
                    opacity: 1, y: 0, duration: M.dur.norm, ease: M.ease.elegant,
                    stagger: M.stagger.tight, delay: 0.3,
                    scrollTrigger: { trigger: card, start: 'top 82%', once: true },
                }
            );
        }
    });

    /* ═══════════════════════════════════════════════════════════
       10. IMAGE CLIP-PATH REVEALS (non-dessert images)
    ═══════════════════════════════════════════════════════════ */
    document.querySelectorAll('.img-reveal-wrap').forEach(wrap => {
        // Skip if inside a dessert card (already handled above)
        if (wrap.closest('.card-interactive')) return;
        const img = wrap.querySelector('img');
        if (!img) return;

        gsap.fromTo(img,
            { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.4 },
            {
                clipPath: 'inset(0% 0% 0% 0%)', opacity: 1,
                duration: M.dur.reveal, ease: M.ease.gentle,
                scrollTrigger: { trigger: wrap, start: 'top 85%', once: true },
            }
        );
    });

    /* ═══════════════════════════════════════════════════════════
       11. IMAGE PARALLAX (desktop only)
    ═══════════════════════════════════════════════════════════ */
    if (!mobile()) {
        document.querySelectorAll('.parallax-img').forEach(img => {
            gsap.fromTo(img, { y: -18 }, {
                y: 18, ease: M.ease.linear,
                scrollTrigger: {
                    trigger: img.closest('.img-reveal-wrap') || img.parentElement,
                    start: 'top bottom', end: 'bottom top', scrub: 1.8,
                },
            });
        });
    }

    /* ═══════════════════════════════════════════════════════════
       12. IMAGE HOVER DEPTH EFFECT (desktop only)
           Mouse position drives subtle 3D shift on images
    ═══════════════════════════════════════════════════════════ */
    if (!touch && !mobile()) {
        document.querySelectorAll('.img-reveal-wrap').forEach(wrap => {
            if (wrap.closest('.card-interactive')) return; // cards have their own tilt
            const img = wrap.querySelector('img');
            if (!img) return;

            wrap.style.perspective = '800px';

            wrap.addEventListener('mousemove', (e) => {
                const rect = wrap.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;

                gsap.to(img, {
                    rotateY: x * 6,
                    rotateX: -y * 6,
                    scale: 1.03,
                    duration: 0.4,
                    ease: M.ease.elegant,
                });
            });

            wrap.addEventListener('mouseleave', () => {
                gsap.to(img, {
                    rotateY: 0, rotateX: 0, scale: 1,
                    duration: 0.6, ease: M.ease.smooth,
                });
            });
        });
    }

    /* ═══════════════════════════════════════════════════════════
       13. TYPOGRAPHY — Headline word-group reveal
    ═══════════════════════════════════════════════════════════ */
    document.querySelectorAll('.section-headline').forEach(hl => {
        const html = hl.innerHTML;
        const words = html.split(/\s+/).filter(Boolean);
        const groupSize = 4;
        const groups = [];
        for (let i = 0; i < words.length; i += groupSize)
            groups.push(words.slice(i, i + groupSize).join(' '));

        hl.innerHTML = groups.map(g =>
            `<span style="display:inline-block;overflow:hidden"><span class="hl-word" style="display:inline-block">${g} </span></span>`
        ).join('');

        gsap.fromTo(hl.querySelectorAll('.hl-word'),
            { opacity: 0, y: M.dist.sm },
            {
                opacity: 1, y: 0, duration: M.dur.norm, ease: M.ease.elegant,
                stagger: M.stagger.tight,
                scrollTrigger: { trigger: hl, start: 'top 85%', once: true },
            }
        );
    });

    /* ═══════════════════════════════════════════════════════════
       14. STORY SECTION — Corner accents
    ═══════════════════════════════════════════════════════════ */
    document.querySelectorAll('.story-corner').forEach(c => {
        gsap.fromTo(c, { opacity: 0, scale: 0.5 }, {
            opacity: 1, scale: 1, duration: M.dur.slow, ease: M.ease.smooth,
            scrollTrigger: { trigger: c.parentElement, start: 'top 75%', once: true },
        });
    });

    /* ═══════════════════════════════════════════════════════════
       15. TESTIMONIAL — Sequenced entrance
    ═══════════════════════════════════════════════════════════ */
    const tSec = document.querySelector('#testimonial');
    if (tSec) {
        const icon = tSec.querySelector('.text-gold-500');
        const quote = tSec.querySelector('p');
        const author = tSec.querySelector('.flex.flex-col');
        const tl = gsap.timeline({ scrollTrigger: { trigger: tSec, start: 'top 75%', once: true } });
        if (icon) tl.fromTo(icon, { opacity: 0, scale: 0.6, rotate: -15 }, { opacity: 1, scale: 1, rotate: 0, duration: M.dur.norm, ease: M.ease.bounce }, 0);
        if (quote) tl.fromTo(quote, { opacity: 0, y: M.dist.md, filter: 'blur(3px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: M.dur.slow, ease: M.ease.smooth }, 0.15);
        if (author) tl.fromTo(author, { opacity: 0, y: M.dist.xs }, { opacity: 1, y: 0, duration: M.dur.norm, ease: M.ease.elegant }, 0.5);
    }

    /* ═══════════════════════════════════════════════════════════
       16. FOOTER — Staggered column reveal
    ═══════════════════════════════════════════════════════════ */
    const fGrid = document.querySelector('#contact .grid');
    if (fGrid) {
        gsap.fromTo(fGrid.children,
            { opacity: 0, y: M.dist.sm },
            {
                opacity: 1, y: 0, duration: M.dur.norm, ease: M.ease.elegant,
                stagger: M.stagger.norm,
                scrollTrigger: { trigger: fGrid, start: 'top 88%', once: true },
            }
        );
    }

    /* ═══════════════════════════════════════════════════════════
       17. MAGNETIC CTA BUTTON (desktop only)
           Button subtly follows mouse when hovering directly over it
    ═══════════════════════════════════════════════════════════ */
    if (!touch && !mobile()) {
        const cta = document.getElementById('hero-cta');
        if (cta) {
            cta.addEventListener('mousemove', (e) => {
                const rect = cta.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                const dx = (e.clientX - centerX) * 0.3;
                const dy = (e.clientY - centerY) * 0.3;

                gsap.to(cta, {
                    x: dx, y: dy,
                    duration: 0.3,
                    ease: M.ease.elegant,
                });
            });

            cta.addEventListener('mouseleave', () => {
                gsap.to(cta, {
                    x: 0, y: 0,
                    duration: 0.5,
                    ease: M.ease.smooth,
                });
            });
        }
    }

    /* ═══════════════════════════════════════════════════════════
       18. CARD HOVER — Premium Desktop Experience
    ═══════════════════════════════════════════════════════════ */
    if (!touch) {
        dessertCards.forEach(card => {
            const img = card.querySelector('img');
            const imgWrap = card.querySelector('.img-reveal-wrap');
            const title = card.querySelector('h3');

            // 3D tilt tracking on mousemove
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const tiltX = ((y - centerY) / centerY) * -4;  // max ±4deg
                const tiltY = ((x - centerX) / centerX) * 4;   // max ±4deg

                gsap.to(card, {
                    rotateX: tiltX,
                    rotateY: tiltY,
                    duration: 0.4,
                    ease: M.ease.elegant,
                    transformPerspective: 800,
                    transformOrigin: 'center center',
                });
            });

            card.addEventListener('mouseenter', () => {
                gsap.to(card, { y: -14, duration: 0.5, ease: 'power3.out' });
                if (img) gsap.to(img, { scale: 1.08, duration: 0.7, ease: M.ease.gentle });
                if (title) gsap.to(title, { color: '#C9A86A', duration: 0.35, ease: M.ease.elegant });
            });

            card.addEventListener('mouseleave', () => {
                gsap.to(card, {
                    y: 0, rotateX: 0, rotateY: 0,
                    duration: 0.6, ease: 'power3.out',
                });
                if (img) gsap.to(img, { scale: 1, duration: 0.6, ease: M.ease.gentle });
                if (title) gsap.to(title, { color: '', duration: 0.4, ease: M.ease.elegant });
            });
        });

        // Button micro-scale
        document.querySelectorAll('.btn-interactive').forEach(btn => {
            btn.addEventListener('mouseenter', () => gsap.to(btn, { scale: 1.05, duration: M.dur.fast, ease: M.ease.elegant }));
            btn.addEventListener('mouseleave', () => gsap.to(btn, { scale: 1, duration: M.dur.fast, ease: M.ease.elegant }));
        });
    }

    /* ═══════════════════════════════════════════════════════════
       19. TOUCH TAP FEEDBACK (no elastic/bounce)
    ═══════════════════════════════════════════════════════════ */
    if (touch) {
        document.querySelectorAll('.card-interactive, .btn-interactive').forEach(el => {
            el.addEventListener('touchstart', () => {
                gsap.to(el, { scale: 0.97, duration: 0.12, ease: M.ease.elegant });
            }, { passive: true });
            el.addEventListener('touchend', () => {
                gsap.to(el, { scale: 1, duration: 0.25, ease: M.ease.smooth });
            }, { passive: true });
        });
    }

    /* ═══════════════════════════════════════════════════════════
       20. SECTION SPACING PARALLAX (desktop)
           Subtle section-level parallax for depth layering
    ═══════════════════════════════════════════════════════════ */
    if (!mobile()) {
        document.querySelectorAll('section').forEach(section => {
            if (section.id === 'hero') return; // hero has its own parallax

            const bg = section.querySelector('.absolute');
            if (bg) {
                gsap.to(bg, {
                    y: 30, ease: M.ease.linear,
                    scrollTrigger: {
                        trigger: section,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: 2,
                    },
                });
            }
        });
    }

    /* ═══════════════════════════════════════════════════════════
       21. SMOOTH SCROLL BEHAVIOR (Anchor Links)
    ═══════════════════════════════════════════════════════════ */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (!target) return;
            e.preventDefault();

            gsap.to(window, {
                scrollTo: { y: target, offsetY: 80 },
                duration: 1.2,
                ease: M.ease.gentle,
            });
        });
    });

})();
