/**
 * Fady Tawadrous Ayoub — Portfolio Interactive Engine
 * Handles theme switching (with live OS sync), scroll spy, project filtering,
 * lazy YouTube demo modal, clipboard copy, and direct email/Gmail composition.
 */

document.addEventListener('DOMContentLoaded', () => {
    const htmlEl = document.documentElement;

    /* ======================================================================
       1. Theme Engine (Preserves OS Auto-Sync Until User Explicitly Toggles)
       ====================================================================== */
    const themeToggleBtns = document.querySelectorAll('.btn-theme-toggle');
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = (theme, persist = false) => {
        htmlEl.setAttribute('data-theme', theme);
        htmlEl.setAttribute('data-bs-theme', theme);

        if (persist) {
            try {
                localStorage.setItem('portfolio-theme', theme);
            } catch (e) {
                // Ignore storage restrictions
            }
        }

        if (metaThemeColor) {
            metaThemeColor.setAttribute('content', theme === 'dark' ? '#0a0d12' : '#fafbfc');
        }

        themeToggleBtns.forEach((btn) => {
            const icon = btn.querySelector('i');
            const isDark = theme === 'dark';
            if (icon) {
                icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
            }
            btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
            btn.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
        });
    };

    const getStoredTheme = () => {
        try {
            return localStorage.getItem('portfolio-theme');
        } catch (e) {
            return null;
        }
    };

    const initialTheme = getStoredTheme() || (colorSchemeQuery.matches ? 'dark' : 'light');
    applyTheme(initialTheme, false);

    themeToggleBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const nextTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(nextTheme, true);
        });
    });

    colorSchemeQuery.addEventListener('change', (e) => {
        if (!getStoredTheme()) {
            applyTheme(e.matches ? 'dark' : 'light', false);
        }
    });

    /* ======================================================================
       2. Unified Scroll Handler (Progress Bar, Navbar, Back-to-Top, Scroll Spy)
       ====================================================================== */
    const progressBar = document.getElementById('scroll-progress');
    const navbar = document.getElementById('navbar');
    const backToTopBtn = document.getElementById('back-to-top');
    const navLinks = Array.from(document.querySelectorAll('.site-nav .nav-link'));
    const trackedSections = Array.from(document.querySelectorAll('main section[id]')).filter(
        (sec) => sec.id !== 'home'
    );

    let scrollTicking = false;

    const updateOnScroll = () => {
        const scrollY = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0;

        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }

        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 24);
        }

        if (backToTopBtn) {
            backToTopBtn.classList.toggle('visible', scrollY > 420);
        }

        // Scroll spy: select the last section whose top has passed the trigger line,
        // or the final section when scrolled to the bottom of the page.
        let activeId = '';
        const atBottom = maxScroll > 0 && scrollY >= maxScroll - 32;

        if (atBottom && trackedSections.length > 0) {
            activeId = trackedSections[trackedSections.length - 1].id;
        } else {
            const triggerLine = scrollY + 140;
            for (const section of trackedSections) {
                if (triggerLine >= section.offsetTop) {
                    activeId = section.id;
                }
            }
        }

        navLinks.forEach((link) => {
            const isActive = activeId !== '' && link.getAttribute('href') === `#${activeId}`;
            link.classList.toggle('active', isActive);
            if (isActive) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        });

        scrollTicking = false;
    };

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(updateOnScroll);
            scrollTicking = true;
        }
    }, { passive: true });

    updateOnScroll();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Close mobile menu on link click or Escape key
    const navbarCollapse = document.getElementById('navbarNav');
    const closeMobileNav = () => {
        if (navbarCollapse && navbarCollapse.classList.contains('show') && window.bootstrap) {
            const instance = bootstrap.Collapse.getInstance(navbarCollapse) || new bootstrap.Collapse(navbarCollapse, { toggle: false });
            instance.hide();
        }
    };

    navLinks.forEach((link) => link.addEventListener('click', closeMobileNav));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeMobileNav();
        }
    });

    /* ======================================================================
       3. Project Filtering (Instant Reflow, Zero Layout-Snap Race Conditions)
       ====================================================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('#projects-grid .project-card');

    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const filter = button.getAttribute('data-filter');

            filterButtons.forEach((btn) => {
                const isSelected = btn === button;
                btn.classList.toggle('active', isSelected);
                btn.setAttribute('aria-pressed', String(isSelected));
            });

            projectCards.forEach((card) => {
                const categories = (card.getAttribute('data-category') || '').split(/\s+/);
                const matches = filter === 'all' || categories.includes(filter);

                card.classList.add('active');
                card.classList.toggle('is-hidden', !matches);
            });
        });
    });

    /* ======================================================================
       4. On-Demand YouTube Video Modal
       ====================================================================== */
    const videoModalEl = document.getElementById('videoModal');
    const videoFrame = document.getElementById('videoModalFrame');
    const videoTitleText = document.getElementById('videoModalTitleText');
    const videoYoutubeLink = document.getElementById('videoModalYoutubeLink');

    if (videoModalEl) {
        videoModalEl.addEventListener('show.bs.modal', (event) => {
            const trigger = event.relatedTarget;
            if (!trigger) return;

            const videoId = trigger.getAttribute('data-video-id');
            const videoTitle = trigger.getAttribute('data-video-title') || 'Project Demo';

            if (videoTitleText) {
                videoTitleText.textContent = videoTitle;
            }
            if (videoYoutubeLink && videoId) {
                videoYoutubeLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
            }
            if (videoFrame && videoId) {
                videoFrame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
            }
        });

        videoModalEl.addEventListener('hidden.bs.modal', () => {
            if (videoFrame) {
                videoFrame.src = '';
            }
        });
    }

    /* ======================================================================
       5. Toast Notification & Clipboard Copy
       ====================================================================== */
    const toast = document.getElementById('toast-notification');
    const toastMessage = document.getElementById('toast-message');
    let toastTimer;

    const showToast = (message) => {
        if (!toast) return;
        if (toastMessage) toastMessage.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2800);
    };

    const copyText = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            const input = document.createElement('textarea');
            input.value = text;
            input.setAttribute('readonly', '');
            input.style.position = 'fixed';
            input.style.opacity = '0';
            document.body.appendChild(input);
            input.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(input);
            return ok;
        }
    };

    document.querySelectorAll('.copy-btn').forEach((btn) => {
        const originalHtml = btn.innerHTML;
        let resetTimer;

        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            const text = btn.getAttribute('data-copy');
            const label = btn.getAttribute('data-label') || 'Copied to clipboard!';
            if (!text) return;

            await copyText(text);
            showToast(label);

            btn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> <span>Copied</span>';
            clearTimeout(resetTimer);
            resetTimer = setTimeout(() => {
                btn.innerHTML = originalHtml;
            }, 1800);
        });
    });

    /* ======================================================================
       6. Contact Form (Email App + Gmail Web Fallback, Preserves Input)
       ====================================================================== */
    const contactForm = document.getElementById('contact-form');
    const gmailBtn = document.getElementById('gmail-compose-btn');
    const recipientEmail = 'fadytawadrous3@gmail.com';

    const validateAndReadForm = () => {
        if (!contactForm) return null;
        const fields = [
            document.getElementById('contact-name'),
            document.getElementById('contact-email'),
            document.getElementById('contact-subject'),
            document.getElementById('contact-message')
        ];

        let firstInvalid = null;
        fields.forEach((field) => {
            if (!field) return;
            const valid = field.checkValidity() && field.value.trim().length > 0;
            field.classList.toggle('is-invalid', !valid);
            if (!valid && !firstInvalid) firstInvalid = field;
        });

        if (firstInvalid) {
            firstInvalid.focus();
            showToast('Please fill in all required fields.');
            return null;
        }

        const name = fields[0].value.trim();
        const email = fields[1].value.trim();
        const subject = fields[2].value.trim();
        const message = fields[3].value.trim();

        return {
            subject: `${subject} — from ${name}`,
            body: `From: ${name} (${email})\n\n${message}`
        };
    };

    if (contactForm) {
        contactForm.querySelectorAll('.field-input').forEach((input) => {
            input.addEventListener('input', () => input.classList.remove('is-invalid'));
        });

        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = validateAndReadForm();
            if (!data) return;

            const mailtoUrl = `mailto:${recipientEmail}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(data.body)}`;
            window.location.href = mailtoUrl;
            showToast('Opening your default email app...');
        });
    }

    if (gmailBtn) {
        gmailBtn.addEventListener('click', () => {
            const data = validateAndReadForm();
            if (!data) return;

            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipientEmail)}&su=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(data.body)}`;
            window.open(gmailUrl, '_blank', 'noopener,noreferrer');
            showToast('Opening Gmail compose...');
        });
    }

    /* ======================================================================
       7. Scroll Reveal Animation (Fast Pre-Trigger + Instant Anchor Reveal)
       ====================================================================== */
    const revealEls = document.querySelectorAll('.reveal-up');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('active'));
    } else {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    obs.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.01,
            rootMargin: '0px 0px 80px 0px'
        });

        revealEls.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight + 60) {
                el.classList.add('active');
            } else {
                observer.observe(el);
            }
        });

        // Ensure clicking any in-page anchor reveals target section content immediately
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', () => {
                const targetId = anchor.getAttribute('href').slice(1);
                const target = targetId ? document.getElementById(targetId) : null;
                if (target) {
                    target.querySelectorAll('.reveal-up').forEach((el) => {
                        el.classList.add('active');
                        observer.unobserve(el);
                    });
                }
            });
        });
    }

    /* ======================================================================
       8. Dynamic Copyright Year
       ====================================================================== */
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});
