/* ==========================================================================
   Harsh Verma Portfolio Interactions & Functionality
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ----------------------------------------------------
    // 1. Navigation & Scroll Indicators
    // ----------------------------------------------------
    const header = document.querySelector('.main-header');
    const scrollProgress = document.getElementById('scroll-progress');
    const mobileNavToggle = document.getElementById('mobile-nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Page Scroll Effects (Header state & Scroll progress indicator)
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        
        // Progress bar width
        if (scrollProgress) {
            scrollProgress.style.width = `${scrollPercent}%`;
        }

        // Header class
        if (scrollTop > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile Hamburger Menu Toggle
    if (mobileNavToggle && navMenu) {
        mobileNavToggle.addEventListener('click', () => {
            mobileNavToggle.classList.toggle('active');
            navMenu.classList.toggle('open');
            
            // Prevent body scroll when menu open
            document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
        });

        // Close menu when clicking a link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileNavToggle.classList.remove('active');
                navMenu.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }

    // Active Navigation Link Highlighting on Scroll (Intersection Observer)
    const sections = document.querySelectorAll('section[id]');
    const navObserverOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0
    };

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}` || (id === 'hero' && link.getAttribute('href') === '#')) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, navObserverOptions);

    sections.forEach(section => navObserver.observe(section));


    // ----------------------------------------------------
    // 2. Scroll Reveal Animations (Intersection Observer)
    // ----------------------------------------------------
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserverOptions = {
        root: null,
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // If it's the skills section, animate progress bars
                if (entry.target.classList.contains('about-skills')) {
                    animateSkills();
                }
                
                // If it's the stats area, count up numbers
                if (entry.target.classList.contains('hero-content') || entry.target.id === 'hero') {
                    // Trigger stats animation (run once)
                    animateStats();
                }

                // Stop observing after it has animated in
                revealObserver.unobserve(entry.target);
            }
        });
    }, revealObserverOptions);

    revealElements.forEach(el => revealObserver.observe(el));

    // Fallback: trigger statistics count-up immediately for above-the-fold content
    setTimeout(() => {
        animateStats();
    }, 400);


    // ----------------------------------------------------
    // 3. Skills Bar Animation
    // ----------------------------------------------------
    function animateSkills() {
        const skillFills = {
            'fill-thumbnails': '95%',
            'fill-banners': '90%',
            'fill-posts': '88%',
            'fill-gd': '92%',
            'fill-branding': '85%'
        };

        Object.keys(skillFills).forEach(className => {
            const bar = document.querySelector(`.${className}`);
            if (bar) {
                bar.style.width = skillFills[className];
            }
        });
    }

    // Skills fallback trigger: if About is visible on page load
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
        const checkAboutVisibility = () => {
            const rect = aboutSection.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom >= 0) {
                animateSkills();
                window.removeEventListener('scroll', checkAboutVisibility);
            }
        };
        window.addEventListener('scroll', checkAboutVisibility);
        checkAboutVisibility(); // run once immediately
    }


    // ----------------------------------------------------
    // 4. Statistics Counter Animation
    // ----------------------------------------------------
    let statsAnimated = false;
    function animateStats() {
        if (statsAnimated) return;
        
        const statNumbers = document.querySelectorAll('.stat-number');
        if (statNumbers.length === 0) return;
        
        statsAnimated = true;

        statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'), 10);
            const duration = 2000; // 2 seconds
            const stepTime = Math.max(Math.floor(duration / target), 15);
            let current = 0;

            const timer = setInterval(() => {
                current += Math.ceil(target / (duration / stepTime));
                if (current >= target) {
                    stat.innerText = target + '+';
                    clearInterval(timer);
                } else {
                    stat.innerText = current + '+';
                }
            }, stepTime);
        });
    }


    // ----------------------------------------------------
    // 5. Portfolio Section Filter & Dynamic Gallery
    // ----------------------------------------------------
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active classes
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            portfolioItems.forEach(item => {
                const category = item.getAttribute('data-category');
                
                // Reset reveal class for quick transition
                item.style.transform = 'scale(0.8)';
                item.style.opacity = '0';
                
                setTimeout(() => {
                    if (filterValue === 'all' || category === filterValue) {
                        item.classList.remove('hidden');
                        setTimeout(() => {
                            item.style.transform = 'scale(1)';
                            item.style.opacity = '1';
                        }, 50);
                    } else {
                        item.classList.add('hidden');
                    }
                }, 200);
            });
        });
    });


    // ----------------------------------------------------
    // 6. Portfolio Fullscreen Lightbox Modal
    // ----------------------------------------------------
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxCategory = document.getElementById('lightbox-category');
    const lightboxTools = document.getElementById('lightbox-tools');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    const lightboxTriggers = document.querySelectorAll('.lightbox-trigger-btn');

    // Store portfolio item details for modal slider navigation
    const portfolioData = [];
    portfolioItems.forEach((item, index) => {
        const img = item.querySelector('.portfolio-img');
        const title = item.querySelector('.project-title').innerText;
        const categoryTag = item.querySelector('.project-tag');
        const category = categoryTag ? categoryTag.innerText : '';
        const toolsTag = item.querySelector('.project-tools');
        const tools = toolsTag ? toolsTag.innerText : '';
        
        portfolioData.push({
            imgSrc: img.getAttribute('src'),
            title: title,
            category: category,
            tools: tools,
            element: item
        });
        
        // Link click index to the trigger button
        const trigger = item.querySelector('.lightbox-trigger-btn');
        if (trigger) {
            trigger.setAttribute('data-index', index);
        }
    });

    let currentProjectIndex = 0;
    
    // Get visible items based on current category filter to avoid displaying hidden ones in slide show
    function getVisibleProjectIndexes() {
        const visibleIndexes = [];
        portfolioData.forEach((project, idx) => {
            if (!project.element.classList.contains('hidden')) {
                visibleIndexes.push(idx);
            }
        });
        return visibleIndexes;
    }

    function openLightbox(index) {
        currentProjectIndex = parseInt(index, 10);
        updateLightboxContent();
        lightboxModal.classList.add('active');
        lightboxModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Lock background scroll
    }

    function closeLightbox() {
        lightboxModal.classList.remove('active');
        lightboxModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Restore background scroll
    }

    function updateLightboxContent() {
        const project = portfolioData[currentProjectIndex];
        if (!project) return;
        
        lightboxImg.style.opacity = '0';
        setTimeout(() => {
            lightboxImg.setAttribute('src', project.imgSrc);
            lightboxImg.setAttribute('alt', project.title);
            lightboxTitle.innerText = project.title;
            lightboxCategory.innerText = project.category;
            lightboxTools.innerHTML = `<i class='fas fa-wrench'></i> ${project.tools}`;
            lightboxImg.style.opacity = '1';
        }, 150);
    }

    function showNextProject() {
        const visibleIndexes = getVisibleProjectIndexes();
        if (visibleIndexes.length <= 1) return;
        
        let currentPos = visibleIndexes.indexOf(currentProjectIndex);
        let nextPos = (currentPos + 1) % visibleIndexes.length;
        currentProjectIndex = visibleIndexes[nextPos];
        updateLightboxContent();
    }

    function showPrevProject() {
        const visibleIndexes = getVisibleProjectIndexes();
        if (visibleIndexes.length <= 1) return;
        
        let currentPos = visibleIndexes.indexOf(currentProjectIndex);
        let prevPos = (currentPos - 1 + visibleIndexes.length) % visibleIndexes.length;
        currentProjectIndex = visibleIndexes[prevPos];
        updateLightboxContent();
    }

    // Attach Event Listeners to portfolio triggers
    lightboxTriggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const index = trigger.getAttribute('data-index');
            openLightbox(index);
        });
    });

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }
    
    if (lightboxNext) {
        lightboxNext.addEventListener('click', showNextProject);
    }
    
    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', showPrevProject);
    }

    // Close lightbox clicking outside the content area
    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) {
                closeLightbox();
            }
        });
    }

    // Keyboard Shortcuts for Lightbox (Esc, Left arrow, Right arrow)
    document.addEventListener('keydown', (e) => {
        if (!lightboxModal.classList.contains('active')) return;
        
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowRight') {
            showNextProject();
        } else if (e.key === 'ArrowLeft') {
            showPrevProject();
        }
    });


    // ----------------------------------------------------
    // 7. Testimonials Carousel
    // ----------------------------------------------------
    const testimonialTrack = document.getElementById('testimonial-track');
    const testimonialSlides = document.querySelectorAll('.testimonial-slide');
    const dotsContainer = document.getElementById('carousel-dots');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');

    let currentSlideIdx = 0;
    let autoplayTimer = null;
    const slideCount = testimonialSlides.length;

    // Reset Dots
    function buildCarouselDots() {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = '';
        for (let i = 0; i < slideCount; i++) {
            const dot = document.createElement('span');
            dot.classList.add('dot');
            if (i === 0) dot.classList.add('active');
            dot.setAttribute('data-index', i);
            dot.addEventListener('click', () => {
                goToSlide(i);
                resetAutoplay();
            });
            dotsContainer.appendChild(dot);
        }
    }

    function goToSlide(index) {
        if (index < 0) {
            currentSlideIdx = slideCount - 1;
        } else if (index >= slideCount) {
            currentSlideIdx = 0;
        } else {
            currentSlideIdx = index;
        }

        // Apply slide transform transition
        if (testimonialTrack) {
            testimonialTrack.style.transform = `translateX(-${currentSlideIdx * 100}%)`;
        }

        // Update dots visual status
        const dots = document.querySelectorAll('#carousel-dots .dot');
        dots.forEach((dot, idx) => {
            if (idx === currentSlideIdx) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function slideNext() {
        goToSlide(currentSlideIdx + 1);
    }

    function slidePrev() {
        goToSlide(currentSlideIdx - 1);
    }

    function startAutoplay() {
        autoplayTimer = setInterval(slideNext, 5000); // Shift slides every 5 seconds
    }

    function resetAutoplay() {
        clearInterval(autoplayTimer);
        startAutoplay();
    }

    // Attach testimonial navigation handlers
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            slidePrev();
            resetAutoplay();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            slideNext();
            resetAutoplay();
        });
    }

    // Initialize Testimonial slider
    if (slideCount > 0) {
        buildCarouselDots();
        startAutoplay();
        
        // Pause autoplay when hovering on testimonials to let clients read reviews comfortably
        const container = document.querySelector('.testimonial-carousel-container');
        if (container) {
            container.addEventListener('mouseenter', () => clearInterval(autoplayTimer));
            container.addEventListener('mouseleave', startAutoplay);
        }
    }


    // ----------------------------------------------------
    // 8. Contact Form Validation & Form Submission Mock
    // ----------------------------------------------------
    const contactForm = document.getElementById('contact-form');
    const formBanner = document.getElementById('form-message-banner');
    
    // Form Inputs
    const inputName = document.getElementById('form-name');
    const inputEmail = document.getElementById('form-email');
    const inputPhone = document.getElementById('form-phone');
    const inputMessage = document.getElementById('form-message');
    const submitBtn = document.getElementById('form-submit');

    // Validation Logic Helper
    function validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email.toLowerCase());
    }

    function validatePhone(phone) {
        if (!phone) return true; // Phone is optional
        // Allow spaces, dashes, parentheses and digits, minimum 6 digits
        const cleanPhone = phone.replace(/[^0-9]/g, '');
        return cleanPhone.length >= 8;
    }

    function checkFieldValidity(field, validationFn, errorElId) {
        const value = field.value.trim();
        const errorEl = document.getElementById(errorElId);
        const group = field.closest('.form-group');

        let isValid = true;
        
        if (field.hasAttribute('required') && value === '') {
            isValid = false;
        } else if (value !== '' && validationFn && !validationFn(value)) {
            isValid = false;
        }

        if (!isValid) {
            group.classList.add('has-error');
        } else {
            group.classList.remove('has-error');
        }

        return isValid;
    }

    // Add live check input listeners
    if (inputName) inputName.addEventListener('input', () => checkFieldValidity(inputName, null, 'error-name'));
    if (inputEmail) inputEmail.addEventListener('input', () => checkFieldValidity(inputEmail, validateEmail, 'error-email'));
    if (inputPhone) inputPhone.addEventListener('input', () => checkFieldValidity(inputPhone, validatePhone, 'error-phone'));
    if (inputMessage) inputMessage.addEventListener('input', () => checkFieldValidity(inputMessage, (val) => val.length >= 10, 'error-message'));

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Run final check on all fields
            const isNameValid = checkFieldValidity(inputName, null, 'error-name');
            const isEmailValid = checkFieldValidity(inputEmail, validateEmail, 'error-email');
            const isPhoneValid = checkFieldValidity(inputPhone, validatePhone, 'error-phone');
            const isMessageValid = checkFieldValidity(inputMessage, (val) => val.length >= 10, 'error-message');

            const isFormValid = isNameValid && isEmailValid && isPhoneValid && isMessageValid;

            if (!isFormValid) {
                // Flash error banner
                showFormMessage('Please fix the highlighted errors before submitting.', 'error');
                return;
            }

            // Perform mock form submission animation
            submitBtn.disabled = true;
            const originalBtnContent = submitBtn.innerHTML;
            submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Sending message...`;
            
            // Simulating API loading latency
            setTimeout(() => {
                // Success actions
                showFormMessage('Thank you! Your message has been sent successfully. Harsh will contact you soon.', 'success');
                contactForm.reset();
                
                // Clear validation classes
                document.querySelectorAll('.form-group').forEach(group => group.classList.remove('has-error'));
                
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnContent;
                
                // Clear success message after 7 seconds
                setTimeout(() => {
                    formBanner.style.display = 'none';
                    formBanner.className = 'form-message-banner';
                }, 7000);

            }, 1800);
        });
    }

    function showFormMessage(message, type) {
        if (!formBanner) return;
        formBanner.innerText = message;
        formBanner.className = 'form-message-banner'; // reset
        formBanner.classList.add(type);
        formBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

});
