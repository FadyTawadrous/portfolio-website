/**
 * Fady Tawadrous Ayoub — Portfolio Interactive Engine
 * Theme switching, lazy video modals, project filters, copy-to-clipboard & scroll animations.
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. Theme Engine (Dark / Light Mode with Local Storage & System Fallback)
       ========================================================================== */
    const themeToggleBtns = document.querySelectorAll('.btn-theme-toggle');
    const htmlElement = document.documentElement;
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');

    const getPreferredTheme = () => {
        const storedTheme = localStorage.getItem('portfolio-theme');
        if (storedTheme) {
            return storedTheme;
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    };

    const setTheme = (theme) => {
        htmlElement.setAttribute('data-theme', theme);
        htmlElement.setAttribute('data-bs-theme', theme);
        localStorage.setItem('portfolio-theme', theme);

        if (metaThemeColor) {
            metaThemeColor.setAttribute('content', theme === 'dark' ? '#090d16' : '#f8fafc');
        }

        themeToggleBtns.forEach(btn => {
            const icon = btn.querySelector('i');
            if (theme === 'dark') {
                if (icon) icon.className = 'fas fa-sun';
                btn.setAttribute('aria-label', 'Switch to light mode');
            } else {
                if (icon) icon.className = 'fas fa-moon';
                btn.setAttribute('aria-label', 'Switch to dark mode');
            }
        });
    };

    // Initialize Theme
    const currentTheme = getPreferredTheme();
    setTheme(currentTheme);

    // Toggle on Click for all theme buttons
    themeToggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const activeTheme = htmlElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            setTheme(activeTheme);
        });
    });

    // React to system preference changes if user hasn't set explicit choice
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('portfolio-theme')) {
            setTheme(e.matches ? 'dark' : 'light');
        }
    });

    /* ==========================================================================
       2. Scroll Progress Bar & Navbar Sticking
       ========================================================================== */
    const progressBar = document.getElementById('scroll-progress');
    const navbar = document.getElementById('navbar');
    const backToTopBtn = document.getElementById('back-to-top');

    const handleScrollMetrics = () => {
        const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = height > 0 ? (winScroll / height) * 100 : 0;

        if (progressBar) {
            progressBar.style.width = scrolled + '%';
        }

        if (navbar) {
            if (winScroll > 30) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }

        if (backToTopBtn) {
            if (winScroll > 450) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        }
    };

    window.addEventListener('scroll', handleScrollMetrics, { passive: true });
    handleScrollMetrics();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ==========================================================================
       3. Smooth Scrolling for Navigation Links & Active State Spy
       ========================================================================== */
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    const sections = document.querySelectorAll('section[id]');

    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 200;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    }, { passive: true });

    // Close mobile nav offcanvas / collapse when clicking a link
    const navbarCollapse = document.getElementById('navbarNav');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                if (bsCollapse) {
                    bsCollapse.hide();
                }
            }
        });
    });

    /* ==========================================================================
       4. Projects Filter System (Race-Condition Safe & Accessible)
       ========================================================================== */
    const filterButtons = document.querySelectorAll('.btn-filter');
    const projectCards = document.querySelectorAll('.project-item-col');
    const filterTimeouts = new Map();

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            });
            button.classList.add('active');
            button.setAttribute('aria-pressed', 'true');

            const filterValue = button.getAttribute('data-filter');

            projectCards.forEach(card => {
                // Cancel any pending timeout for this card to prevent rapid-click race conditions
                if (filterTimeouts.has(card)) {
                    clearTimeout(filterTimeouts.get(card));
                    filterTimeouts.delete(card);
                }

                const categories = (card.getAttribute('data-category') || '').split(' ');
                const isMatch = filterValue === 'all' || categories.includes(filterValue);

                // Ensure inner reveal element is active so filtered cards never appear invisible
                const innerCard = card.querySelector('.reveal-fade-up');
                if (innerCard) {
                    innerCard.classList.add('active');
                }

                if (isMatch) {
                    card.style.display = 'block';
                    const t = setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0) scale(1)';
                        filterTimeouts.delete(card);
                    }, 30);
                    filterTimeouts.set(card, t);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(16px) scale(0.96)';
                    const t = setTimeout(() => {
                        card.style.display = 'none';
                        filterTimeouts.delete(card);
                    }, 260);
                    filterTimeouts.set(card, t);
                }
            });
        });
    });

    /* ==========================================================================
       5. High-Performance On-Demand Video Modal
       ========================================================================== */
    const videoModalElement = document.getElementById('videoModal');
    const videoFrame = document.getElementById('videoModalFrame');
    const videoModalTitleText = document.getElementById('videoModalTitleText');
    const videoModalYoutubeLink = document.getElementById('videoModalYoutubeLink');

    // Trigger video preview modals
    document.querySelectorAll('[data-bs-target="#videoModal"]').forEach(trigger => {
        trigger.addEventListener('click', () => {
            const videoId = trigger.getAttribute('data-video-id');
            const videoTitle = trigger.getAttribute('data-video-title');

            if (videoModalTitleText) {
                videoModalTitleText.textContent = videoTitle || 'Project Video Demo';
            }

            if (videoModalYoutubeLink && videoId) {
                videoModalYoutubeLink.href = `https://www.youtube.com/watch?v=${videoId}`;
            }

            if (videoFrame && videoId) {
                videoFrame.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
            }
        });
    });

    // Clear iframe on modal close to immediately halt audio/playback
    if (videoModalElement) {
        videoModalElement.addEventListener('hidden.bs.modal', () => {
            if (videoFrame) {
                videoFrame.src = '';
            }
        });
    }

    /* ==========================================================================
       6. One-Click Clipboard Copying & Toast + Button Feedback
       ========================================================================== */
    const toast = document.getElementById('toast-notification');
    const toastMessage = document.getElementById('toast-message');
    let toastTimeout;

    const showToast = (message) => {
        if (!toast) return;
        if (toastMessage) toastMessage.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3200);
    };

    document.querySelectorAll('.copy-btn').forEach(btn => {
        const originalHtml = btn.innerHTML;
        let btnTimeout;

        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            const textToCopy = btn.getAttribute('data-copy');
            const label = btn.getAttribute('data-label') || 'Copied to clipboard!';

            if (textToCopy) {
                try {
                    await navigator.clipboard.writeText(textToCopy);
                } catch (err) {
                    const tempInput = document.createElement('input');
                    tempInput.value = textToCopy;
                    document.body.appendChild(tempInput);
                    tempInput.select();
                    document.execCommand('copy');
                    document.body.removeChild(tempInput);
                }

                showToast(label);

                // Inline button visual state feedback
                btn.innerHTML = '<i class="fas fa-check text-success" aria-hidden="true"></i> <span class="text-success">Copied!</span>';
                clearTimeout(btnTimeout);
                btnTimeout = setTimeout(() => {
                    btn.innerHTML = originalHtml;
                }, 2000);
            }
        });
    });

    /* ==========================================================================
       7. Interactive Contact Form (Mailto Generator)
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contact-name')?.value || '';
            const email = document.getElementById('contact-email')?.value || '';
            const subject = document.getElementById('contact-subject')?.value || 'Portfolio Inquiry';
            const message = document.getElementById('contact-message')?.value || '';

            const mailtoUrl = `mailto:fadytawadrous3@gmail.com?subject=${encodeURIComponent(subject + ' - from ' + name)}&body=${encodeURIComponent('From: ' + name + ' (' + email + ')\n\n' + message)}`;
            window.location.href = mailtoUrl;

            showToast('Opening your email client...');
            contactForm.reset();
        });
    }

    /* ==========================================================================
       8. Scroll Reveal Animation (Intersection Observer)
       ========================================================================== */
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
        document.querySelectorAll('.reveal-fade-up').forEach(el => el.classList.add('active'));
    } else {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        });

        document.querySelectorAll('.reveal-fade-up').forEach(el => {
            revealObserver.observe(el);
        });
    }

    /* ==========================================================================
       9. Dynamic Current Year
       ========================================================================== */
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});