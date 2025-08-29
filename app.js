class PresentationApp {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = 10;
        this.slides = document.querySelectorAll('.slide');
        this.currentSlideElement = document.getElementById('current-slide');
        this.totalSlidesElement = document.getElementById('total-slides');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.slideDotsContainer = document.getElementById('slide-dots');
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.generateSlideDots();
        this.updateSlideCounter();
        this.updateNavigationState();
        this.showSlide(this.currentSlide);
    }

    setupEventListeners() {
        // Button navigation
        this.prevBtn.addEventListener('click', () => this.previousSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        // Touch/swipe support for mobile
        let startX = 0;
        let endX = 0;

        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        });

        document.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            this.handleSwipe(startX, endX);
        });

        // Prevent default browser navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === ' ') {
                e.preventDefault();
            }
        });
    }

    handleKeyPress(e) {
        switch(e.key) {
            case 'ArrowRight':
            case ' ':
            case 'PageDown':
                this.nextSlide();
                break;
            case 'ArrowLeft':
            case 'PageUp':
                this.previousSlide();
                break;
            case 'Home':
                this.goToSlide(1);
                break;
            case 'End':
                this.goToSlide(this.totalSlides);
                break;
            case 'Escape':
                this.exitFullscreen();
                break;
        }
    }

    handleSwipe(startX, endX) {
        const threshold = 50;
        const difference = startX - endX;

        if (Math.abs(difference) > threshold) {
            if (difference > 0) {
                // Swiped left - next slide
                this.nextSlide();
            } else {
                // Swiped right - previous slide
                this.previousSlide();
            }
        }
    }

    generateSlideDots() {
        // Clear existing dots
        this.slideDotsContainer.innerHTML = '';
        
        for (let i = 1; i <= this.totalSlides; i++) {
            const dot = document.createElement('div');
            dot.className = 'dot';
            dot.setAttribute('data-slide', i);
            
            if (i === this.currentSlide) {
                dot.classList.add('active');
            }
            
            // Use arrow function to preserve 'this' context and create proper closure
            dot.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const slideNum = parseInt(e.target.getAttribute('data-slide'));
                this.goToSlide(slideNum);
            });
            
            dot.setAttribute('aria-label', `Ke slide ${i}`);
            dot.setAttribute('role', 'button');
            dot.setAttribute('tabindex', '0');
            
            // Keyboard support for dots
            dot.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    const slideNum = parseInt(e.target.getAttribute('data-slide'));
                    this.goToSlide(slideNum);
                }
            });
            
            this.slideDotsContainer.appendChild(dot);
        }
    }

    showSlide(slideNumber) {
        // Validate slide number
        if (slideNumber < 1 || slideNumber > this.totalSlides) {
            console.warn(`Invalid slide number: ${slideNumber}`);
            return;
        }

        // Update current slide
        this.currentSlide = slideNumber;

        // Hide all slides and remove classes
        this.slides.forEach((slide, index) => {
            slide.classList.remove('active', 'prev');
            
            if (index + 1 === slideNumber) {
                slide.classList.add('active');
            } else if (index + 1 < slideNumber) {
                slide.classList.add('prev');
            }
        });

        // Update dots - ensure we have the latest dots
        const dots = this.slideDotsContainer.querySelectorAll('.dot');
        dots.forEach((dot, index) => {
            dot.classList.remove('active');
            if (index + 1 === slideNumber) {
                dot.classList.add('active');
            }
        });

        // Update slide counter
        this.currentSlideElement.textContent = slideNumber;
        
        // Update navigation buttons state
        this.updateNavigationState();
        
        // Announce slide change for screen readers
        this.announceSlideChange(slideNumber);
        
        // Auto-scroll to top of slide content
        const activeSlide = document.getElementById(`slide-${slideNumber}`);
        if (activeSlide) {
            activeSlide.scrollTop = 0;
        }

        // Log for debugging
        console.log(`Navigated to slide ${slideNumber}`);
    }

    nextSlide() {
        if (this.currentSlide < this.totalSlides) {
            this.goToSlide(this.currentSlide + 1);
        }
    }

    previousSlide() {
        if (this.currentSlide > 1) {
            this.goToSlide(this.currentSlide - 1);
        }
    }

    goToSlide(slideNumber) {
        // Ensure slideNumber is a valid integer
        const targetSlide = parseInt(slideNumber);
        
        if (isNaN(targetSlide)) {
            console.warn(`Invalid slide number provided: ${slideNumber}`);
            return;
        }
        
        if (targetSlide >= 1 && targetSlide <= this.totalSlides) {
            this.showSlide(targetSlide);
        } else {
            console.warn(`Slide number ${targetSlide} is out of range (1-${this.totalSlides})`);
        }
    }

    updateNavigationState() {
        this.prevBtn.disabled = this.currentSlide === 1;
        this.nextBtn.disabled = this.currentSlide === this.totalSlides;
        
        // Update button text for better UX
        if (this.currentSlide === this.totalSlides) {
            this.nextBtn.textContent = 'Selesai';
        } else {
            this.nextBtn.textContent = 'Selanjutnya →';
        }
    }

    updateSlideCounter() {
        this.totalSlidesElement.textContent = this.totalSlides;
    }

    announceSlideChange(slideNumber) {
        // Create announcement for screen readers
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.textContent = `Slide ${slideNumber} dari ${this.totalSlides}`;
        
        document.body.appendChild(announcement);
        
        // Remove announcement after a short delay
        setTimeout(() => {
            if (document.body.contains(announcement)) {
                document.body.removeChild(announcement);
            }
        }, 1000);
    }

    exitFullscreen() {
        if (document.fullscreenElement) {
            document.exitFullscreen();
        }
    }

    // Public methods for external control
    getCurrentSlide() {
        return this.currentSlide;
    }

    getTotalSlides() {
        return this.totalSlides;
    }

    // Method to enter fullscreen mode
    enterFullscreen() {
        const elem = document.documentElement;
        if (elem.requestFullscreen) {
            elem.requestFullscreen();
        } else if (elem.webkitRequestFullscreen) {
            elem.webkitRequestFullscreen();
        } else if (elem.msRequestFullscreen) {
            elem.msRequestFullscreen();
        }
    }

    // Method to start presentation from beginning
    startPresentation() {
        this.goToSlide(1);
        this.enterFullscreen();
    }

    // Method to jump to specific sections
    goToSection(section) {
        const sectionMap = {
            'title': 1,
            'background': 2,
            'objectives': 3,
            'methods': 4,
            'validity': 5,
            'results': 6,
            'mediation': 7,
            'discussion': 8,
            'implications': 9,
            'limitations': 10
        };
        
        const slideNumber = sectionMap[section];
        if (slideNumber) {
            this.goToSlide(slideNumber);
        }
    }

    // Progress tracking
    getProgress() {
        return Math.round((this.currentSlide / this.totalSlides) * 100);
    }

    // Add keyboard shortcut help
    showKeyboardHelp() {
        const helpText = `
Navigasi Keyboard:
• Panah Kanan / Spasi: Slide berikutnya
• Panah Kiri: Slide sebelumnya  
• Home: Ke slide pertama
• End: Ke slide terakhir
• Escape: Keluar fullscreen
        `;
        
        alert(helpText);
    }

    // Method to refresh dots (useful for debugging)
    refreshDots() {
        this.generateSlideDots();
    }
}

