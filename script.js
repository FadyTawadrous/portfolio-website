/**
 * Fady Tawadrous Ayoub — Portfolio
 * Theme toggle, header state + scroll spy, mobile menu, video modal,
 * copy-to-clipboard, mailto / Gmail contact form, reveal on scroll.
 */

document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;
    const EMAIL = 'fadytawadrous3@gmail.com';

    /* ---------- 1. Theme (zero-lag GPU transition) ---------- */
    const toggles = document.querySelectorAll('.theme-toggle');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const THEME_COLORS = { dark: '#0c0d10', light: '#fafafa' };

    const getStored = () => {
        try { return localStorage.getItem('portfolio-theme'); } catch (e) { return null; }
    };

    const syncThemeDom = (theme, persist) => {
        root.setAttribute('data-theme', theme);
        root.setAttribute('data-bs-theme', theme);
        if (persist) {
            try { localStorage.setItem('portfolio-theme', theme); } catch (e) { /* storage blocked */ }
        }
        if (metaTheme) metaTheme.setAttribute('content', THEME_COLORS[theme] || THEME_COLORS.light);

        const isDark = theme === 'dark';
        toggles.forEach((btn) => {
            const icon = btn.querySelector('i');
            if (icon) icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
            const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
            btn.setAttribute('aria-label', label);
            btn.setAttribute('title', label);
        });
    };

    let themeTxId = 0;

    const applyTheme = (theme, persist, triggerEl) => {
        const txId = ++themeTxId;

        const updateNow = () => {
            root.classList.add('theme-switching');
            syncThemeDom(theme, persist);
            // Force one synchronous style flush so all elements swap together in a single frame
            void root.offsetHeight;
            requestAnimationFrame(() => {
                if (txId === themeTxId) root.classList.remove('theme-switching');
            });
        };

        if (!triggerEl || motionQuery.matches || typeof document.startViewTransition !== 'function') {
            updateNow();
            return;
        }

        const rect = triggerEl.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const maxRadius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
        );

        const transition = document.startViewTransition(() => {
            root.classList.add('theme-switching');
            syncThemeDom(theme, persist);
        });

        transition.ready.then(() => {
            root.animate(
                {
                    clipPath: [
                        `circle(0px at ${x}px ${y}px)`,
                        `circle(${maxRadius}px at ${x}px ${y}px)`
                    ]
                },
                {
                    duration: 360,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    pseudoElement: '::view-transition-new(root)'
                }
            );
        }).catch(() => { /* fallback handled silently */ });

        transition.finished.finally(() => {
            if (txId === themeTxId) root.classList.remove('theme-switching');
        });
    };

    syncThemeDom(getStored() || (darkQuery.matches ? 'dark' : 'light'), false);

    toggles.forEach((btn) => btn.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next, true, btn);
    }));

    darkQuery.addEventListener('change', (e) => {
        if (!getStored()) applyTheme(e.matches ? 'dark' : 'light', false);
    });

    /* ---------- 2. Header state + scroll spy ---------- */
    const header = document.getElementById('site-header');
    const navLinks = Array.from(document.querySelectorAll('.site-header .nav-link'));
    const sections = Array.from(document.querySelectorAll('main section[id]')).filter((s) => s.id !== 'top');
    let ticking = false;

    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;

        if (header) header.classList.toggle('scrolled', y > 16);

        let activeId = '';
        if (max > 0 && y >= max - 24 && sections.length) {
            activeId = sections[sections.length - 1].id;
        } else {
            const line = y + 160;
            sections.forEach((s) => { if (line >= s.offsetTop) activeId = s.id; });
        }

        navLinks.forEach((link) => {
            const active = activeId !== '' && link.getAttribute('href') === `#${activeId}`;
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });

        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });
    onScroll();

    /* ---------- 3. Close the mobile menu after choosing a link or clicking outside ---------- */
    const menu = document.getElementById('navMenu');
    const closeMenu = () => {
        if (menu && menu.classList.contains('show') && window.bootstrap) {
            bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
        }
    };
    navLinks.forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
    document.addEventListener('click', (e) => {
        if (menu && menu.classList.contains('show') && header && !header.contains(e.target)) {
            closeMenu();
        }
    });

    /* ---------- 4. YouTube demo modal + HD thumbnail fallback ---------- */
    document.querySelectorAll('.project-shot img[data-fallback]').forEach((img) => {
        const useFallback = () => {
            const fallback = img.getAttribute('data-fallback');
            if (!fallback || img.dataset.fallbackApplied) return;
            img.dataset.fallbackApplied = 'true';
            img.src = fallback;
        };
        img.addEventListener('error', useFallback);
        img.addEventListener('load', () => {
            // YouTube returns a 120x90 grey placeholder when maxresdefault.jpg is unavailable
            if (img.naturalWidth > 0 && img.naturalWidth <= 120) useFallback();
        });
        if (img.complete && img.naturalWidth > 0 && img.naturalWidth <= 120) useFallback();
    });

    const modal = document.getElementById('videoModal');
    const frame = document.getElementById('videoModalFrame');
    const title = document.getElementById('videoModalTitle');
    const ytLink = document.getElementById('videoModalLink');

    if (modal) {
        modal.addEventListener('show.bs.modal', (event) => {
            const trigger = event.relatedTarget;
            if (!trigger) return;
            const id = encodeURIComponent(trigger.getAttribute('data-video-id') || '');
            if (title) title.textContent = trigger.getAttribute('data-video-title') || 'Project demo';
            if (ytLink) ytLink.href = `https://www.youtube.com/watch?v=${id}`;
            if (frame) frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
        });
        modal.addEventListener('hidden.bs.modal', () => {
            if (frame) frame.removeAttribute('src');
        });
    }

    /* ---------- 5. Toast + copy to clipboard ---------- */
    const toast = document.getElementById('toast');
    let toastTimer;
    const showToast = (msg) => {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
    };

    const copyText = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            ta.remove();
            return ok;
        }
    };

    document.querySelectorAll('.copy-btn').forEach((btn) => {
        const original = btn.innerHTML;
        let resetTimer;
        btn.addEventListener('click', async () => {
            const text = btn.getAttribute('data-copy');
            if (!text) return;
            const ok = await copyText(text);
            showToast(ok ? 'Email address copied' : 'Could not copy, please select it manually');
            if (!ok) return;
            btn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> <span>Copied</span>';
            clearTimeout(resetTimer);
            resetTimer = setTimeout(() => { btn.innerHTML = original; }, 1800);
        });
    });

    /* ---------- 6. Contact form: compose in the visitor's own email client ---------- */
    const form = document.getElementById('contact-form');
    const gmailBtn = document.getElementById('gmail-btn');

    const readForm = () => {
        const fields = ['contact-name', 'contact-email', 'contact-message'].map((id) => document.getElementById(id));
        let firstInvalid = null;
        let hasEmpty = false;
        let hasBadEmail = false;

        fields.forEach((f) => {
            const empty = f.value.trim() === '';
            const valid = !empty && f.checkValidity();
            f.classList.toggle('is-invalid', !valid);
            f.setAttribute('aria-invalid', String(!valid));
            if (!valid) {
                if (empty) hasEmpty = true;
                else if (f.type === 'email') hasBadEmail = true;
                if (!firstInvalid) firstInvalid = f;
            }
        });
        if (firstInvalid) {
            firstInvalid.focus();
            showToast(hasBadEmail && !hasEmpty ? 'Please enter a valid email address' : 'Please fill in every field');
            return null;
        }
        const [name, email, message] = fields.map((f) => f.value.trim());
        return {
            subject: `Portfolio enquiry from ${name}`,
            body: `${message}\n\n${name}\n${email}`
        };
    };

    if (form) {
        form.querySelectorAll('input, textarea').forEach((el) => {
            el.addEventListener('input', () => {
                el.classList.remove('is-invalid');
                el.removeAttribute('aria-invalid');
            });
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = readForm();
            if (!data) return;
            window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(data.body)}`;
            showToast('Opening your email app…');
        });
    }

    if (gmailBtn) {
        gmailBtn.addEventListener('click', () => {
            const data = readForm();
            if (!data) return;
            const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(data.body)}`;
            window.open(url, '_blank', 'noopener,noreferrer');
        });
    }

    /* ---------- 7. Reveal on scroll ---------- */
    const reveals = document.querySelectorAll('.reveal');

    if (motionQuery.matches || !('IntersectionObserver' in window)) {
        reveals.forEach((el) => el.classList.add('in'));
    } else {
        const io = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    obs.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

        reveals.forEach((el) => io.observe(el));

        // Jumping via an anchor shows that section's content straight away
        document.querySelectorAll('a[href^="#"]').forEach((a) => {
            a.addEventListener('click', () => {
                const target = document.getElementById(a.getAttribute('href').slice(1));
                if (!target) return;
                target.querySelectorAll('.reveal').forEach((el) => {
                    el.classList.add('in');
                    io.unobserve(el);
                });
            });
        });
    }

    /* ---------- 8. Footer year ---------- */
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
});
