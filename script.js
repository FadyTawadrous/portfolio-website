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

    window.addEventListener('scroll', () => {
        const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;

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
    }, { passive: true });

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
       4. Projects Filter System
       ========================================================================== */
    const filterButtons = document.querySelectorAll('.btn-filter');
    const projectCards = document.querySelectorAll('.project-item-col');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            projectCards.forEach(card => {
                const categories = card.getAttribute('data-category') || '';
                if (filterValue === 'all' || categories.split(' ').includes(filterValue)) {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0) scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px) scale(0.96)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 250);
                }
            });
        });
    });

    /* ==========================================================================
       5. High-Performance On-Demand Video Modal
       ========================================================================== */
    const videoModalElement = document.getElementById('videoModal');
    const videoFrame = document.getElementById('videoModalFrame');
    const videoModalTitle = document.getElementById('videoModalTitle');

    // Trigger video preview modals
    document.querySelectorAll('[data-bs-target="#videoModal"]').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            const videoId = trigger.getAttribute('data-video-id');
            const videoTitle = trigger.getAttribute('data-video-title');

            if (videoModalTitle) {
                videoModalTitle.textContent = videoTitle || 'Project Video Demo';
            }

            if (videoFrame && videoId) {
                videoFrame.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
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
       6. One-Click Clipboard Copying & Toast Feedback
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
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            const textToCopy = btn.getAttribute('data-copy');
            const label = btn.getAttribute('data-label') || 'Copied to clipboard!';

            if (textToCopy) {
                try {
                    await navigator.clipboard.writeText(textToCopy);
                    showToast(label);
                } catch (err) {
                    // Fallback for older browsers
                    const tempInput = document.createElement('input');
                    tempInput.value = textToCopy;
                    document.body.appendChild(tempInput);
                    tempInput.select();
                    document.execCommand('copy');
                    document.body.removeChild(tempInput);
                    showToast(label);
                }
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

    /* ==========================================================================
       9. Dynamic Current Year
       ========================================================================== */
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});