// Initialize the presentation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const presentation = new PresentationApp();
    
    // Make presentation globally accessible for debugging
    window.presentation = presentation;
    
    // Add keyboard shortcut for help (F1 or ?)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F1' || e.key === '?') {
            e.preventDefault();
            presentation.showKeyboardHelp();
        }
    });

    // Handle browser back/forward buttons
    window.addEventListener('popstate', (e) => {
        if (e.state && e.state.slide) {
            presentation.goToSlide(e.state.slide);
        }
    });

    // Update URL state when slide changes (but avoid infinite loops)
    let isUpdatingFromHistory = false;
    
    const originalShowSlide = presentation.showSlide;
    presentation.showSlide = function(slideNumber) {
        originalShowSlide.call(this, slideNumber);
        
        if (!isUpdatingFromHistory) {
            // Update URL without triggering page reload
            const url = new URL(window.location);
            url.searchParams.set('slide', slideNumber);
            window.history.pushState({ slide: slideNumber }, '', url);
        }
    };

    // Check URL parameters on load
    const urlParams = new URLSearchParams(window.location.search);
    const slideFromUrl = parseInt(urlParams.get('slide'));
    if (slideFromUrl && slideFromUrl >= 1 && slideFromUrl <= presentation.getTotalSlides()) {
        isUpdatingFromHistory = true;
        presentation.goToSlide(slideFromUrl);
        isUpdatingFromHistory = false;
    }

    // Performance optimization: Preload next slide content
    const preloadNextSlide = () => {
        const nextSlideNum = presentation.getCurrentSlide() + 1;
        if (nextSlideNum <= presentation.getTotalSlides()) {
            const nextSlide = document.getElementById(`slide-${nextSlideNum}`);
            if (nextSlide) {
                // Trigger any lazy loading or initialization for next slide
                nextSlide.style.willChange = 'transform, opacity';
                
                // Reset will-change after transition
                setTimeout(() => {
                    nextSlide.style.willChange = 'auto';
                }, 500);
            }
        }
    };

    // Add preloading on slide change
    const originalNextSlide = presentation.nextSlide;
    presentation.nextSlide = function() {
        originalNextSlide.call(this);
        preloadNextSlide();
    };

    // Initial preload
    preloadNextSlide();

    // Add presentation timer (optional feature)
    let startTime = Date.now();
    let timer = null;
    
    presentation.startTimer = function() {
        startTime = Date.now();
        timer = setInterval(() => {
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            console.log(`Waktu presentasi: ${minutes}:${seconds.toString().padStart(2, '0')}`);
        }, 1000);
    };
    
    presentation.stopTimer = function() {
        if (timer) {
            clearInterval(timer);
            timer = null;
        }
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        console.log(`Total waktu presentasi: ${minutes}:${seconds.toString().padStart(2, '0')}`);
    };

    // Auto-start timer when going to slide 2 (actual presentation start)
    const originalGoToSlide = presentation.goToSlide;
    presentation.goToSlide = function(slideNumber) {
        if (slideNumber === 2 && !timer) {
            this.startTimer();
        }
        if (slideNumber === presentation.getTotalSlides()) {
            this.stopTimer();
        }
        originalGoToSlide.call(this, slideNumber);
    };

    // Add smooth scrolling for long slide content
    const slides = document.querySelectorAll('.slide');
    slides.forEach(slide => {
        slide.style.scrollBehavior = 'smooth';
    });

    // Add focus management for accessibility
    presentation.manageFocus = function(slideNumber) {
        const currentSlide = document.getElementById(`slide-${slideNumber}`);
        if (currentSlide) {
            const title = currentSlide.querySelector('.slide-title');
            if (title) {
                title.setAttribute('tabindex', '-1');
                title.focus();
                // Remove tabindex after focus for normal tab navigation
                setTimeout(() => title.removeAttribute('tabindex'), 100);
            }
        }
    };

    // Override showSlide to include focus management
    const originalShowSlideWithFocus = presentation.showSlide;
    presentation.showSlide = function(slideNumber) {
        originalShowSlideWithFocus.call(this, slideNumber);
        setTimeout(() => this.manageFocus(slideNumber), 100);
    };

    console.log('Presentasi siap! Gunakan tombol navigasi atau keyboard untuk berpindah slide.');
    console.log('Tekan F1 atau ? untuk bantuan keyboard.');
    console.log('Gunakan window.presentation untuk akses debugging.');
});