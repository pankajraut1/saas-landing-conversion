/**
 * ========================================
 * FLOW SYNC LANDING PAGE - JAVASCRIPT
 * ========================================
 * 
 * Features implemented:
 * 1. A/B Testing Logic - URL param based variant switching
 * 2. Intersection Observer - Scroll-triggered animations
 * 3. Pricing Toggle - Monthly/Annual billing switcher
 * 4. Form Handler - Email validation and mock API submission
 * 5. Navigation - Mobile menu and scroll-based sticky nav
 * 6. Accessibility - Keyboard navigation and ARIA support
 */

(function() {
    'use strict';

    // ========================================
    // A/B TESTING LOGIC
    // ========================================
    /**
     * A/B Testing Implementation
     * Checks URL for ?variant=b parameter to swap hero content
     * This allows for easy split-testing of different messaging
     */
    function initABTesting() {
        const urlParams = new URLSearchParams(window.location.search);
        const variant = urlParams.get('variant');
        
        if (variant === 'b') {
            // Apply Variant B styling and content
            const heroTitle = document.getElementById('heroTitle');
            const heroSubtitle = document.getElementById('heroSubtitle');
            const heroCtas = document.getElementById('heroCtas');
            
            // Variant B: More benefit-focused, shorter headline
            if (heroTitle) {
                heroTitle.classList.add('hero__title--variant-b');
                heroTitle.innerHTML = 'Boost Team Productivity by <span class="hero__gradient-text">40%</span> with Smart Automation';
            }
            
            // Variant B: Social proof focused subheadline
            if (heroSubtitle) {
                heroSubtitle.textContent = 'Join 10,000+ teams who have streamlined their workflows. No credit card required. Setup takes less than 5 minutes.';
            }
            
            // Variant B: Horizontal CTA layout with different button text
            if (heroCtas) {
                heroCtas.classList.add('hero__ctas--horizontal');
                const primaryBtn = heroCtas.querySelector('.btn--primary');
                const secondaryBtn = heroCtas.querySelector('.btn--secondary');
                
                if (primaryBtn) primaryBtn.textContent = 'Start Free Trial';
                if (secondaryBtn) {
                    secondaryBtn.classList.remove('btn--secondary');
                    secondaryBtn.classList.add('hero__cta-secondary');
                    secondaryBtn.innerHTML = 'Watch Demo <span aria-hidden="true">→</span>';
                }
            }
            
            // Store variant in session for analytics tracking
            sessionStorage.setItem('ab_variant', 'b');
        } else {
            sessionStorage.setItem('ab_variant', 'a');
        }
    }

    // ========================================
    // INTERSECTION OBSERVER - SCROLL ANIMATIONS
    // ========================================
    /**
     * Feature Cards Animation
     * Uses Intersection Observer API to trigger fade-up animations
     * when elements enter the viewport
     * Respects prefers-reduced-motion for accessibility
     */
    function initScrollAnimations() {
        // Check for reduced motion preference
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        if (prefersReducedMotion) {
            // Make all cards visible immediately if reduced motion preferred
            document.querySelectorAll('.feature-card--hidden').forEach(card => {
                card.classList.remove('feature-card--hidden');
            });
            return;
        }
        
        const observerOptions = {
            root: null, // viewport
            rootMargin: '0px 0px -50px 0px', // trigger slightly before element is fully visible
            threshold: 0.1 // trigger when 10% visible
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    // Stagger animation with delay based on element index
                    setTimeout(() => {
                        entry.target.classList.remove('feature-card--hidden');
                        entry.target.classList.add('feature-card--visible');
                    }, index * 100);
                    
                    // Unobserve after animation triggers
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        // Observe all feature cards
        document.querySelectorAll('[data-animate]').forEach(card => {
            observer.observe(card);
        });
    }

    // ========================================
    // PRICING TOGGLE - MONTHLY/ANNUAL
    // ========================================
    /**
     * Billing Toggle Handler
     * Switches between monthly and annual pricing display
     * Calculates and animates price changes
     * Updates ARIA attributes for accessibility
     */
    function initPricingToggle() {
        const toggle = document.getElementById('billingToggle');
        const monthlyLabel = document.getElementById('monthlyLabel');
        const annualLabel = document.getElementById('annualLabel');
        const priceElements = document.querySelectorAll('.pricing-card__amount');
        
        if (!toggle) return;
        
        let isAnnual = false;
        
        toggle.addEventListener('click', () => {
            isAnnual = !isAnnual;
            
            // Toggle UI state
            toggle.classList.toggle('pricing__toggle-switch--annual', isAnnual);
            toggle.setAttribute('aria-checked', isAnnual);
            
            // Update label styling
            monthlyLabel.classList.toggle('pricing__toggle-label--active', !isAnnual);
            annualLabel.classList.toggle('pricing__toggle-label--active', isAnnual);
            
            // Update prices with animation
            priceElements.forEach(priceEl => {
                const monthlyPrice = priceEl.dataset.monthly;
                const annualPrice = priceEl.dataset.annual;
                
                // Fade out, change text, fade in
                priceEl.style.opacity = '0';
                priceEl.style.transform = 'translateY(-10px)';
                priceEl.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
                
                setTimeout(() => {
                    priceEl.textContent = '₹' + (isAnnual ? annualPrice : monthlyPrice);
                    priceEl.style.opacity = '1';
                    priceEl.style.transform = 'translateY(0)';
                }, 200);
            });
            
            // Store preference in localStorage
            localStorage.setItem('billing_preference', isAnnual ? 'annual' : 'monthly');
        });
        
        // Check for saved preference
        const savedPreference = localStorage.getItem('billing_preference');
        if (savedPreference === 'annual') {
            toggle.click();
        }
    }

    // ========================================
    // FORM HANDLER - LEAD CAPTURE
    // ========================================
    /**
     * Email Form Handler
     * - Client-side email validation
     * - Loading state management
     * - Mock API POST with fetch
     * - Success/Error message display
     * - Accessibility announcements via aria-live
     */
    function initFormHandler() {
        const form = document.getElementById('leadForm');
        const emailInput = document.getElementById('emailInput');
        const submitBtn = document.getElementById('submitBtn');
        const messageEl = document.getElementById('formMessage');
        
        if (!form) return;
        
        // Email validation regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = emailInput.value.trim();
            
            // Client-side validation
            if (!email) {
                showMessage('Please enter your email address.', 'error');
                emailInput.focus();
                return;
            }
            
            if (!emailRegex.test(email)) {
                showMessage('Please enter a valid email address.', 'error');
                emailInput.focus();
                return;
            }
            
            // Set loading state
            setLoading(true);
            hideMessage();
            
            try {
                // Mock API call - replace with actual endpoint
                // Simulating network delay for realistic UX
                await mockApiCall(email);
                
                // Success
                showMessage('Success! Check your email to get started.', 'success');
                form.reset();
                
                // Track conversion (placeholder for analytics)
                if (typeof gtag !== 'undefined') {
                    gtag('event', 'lead_form_submit', {
                        'event_category': 'conversion',
                        'event_label': 'cta_section'
                    });
                }
                
            } catch (error) {
                // Error handling
                showMessage('Something went wrong. Please try again.', 'error');
                console.error('Form submission error:', error);
            } finally {
                setLoading(false);
            }
        });
        
        /**
         * Mock API Call
         * Simulates POST request to backend endpoint
         * Replace URL with actual API endpoint in production
         */
        function mockApiCall(email) {
            return new Promise((resolve, reject) => {
                // Simulate network latency (800-1500ms)
                const delay = Math.floor(Math.random() * 700) + 800;
                
                setTimeout(() => {
                    // Simulate 95% success rate
                    if (Math.random() > 0.05) {
                        // Mock successful response
                        console.log('Mock API POST to /api/subscribe:', { email });
                        resolve({ success: true, email });
                    } else {
                        // Simulate occasional error for testing
                        reject(new Error('Network error'));
                    }
                }, delay);
                
                /* 
                 * ACTUAL IMPLEMENTATION - Uncomment when API is ready:
                 * 
                 * fetch('/api/subscribe', {
                 *     method: 'POST',
                 *     headers: {
                 *         'Content-Type': 'application/json',
                 *     },
                 *     body: JSON.stringify({ email })
                 * })
                 * .then(response => {
                 *     if (!response.ok) throw new Error('Server error');
                 *     return response.json();
                 * })
                 * .then(resolve)
                 * .catch(reject);
                 */
            });
        }
        
        function setLoading(isLoading) {
            submitBtn.disabled = isLoading;
            submitBtn.classList.toggle('cta__btn--loading', isLoading);
            emailInput.disabled = isLoading;
        }
        
        function showMessage(text, type) {
            messageEl.textContent = text;
            messageEl.className = 'cta__message cta__message--' + type;
        }
        
        function hideMessage() {
            messageEl.className = 'cta__message';
            messageEl.textContent = '';
        }
    }

    // ========================================
    // NAVIGATION - MOBILE MENU & SCROLL
    // ========================================
    /**
     * Navigation Controller
     * - Mobile menu toggle with accessibility
     * - Scroll-based sticky nav shrink effect
     * - Smooth scroll to sections
     */
    function initNavigation() {
        const nav = document.getElementById('nav');
        const mobileToggle = document.getElementById('mobileToggle');
        const mobileClose = document.getElementById('mobileClose');
        const mobileMenu = document.getElementById('mobileMenu');
        const navOverlay = document.getElementById('navOverlay');
        const mobileLinks = mobileMenu?.querySelectorAll('.nav__mobile-link');
        
        let isMenuOpen = false;
        
        // Scroll-based nav styling
        function handleScroll() {
            if (window.scrollY > 50) {
                nav.classList.add('nav--scrolled');
            } else {
                nav.classList.remove('nav--scrolled');
            }
        }
        
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll(); // Check initial state
        
        // Mobile menu toggle
        function openMenu() {
            isMenuOpen = true;
            mobileMenu.classList.add('nav__mobile-menu--open');
            navOverlay.classList.add('nav__overlay--visible');
            mobileToggle.setAttribute('aria-expanded', 'true');
            mobileMenu.setAttribute('aria-hidden', 'false');
            navOverlay.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        }
        
        function closeMenu() {
            isMenuOpen = false;
            mobileMenu.classList.remove('nav__mobile-menu--open');
            navOverlay.classList.remove('nav__overlay--visible');
            mobileToggle.setAttribute('aria-expanded', 'false');
            mobileMenu.setAttribute('aria-hidden', 'true');
            navOverlay.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
        
        mobileToggle?.addEventListener('click', () => {
            if (isMenuOpen) {
                closeMenu();
            } else {
                openMenu();
            }
        });
        
        mobileClose?.addEventListener('click', closeMenu);
        navOverlay?.addEventListener('click', closeMenu);
        
        // Close menu when clicking links
        mobileLinks?.forEach(link => {
            link.addEventListener('click', () => {
                closeMenu();
            });
        });
        
        // Close menu on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isMenuOpen) {
                closeMenu();
            }
        });
    }

    // ========================================
    // INITIALIZE ALL MODULES
    // ========================================
    document.addEventListener('DOMContentLoaded', () => {
        initABTesting();
        initScrollAnimations();
        initPricingToggle();
        initFormHandler();
        initNavigation();
    });
    
})();
