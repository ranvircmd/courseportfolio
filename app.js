/* ============================================
   COURSE PLATFORM - MAIN APPLICATION
   Google Sheets + YouTube + Theme + Payments
   ============================================ */

/* ============================================
   CONFIGURATION
   ============================================ */
const CONFIG = {
    // ==========================================
    // 🔑 GOOGLE SHEETS API CONFIGURATION
    // ==========================================
    GOOGLE_SHEETS: {
        // 👇 PASTE YOUR API KEY HERE
        API_KEY: 'AIzaSyAMA_OQVjhHxAvKjkoAsIfJO-k85y16-pk',
        
        // 👇 PASTE YOUR SPREADSHEET ID HERE
        SPREADSHEET_ID: '17pSblzdALF2JaoVQ16l65KEjUfqCA3t-2CbLJJmqUZI',
        
        // Sheet names (must match your Google Sheets tabs exactly)
        SHEETS: {
            COURSES: 'Courses',
            MODULES: 'Modules',
            LESSONS: 'Lessons'
        }
    },

    // ==========================================
    // 💳 PAYMENT CONFIGURATION
    // ==========================================
    PAYMENTS: {
        RAZORPAY: {
            KEY_ID: 'YOUR_RAZORPAY_KEY_ID',
            CURRENCY: 'INR',
            NAME: 'Course Platform',
            THEME_COLOR: '#6366f1'
        }
    },

    // ==========================================
    // 🎨 APP SETTINGS
    // ==========================================
    APP: {
        DEBUG: true,
        TOAST_DURATION: 4000,
        DEFAULT_THEME: 'dark',
        STORAGE_KEYS: {
            PURCHASED_COURSES: 'purchased_courses',
            THEME: 'app_theme'
        }
    },

    // ==========================================
    // 📊 DEMO DATA (Used when API not configured)
    // ==========================================
    DEMO_DATA: {
        ENABLED: true,
        
        COURSES: [
            {
                id: '1',
                title: 'AI VIDEO GEN FROM ZERO TO PRO',
                description: 'Create professional short films, ads, reels & explainers using AI — without a camera, actors, or studio. The most complete course for the AI-first creator.',
                thumbnail_url: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=500&fit=crop',
                price: 'free',
                total_modules: '1'
            },
            {
                id: '2',
                title: 'Complete Web Development Bootcamp',
                description: 'Master HTML, CSS, JavaScript, React, Node.js, and more. Build real-world projects and become a full-stack developer.',
                thumbnail_url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=500&fit=crop',
                price: '4999',
                total_modules: '3'
            },
            {
                id: '3',
                title: 'UI/UX Design Masterclass',
                description: 'Learn design thinking, Figma, prototyping, user research, and create stunning user interfaces.',
                thumbnail_url: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=500&fit=crop',
                price: 'FREE',
                total_modules: '2'
            }
        ],
        
        MODULES: [
            { id: '1', course_id: '1', title: 'Module 1: Introduction to AI Video Generation (Basics)', description: 'Learn the fundamentals of AI video creation', total_lessons: '6' },
            { id: '2', course_id: '2', title: 'HTML5 Fundamentals', description: 'Learn semantic HTML and document structure', total_lessons: '4' },
            { id: '3', course_id: '2', title: 'CSS3 & Flexbox', description: 'Master modern CSS layouts and styling', total_lessons: '5' },
            { id: '4', course_id: '2', title: 'JavaScript Basics', description: 'Variables, functions, and DOM manipulation', total_lessons: '6' },
            { id: '5', course_id: '3', title: 'Design Thinking', description: 'User-centered design methodology', total_lessons: '4' },
            { id: '6', course_id: '3', title: 'Figma Mastery', description: 'Complete Figma workflow', total_lessons: '5' }
        ],
        
        LESSONS: [
            { id: '1', module_id: '1', title: 'What is AI Video Generation? | Beginners Guide', description: 'Introduction to AI-powered video creation', video_url: 'https://youtu.be/zcW0yt6aNtg', duration: '12:30', thumbnail_url: '' },
            { id: '2', module_id: '1', title: 'How AI Creates Images to Videos? | Diffusion Models', description: 'Understanding the technology behind AI video', video_url: 'https://youtu.be/url8FpyNH1g', duration: '15:45', thumbnail_url: '' },
            { id: '3', module_id: '1', title: 'AI Video Real-World Use Cases', description: 'Reels, Ads, Short Films & Education', video_url: 'https://youtu.be/pMiQ7OIZVHQ', duration: '18:20', thumbnail_url: '' },
            { id: '4', module_id: '1', title: 'AI Video vs Normal Video Editing', description: 'Which is Better for Beginners?', video_url: 'https://youtu.be/Xzs-Vy9jSjo', duration: '14:15', thumbnail_url: '' },
            { id: '5', module_id: '1', title: 'Best AI Video Tools Explained', description: 'Overview of top AI video generation platforms', video_url: 'https://youtu.be/Jt2ZhSc-aAA', duration: '20:10', thumbnail_url: '' },
            { id: '6', module_id: '1', title: 'First Practical: Create Your First AI Image for Video', description: 'Hands-on tutorial', video_url: 'https://youtu.be/bfukOd1IFr0', duration: '25:30', thumbnail_url: '' },
            { id: '7', module_id: '2', title: 'Introduction to HTML', description: 'What is HTML and how the web works', video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration: '12:30', thumbnail_url: '' },
            { id: '8', module_id: '2', title: 'Document Structure', description: 'HTML document anatomy', video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration: '15:45', thumbnail_url: '' }
        ]
    }
};

/* ============================================
   APPLICATION STATE
   ============================================ */
const AppState = {
    currentView: 'home', // 'home' | 'course' | 'module'
    previousView: null,
    
    // Data
    courses: [],
    modules: [],
    lessons: [],
    
    // Current selections
    selectedCourse: null,
    selectedModule: null,
    selectedLesson: null,
    
    // UI State
    isLoading: true,
    hasError: false,
    currentTheme: 'dark',
    
    // Purchases
    purchasedCourses: [],
    
    // Components
    wheel: null,
    isVideoPlaying: false
};

/* ============================================
   UTILITY FUNCTIONS
   ============================================ */
const Utils = {
    /**
     * Extract YouTube Video ID from various URL formats
     */
    extractYouTubeId(url) {
        if (!url) return null;
        
        const patterns = [
            /(?:youtube\.com\/watch\?v=)([^&\s?#]+)/,
            /(?:youtu\.be\/)([^&\s?#]+)/,
            /(?:youtube\.com\/embed\/)([^&\s?#]+)/,
            /(?:youtube\.com\/v\/)([^&\s?#]+)/,
            /(?:youtube\.com\/shorts\/)([^&\s?#]+)/
        ];
        
        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match && match[1]) {
                // Remove any query params from the ID
                return match[1].split('?')[0].split('&')[0];
            }
        }
        
        // Check if it's already just an ID (11 characters)
        if (/^[a-zA-Z0-9_-]{11}$/.test(url)) {
            return url;
        }
        
        return null;
    },

    /**
     * Get YouTube Thumbnail URL
     */
    getYouTubeThumbnail(videoUrl, quality = 'hqdefault') {
        const videoId = this.extractYouTubeId(videoUrl);
        if (videoId) {
            return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
        }
        return null;
    },

    /**
     * Get YouTube Embed URL
     */
    getYouTubeEmbedUrl(videoUrl) {
        const videoId = this.extractYouTubeId(videoUrl);
        if (videoId) {
            return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
        }
        return null;
    },

    /**
     * Check if price is free
     */
    isFree(price) {
        if (!price) return true;
        const priceStr = String(price).toLowerCase().trim();
        return priceStr === '' || priceStr === '0' || priceStr === 'free' || priceStr === 'null';
    },

    /**
     * Format price for display
     */
    formatPrice(price) {
        if (this.isFree(price)) {
            return 'FREE';
        }
        const numPrice = parseFloat(price);
        if (isNaN(numPrice)) return 'FREE';
        return `₹${numPrice.toLocaleString('en-IN')}`;
    },

    /**
     * Generate placeholder image
     */
    generatePlaceholder(text, size = 400) {
        const colors = ['6366f1', '8b5cf6', 'ec4899', '22d3ee', '10b981', 'f97316'];
        const color = colors[Math.abs((text || 'A').charCodeAt(0)) % colors.length];
        const initials = (text || 'Course').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=${color}&color=fff&size=${size}&bold=true&font-size=0.4`;
    },

    /**
     * Truncate text
     */
    truncate(text, maxLength = 50) {
        if (!text) return '';
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    }
};

/* ============================================
   GOOGLE SHEETS SERVICE
   ============================================ */
const GoogleSheetsService = {
    async fetchSheet(sheetName) {
        const { API_KEY, SPREADSHEET_ID } = CONFIG.GOOGLE_SHEETS;
        
        if (API_KEY === 'YOUR_GOOGLE_SHEETS_API_KEY_HERE' || 
            SPREADSHEET_ID === 'YOUR_SPREADSHEET_ID_HERE') {
            console.warn('GoogleSheets: API not configured, using demo data');
            return null;
        }
        
        const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${sheetName}?key=${API_KEY}`;
        
        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            return this.parseSheetData(data.values);
        } catch (error) {
            console.error(`GoogleSheets: Failed to fetch ${sheetName}`, error);
            throw error;
        }
    },
    
    parseSheetData(values) {
        if (!values || values.length < 2) {
            return [];
        }
        
        const headers = values[0].map(h => 
            h.toLowerCase()
             .replace(/\s+/g, '_')
             .replace(/[^a-z0-9_]/g, '')
        );
        
        const rows = values.slice(1);
        
        return rows.map(row => {
            const obj = {};
            headers.forEach((header, index) => {
                obj[header] = row[index] !== undefined ? row[index] : '';
            });
            return obj;
        }).filter(row => {
            // Filter out empty rows
            return Object.values(row).some(val => val && val.toString().trim() !== '');
        });
    },
    
    async fetchAllData() {
        const { SHEETS } = CONFIG.GOOGLE_SHEETS;
        
        try {
            const [courses, modules, lessons] = await Promise.all([
                this.fetchSheet(SHEETS.COURSES),
                this.fetchSheet(SHEETS.MODULES),
                this.fetchSheet(SHEETS.LESSONS)
            ]);
            
            if (courses === null || modules === null || lessons === null) {
                return this.getDemoData();
            }
            
            return {
                courses: this.processCourses(courses),
                modules: this.processModules(modules),
                lessons: this.processLessons(lessons)
            };
        } catch (error) {
            console.warn('GoogleSheets: Falling back to demo data', error);
            return this.getDemoData();
        }
    },
    
    processCourses(courses) {
        return courses.map(course => ({
            ...course,
            id: String(course.id || course.course_id || Math.random()),
            title: course.title || course.course_title || 'Untitled Course',
            description: course.description || course.course_description || '',
            thumbnail_url: course.thumbnail_url || course.thumbnail || '',
            price: course.price || 'free',
            total_modules: parseInt(course.total_modules) || 0
        }));
    },
    
    processModules(modules) {
        return modules.map(module => ({
            ...module,
            id: String(module.id || module.module_id || Math.random()),
            course_id: String(module.course_id),
            title: module.title || module.module_title || 'Untitled Module',
            description: module.description || module.module_description || '',
            total_lessons: parseInt(module.total_lessons) || 0
        }));
    },
    
    processLessons(lessons) {
        return lessons.map(lesson => ({
            ...lesson,
            id: String(lesson.id || lesson.lesson_id || Math.random()),
            module_id: String(lesson.module_id),
            title: lesson.title || lesson.lesson_title || 'Untitled Lesson',
            description: lesson.description || lesson.lesson_description || '',
            video_url: lesson.video_url || lesson.youtube_url || lesson.url || '',
            duration: lesson.duration || '',
            thumbnail_url: lesson.thumbnail_url || ''
        }));
    },
    
    getDemoData() {
        if (!CONFIG.DEMO_DATA.ENABLED) {
            throw new Error('Demo data disabled and API not configured');
        }
        
        return {
            courses: CONFIG.DEMO_DATA.COURSES,
            modules: CONFIG.DEMO_DATA.MODULES,
            lessons: CONFIG.DEMO_DATA.LESSONS
        };
    }
};

/* ============================================
   DATA HELPERS
   ============================================ */
const DataHelpers = {
    getModulesForCourse(courseId) {
        return AppState.modules.filter(m => String(m.course_id) === String(courseId));
    },
    
    getLessonsForModule(moduleId) {
        return AppState.lessons.filter(l => String(l.module_id) === String(moduleId));
    },
    
    getTotalLessonsForCourse(courseId) {
        const modules = this.getModulesForCourse(courseId);
        return modules.reduce((total, module) => {
            return total + this.getLessonsForModule(module.id).length;
        }, 0);
    },
    
    getTotalDurationForModule(moduleId) {
        const lessons = this.getLessonsForModule(moduleId);
        let totalSeconds = 0;
        
        lessons.forEach(lesson => {
            if (lesson.duration) {
                const parts = lesson.duration.split(':').map(Number);
                if (parts.length === 2) {
                    totalSeconds += parts[0] * 60 + parts[1];
                } else if (parts.length === 3) {
                    totalSeconds += parts[0] * 3600 + parts[1] * 60 + parts[2];
                }
            }
        });
        
        if (totalSeconds === 0) return '--';
        
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        
        return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
    },
    
    isCourseFree(course) {
        return Utils.isFree(course.price);
    },
    
    isCoursePurchased(courseId) {
        return AppState.purchasedCourses.includes(String(courseId));
    },
    
    canAccessCourse(course) {
        return this.isCourseFree(course) || this.isCoursePurchased(course.id);
    },
    
    getThumbnailUrl(item, type = 'course') {
        // Priority: thumbnail_url > video thumbnail > placeholder
        if (item.thumbnail_url && item.thumbnail_url.trim() !== '') {
            return item.thumbnail_url;
        }
        
        // For lessons, try to get YouTube thumbnail
        if (type === 'lesson' && item.video_url) {
            const ytThumb = Utils.getYouTubeThumbnail(item.video_url, 'hqdefault');
            if (ytThumb) return ytThumb;
        }
        
        // For modules, use parent course thumbnail or first lesson thumbnail
        if (type === 'module') {
            const lessons = this.getLessonsForModule(item.id);
            if (lessons.length > 0 && lessons[0].video_url) {
                const ytThumb = Utils.getYouTubeThumbnail(lessons[0].video_url, 'hqdefault');
                if (ytThumb) return ytThumb;
            }
            // Try to get course thumbnail
            const course = AppState.courses.find(c => String(c.id) === String(item.course_id));
            if (course && course.thumbnail_url) {
                return course.thumbnail_url;
            }
        }
        
        return Utils.generatePlaceholder(item.title, 400);
    }
};

/* ============================================
   UI MANAGER
   ============================================ */
const UIManager = {
    elements: {},
    
    init() {
        this.cacheElements();
        this.setupEventListeners();
        this.loadTheme();
    },
    
    cacheElements() {
        this.elements = {
            // Loading & Error
            loadingScreen: document.getElementById('loading-screen'),
            app: document.getElementById('app'),
            errorState: document.getElementById('error-state'),
            errorMessage: document.getElementById('error-message'),
            retryBtn: document.getElementById('retry-btn'),
            
            // Panels
            panelLeft: document.getElementById('panel-left'),
            panelCenter: document.getElementById('panel-center'),
            panelRight: document.getElementById('panel-right'),
            
            // Details
            skeletonLeft: document.getElementById('skeleton-left'),
            detailsActual: document.getElementById('details-actual'),
            detailBadge: document.getElementById('detail-badge'),
            detailTitle: document.getElementById('detail-title'),
            detailDescription: document.getElementById('detail-description'),
            metaModules: document.getElementById('meta-modules'),
            metaLessons: document.getElementById('meta-lessons'),
            metaDuration: document.getElementById('meta-duration'),
            detailPriceContainer: document.getElementById('detail-price-container'),
            detailPrice: document.getElementById('detail-price'),
            priceTag: document.getElementById('price-tag'),
            ctaButton: document.getElementById('cta-button'),
            paymentSection: document.getElementById('payment-section'),
            payRazorpay: document.getElementById('pay-razorpay'),
            
            // Center - Thumbnail
            thumbnailContainer: document.getElementById('thumbnail-container'),
            floatingThumbnail: document.getElementById('floating-thumbnail'),
            centerThumbnailImg: document.getElementById('center-thumbnail-img'),
            playOverlayBtn: document.getElementById('play-overlay-btn'),
            floatBadge1: document.getElementById('float-badge-1'),
            floatBadge2: document.getElementById('float-badge-2'),
            badgeText1: document.getElementById('badge-text-1'),
            badgeText2: document.getElementById('badge-text-2'),
            
            // Center - Video
            videoContainer: document.getElementById('video-container'),
            videoIframe: document.getElementById('video-iframe'),
            videoTitle: document.getElementById('video-title'),
            videoCloseBtn: document.getElementById('video-close-btn'),
            btnFullscreen: document.getElementById('btn-fullscreen'),
            centerInstruction: document.getElementById('center-instruction'),
            
            // Breadcrumb
            breadcrumbHome: document.getElementById('breadcrumb-home'),
            breadcrumbCourse: document.getElementById('breadcrumb-course'),
            breadcrumbCourseTitle: document.getElementById('breadcrumb-course-title'),
            breadcrumbModule: document.getElementById('breadcrumb-module'),
            breadcrumbModuleTitle: document.getElementById('breadcrumb-module-title'),
            sep1: document.getElementById('sep-1'),
            sep2: document.getElementById('sep-2'),
            
            // Theme
            themeToggle: document.getElementById('theme-toggle'),
            
            // Toast
            toastContainer: document.getElementById('toast-container'),
            
            // Modal
            modalOverlay: document.getElementById('modal-overlay'),
            modalContent: document.getElementById('modal-content'),
            modalClose: document.getElementById('modal-close')
        };
    },
    
    setupEventListeners() {
        // Retry button
        if (this.elements.retryBtn) {
            this.elements.retryBtn.addEventListener('click', () => App.init());
        }
        
        // CTA Button
        if (this.elements.ctaButton) {
            this.elements.ctaButton.addEventListener('click', () => this.handleCTAClick());
        }
        
        // Play overlay button
        if (this.elements.playOverlayBtn) {
            this.elements.playOverlayBtn.addEventListener('click', () => {
                if (AppState.currentView === 'module' && AppState.selectedLesson) {
                    this.playVideo(AppState.selectedLesson);
                }
            });
        }
        
        // Floating thumbnail click
        if (this.elements.floatingThumbnail) {
            this.elements.floatingThumbnail.addEventListener('click', () => {
                if (AppState.currentView === 'module' && AppState.selectedLesson) {
                    this.playVideo(AppState.selectedLesson);
                } else {
                    this.handleCTAClick();
                }
            });
        }
        
        // Video close button
        if (this.elements.videoCloseBtn) {
            this.elements.videoCloseBtn.addEventListener('click', () => this.closeVideo());
        }
        
        // Fullscreen button
        if (this.elements.btnFullscreen) {
            this.elements.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());
        }
        
        // Payment button
        if (this.elements.payRazorpay) {
            this.elements.payRazorpay.addEventListener('click', () => PaymentManager.processPayment());
        }
        
        // Breadcrumb
        if (this.elements.breadcrumbHome) {
            this.elements.breadcrumbHome.addEventListener('click', () => NavigationManager.goToHome());
        }
        if (this.elements.breadcrumbCourse) {
            this.elements.breadcrumbCourse.addEventListener('click', () => {
                NavigationManager.goToCourse(AppState.selectedCourse);
            });
        }
        
        // Theme toggle
        if (this.elements.themeToggle) {
            this.elements.themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        
        // Modal close
        if (this.elements.modalClose) {
            this.elements.modalClose.addEventListener('click', () => this.closeModal());
        }
        if (this.elements.modalOverlay) {
            this.elements.modalOverlay.addEventListener('click', (e) => {
                if (e.target === this.elements.modalOverlay) {
                    this.closeModal();
                }
            });
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (AppState.isVideoPlaying) {
                    this.closeVideo();
                } else if (this.elements.modalOverlay?.classList.contains('visible')) {
                    this.closeModal();
                } else {
                    NavigationManager.goBack();
                }
            }
        });
    },
    
    /* ============================================
       THEME MANAGEMENT
       ============================================ */
    loadTheme() {
        const savedTheme = localStorage.getItem(CONFIG.APP.STORAGE_KEYS.THEME) || CONFIG.APP.DEFAULT_THEME;
        this.setTheme(savedTheme);
    },
    
    setTheme(theme) {
        AppState.currentTheme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(CONFIG.APP.STORAGE_KEYS.THEME, theme);
    },
    
    toggleTheme() {
        const newTheme = AppState.currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
        this.showToast('info', 'Theme Changed', `Switched to ${newTheme} mode`);
    },
    
    /* ============================================
       LOADING STATES
       ============================================ */
    hideLoadingScreen() {
        if (this.elements.loadingScreen) {
            this.elements.loadingScreen.classList.add('fade-out');
            setTimeout(() => {
                this.elements.loadingScreen.classList.add('hidden');
            }, 500);
        }
        
        if (this.elements.app) {
            this.elements.app.classList.remove('hidden');
            setTimeout(() => {
                this.elements.app.classList.add('visible');
            }, 50);
        }
    },
    
    showError(message) {
        AppState.hasError = true;
        
        if (this.elements.errorMessage) {
            this.elements.errorMessage.textContent = message;
        }
        
        if (this.elements.loadingScreen) {
            this.elements.loadingScreen.classList.add('hidden');
        }
        
        if (this.elements.app) {
            this.elements.app.classList.add('hidden');
        }
        
        if (this.elements.errorState) {
            this.elements.errorState.classList.remove('hidden');
        }
    },
    
    hideDetailsSkeleton() {
        if (this.elements.skeletonLeft) {
            this.elements.skeletonLeft.classList.add('hidden');
        }
        if (this.elements.detailsActual) {
            this.elements.detailsActual.classList.remove('hidden');
        }
    },
    
    /* ============================================
       CTA BUTTON HANDLER
       ============================================ */
    handleCTAClick() {
        const { currentView, selectedCourse, selectedModule, selectedLesson } = AppState;
        
        switch (currentView) {
            case 'home':
                if (selectedCourse) {
                    NavigationManager.goToCourse(selectedCourse);
                }
                break;
                
            case 'course':
                if (selectedModule) {
                    if (DataHelpers.canAccessCourse(selectedCourse)) {
                        NavigationManager.goToModule(selectedModule);
                    } else {
                        this.scrollToPayment();
                        this.showToast('warning', 'Premium Content', 'Purchase this course to access');
                    }
                }
                break;
                
            case 'module':
                if (selectedLesson) {
                    this.playVideo(selectedLesson);
                }
                break;
        }
    },
    
    scrollToPayment() {
        if (this.elements.paymentSection) {
            this.elements.paymentSection.classList.remove('hidden');
            this.elements.paymentSection.scrollIntoView({ behavior: 'smooth' });
        }
    },
    
    /* ============================================
       CENTER THUMBNAIL UPDATE
       ============================================ */
    updateCenterThumbnail(item, type = 'course') {
        const thumbnailUrl = DataHelpers.getThumbnailUrl(item, type);
        
        if (this.elements.centerThumbnailImg) {
            // Fade out, change, fade in
            if (typeof gsap !== 'undefined') {
                gsap.to(this.elements.floatingThumbnail, {
                    opacity: 0,
                    scale: 0.95,
                    duration: 0.2,
                    onComplete: () => {
                        this.elements.centerThumbnailImg.src = thumbnailUrl;
                        this.elements.centerThumbnailImg.onerror = () => {
                            this.elements.centerThumbnailImg.src = Utils.generatePlaceholder(item.title);
                        };
                        
                        gsap.to(this.elements.floatingThumbnail, {
                            opacity: 1,
                            scale: 1,
                            duration: 0.3,
                            ease: 'back.out(1.7)'
                        });
                    }
                });
            } else {
                this.elements.centerThumbnailImg.src = thumbnailUrl;
                this.elements.centerThumbnailImg.onerror = () => {
                    this.elements.centerThumbnailImg.src = Utils.generatePlaceholder(item.title);
                };
            }
        }
        
        // Show/hide play button
        if (this.elements.playOverlayBtn) {
            if (type === 'lesson' && item.video_url) {
                this.elements.playOverlayBtn.classList.remove('hidden');
            } else {
                this.elements.playOverlayBtn.classList.add('hidden');
            }
        }
        
        // Update floating badges
        this.updateFloatingBadges(item, type);
    },
    
    updateFloatingBadges(item, type) {
        if (type === 'course') {
            const isFree = DataHelpers.isCourseFree(item);
            const modulesCount = DataHelpers.getModulesForCourse(item.id).length || item.total_modules;
            
            if (this.elements.badgeText1) {
                this.elements.badgeText1.textContent = isFree ? 'Free Course' : 'Premium';
            }
            if (this.elements.badgeText2) {
                this.elements.badgeText2.textContent = `${modulesCount} Modules`;
            }
        } else if (type === 'module') {
            const lessonsCount = DataHelpers.getLessonsForModule(item.id).length;
            
            if (this.elements.badgeText1) {
                this.elements.badgeText1.textContent = `${lessonsCount} Lessons`;
            }
            if (this.elements.badgeText2) {
                this.elements.badgeText2.textContent = DataHelpers.getTotalDurationForModule(item.id);
            }
        } else if (type === 'lesson') {
            if (this.elements.badgeText1) {
                this.elements.badgeText1.textContent = item.duration || 'Video';
            }
            if (this.elements.badgeText2) {
                this.elements.badgeText2.textContent = 'Click to Play';
            }
        }
    },
    
    /* ============================================
       DETAILS PANEL UPDATE
       ============================================ */
    updateDetailsPanel(data) {
        const { type, item } = data;
        
        // Badge
        const badges = {
            course: { icon: '📚', text: 'Course' },
            module: { icon: '📖', text: 'Module' },
            lesson: { icon: '🎬', text: 'Lesson' }
        };
        
        const badge = badges[type] || badges.course;
        if (this.elements.detailBadge) {
            this.elements.detailBadge.innerHTML = `
                <span class="badge-icon">${badge.icon}</span>
                <span class="badge-text">${badge.text}</span>
            `;
        }
        
        // Title
        if (this.elements.detailTitle) {
            this.elements.detailTitle.textContent = item.title || 'Untitled';
        }
        
        // Description
        if (this.elements.detailDescription) {
            this.elements.detailDescription.textContent = item.description || 'No description available.';
        }
        
        // Meta info
        this.updateMetaInfo(type, item);
        
        // Price
        this.updatePriceInfo(type, item);
        
        // CTA Button
        this.updateCTAButton(type, item);
        
        // Payment section
        this.updatePaymentSection(type, item);
        
        // Update center thumbnail
        this.updateCenterThumbnail(item, type);
        
        this.hideDetailsSkeleton();
    },
    
    updateMetaInfo(type, item) {
        const meta1El = this.elements.metaModules;
        const meta2El = this.elements.metaLessons;
        const meta3El = this.elements.metaDuration;
        
        const label1El = document.querySelector('.meta-item:nth-child(1) .meta-label');
        const label2El = document.querySelector('.meta-item:nth-child(2) .meta-label');
        const label3El = document.querySelector('.meta-item:nth-child(3) .meta-label');
        
        switch (type) {
            case 'course':
                const totalModules = DataHelpers.getModulesForCourse(item.id).length || item.total_modules || 0;
                const totalLessons = DataHelpers.getTotalLessonsForCourse(item.id);
                
                if (meta1El) meta1El.textContent = totalModules;
                if (meta2El) meta2El.textContent = totalLessons;
                if (meta3El) meta3El.textContent = totalLessons > 0 ? `~${totalLessons * 15}m` : '--';
                
                if (label1El) label1El.textContent = 'Modules';
                if (label2El) label2El.textContent = 'Lessons';
                if (label3El) label3El.textContent = 'Duration';
                break;
                
            case 'module':
                const lessons = DataHelpers.getLessonsForModule(item.id);
                
                if (meta1El) meta1El.textContent = lessons.length;
                if (meta2El) meta2El.textContent = DataHelpers.getTotalDurationForModule(item.id);
                if (meta3El) meta3El.textContent = '▶';
                
                if (label1El) label1El.textContent = 'Lessons';
                if (label2El) label2El.textContent = 'Duration';
                if (label3El) label3El.textContent = 'Play';
                break;
                
            case 'lesson':
                if (meta1El) meta1El.textContent = item.duration || '--';
                if (meta2El) meta2El.textContent = 'HD';
                if (meta3El) meta3El.textContent = '▶';
                
                if (label1El) label1El.textContent = 'Duration';
                if (label2El) label2El.textContent = 'Quality';
                if (label3El) label3El.textContent = 'Play';
                break;
        }
    },
    
    updatePriceInfo(type, item) {
        if (type !== 'course') {
            if (this.elements.detailPriceContainer) {
                this.elements.detailPriceContainer.classList.add('hidden');
            }
            return;
        }
        
        if (this.elements.detailPriceContainer) {
            this.elements.detailPriceContainer.classList.remove('hidden');
        }
        
        const isFree = DataHelpers.isCourseFree(item);
        const isPurchased = DataHelpers.isCoursePurchased(item.id);
        
        if (this.elements.detailPrice) {
            if (isPurchased) {
                this.elements.detailPrice.textContent = 'OWNED';
            } else {
                this.elements.detailPrice.textContent = Utils.formatPrice(item.price);
            }
        }
        
        if (this.elements.priceTag) {
            if (isPurchased) {
                this.elements.priceTag.textContent = '✓ PURCHASED';
                this.elements.priceTag.className = 'price-tag free';
            } else if (isFree) {
                this.elements.priceTag.textContent = 'FREE';
                this.elements.priceTag.className = 'price-tag free';
            } else {
                this.elements.priceTag.textContent = 'PREMIUM';
                this.elements.priceTag.className = 'price-tag paid';
            }
        }
    },
    
    updateCTAButton(type, item) {
        let text = 'Explore';
        let icon = '→';
        
        switch (type) {
            case 'course':
                text = 'View Modules';
                icon = '→';
                break;
            case 'module':
                if (DataHelpers.canAccessCourse(AppState.selectedCourse)) {
                    text = 'View Lessons';
                    icon = '→';
                } else {
                    text = 'Unlock Course';
                    icon = '🔒';
                }
                break;
            case 'lesson':
                text = 'Play Video';
                icon = '▶';
                break;
        }
        
        if (this.elements.ctaButton) {
            this.elements.ctaButton.innerHTML = `
                <span class="btn-text">${text}</span>
                <span class="btn-icon">${icon}</span>
            `;
        }
    },
    
    updatePaymentSection(type, item) {
        if (type !== 'course') {
            if (this.elements.paymentSection) {
                this.elements.paymentSection.classList.add('hidden');
            }
            return;
        }
        
        const isFree = DataHelpers.isCourseFree(item);
        const isPurchased = DataHelpers.isCoursePurchased(item.id);
        
        if (this.elements.paymentSection) {
            if (!isFree && !isPurchased) {
                this.elements.paymentSection.classList.remove('hidden');
            } else {
                this.elements.paymentSection.classList.add('hidden');
            }
        }
    },
    
    /* ============================================
       BREADCRUMB UPDATE
       ============================================ */
    updateBreadcrumb() {
        const { currentView, selectedCourse, selectedModule } = AppState;
        
        // Reset all
        [this.elements.breadcrumbCourse, this.elements.breadcrumbModule, 
         this.elements.sep1, this.elements.sep2].forEach(el => {
            if (el) el.classList.add('hidden');
        });
        
        [this.elements.breadcrumbHome, this.elements.breadcrumbCourse, 
         this.elements.breadcrumbModule].forEach(el => {
            if (el) el.classList.remove('active');
        });
        
        switch (currentView) {
            case 'home':
                if (this.elements.breadcrumbHome) {
                    this.elements.breadcrumbHome.classList.add('active');
                }
                break;
                
            case 'course':
                if (this.elements.breadcrumbCourse) {
                    this.elements.breadcrumbCourse.classList.remove('hidden');
                    this.elements.breadcrumbCourse.classList.add('active');
                }
                if (this.elements.sep1) {
                    this.elements.sep1.classList.remove('hidden');
                }
                if (this.elements.breadcrumbCourseTitle && selectedCourse) {
                    this.elements.breadcrumbCourseTitle.textContent = Utils.truncate(selectedCourse.title, 20);
                }
                break;
                
            case 'module':
                if (this.elements.breadcrumbCourse) {
                    this.elements.breadcrumbCourse.classList.remove('hidden');
                }
                if (this.elements.breadcrumbModule) {
                    this.elements.breadcrumbModule.classList.remove('hidden');
                    this.elements.breadcrumbModule.classList.add('active');
                }
                if (this.elements.sep1) {
                    this.elements.sep1.classList.remove('hidden');
                }
                if (this.elements.sep2) {
                    this.elements.sep2.classList.remove('hidden');
                }
                if (this.elements.breadcrumbCourseTitle && selectedCourse) {
                    this.elements.breadcrumbCourseTitle.textContent = Utils.truncate(selectedCourse.title, 15);
                }
                if (this.elements.breadcrumbModuleTitle && selectedModule) {
                    this.elements.breadcrumbModuleTitle.textContent = Utils.truncate(selectedModule.title, 15);
                }
                break;
        }
    },
    
    /* ============================================
       VIDEO PLAYER
       ============================================ */
    playVideo(lesson) {
        if (!lesson || !lesson.video_url) {
            this.showToast('error', 'Error', 'Video not available');
            return;
        }
        
        const embedUrl = Utils.getYouTubeEmbedUrl(lesson.video_url);
        
        if (!embedUrl) {
            this.showToast('error', 'Error', 'Invalid video URL');
            return;
        }
        
        AppState.isVideoPlaying = true;
        
        // Set iframe source
        if (this.elements.videoIframe) {
            this.elements.videoIframe.src = embedUrl;
        }
        
        // Set title
        if (this.elements.videoTitle) {
            this.elements.videoTitle.textContent = lesson.title;
        }
        
        // Show video container, hide thumbnail
        if (this.elements.thumbnailContainer) {
            this.elements.thumbnailContainer.classList.add('hidden');
        }
        if (this.elements.videoContainer) {
            this.elements.videoContainer.classList.remove('hidden');
        }
        if (this.elements.centerInstruction) {
            this.elements.centerInstruction.classList.add('hidden');
        }
        
        // Animate in
        if (typeof gsap !== 'undefined' && this.elements.videoContainer) {
            gsap.fromTo(this.elements.videoContainer,
                { opacity: 0, scale: 0.9 },
                { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)' }
            );
        }
        
        this.showToast('success', 'Now Playing', lesson.title);
    },
    
    closeVideo() {
        AppState.isVideoPlaying = false;
        
        // Stop video
        if (this.elements.videoIframe) {
            this.elements.videoIframe.src = '';
        }
        
        // Hide video container, show thumbnail
        if (this.elements.videoContainer) {
            this.elements.videoContainer.classList.add('hidden');
        }
        if (this.elements.thumbnailContainer) {
            this.elements.thumbnailContainer.classList.remove('hidden');
        }
        if (this.elements.centerInstruction) {
            this.elements.centerInstruction.classList.remove('hidden');
        }
        
        // Animate thumbnail back
        if (typeof gsap !== 'undefined' && this.elements.floatingThumbnail) {
            gsap.fromTo(this.elements.floatingThumbnail,
                { opacity: 0, scale: 0.9 },
                { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)' }
            );
        }
    },
    
    toggleFullscreen() {
        const videoWrapper = this.elements.videoContainer?.querySelector('.video-wrapper');
        
        if (!videoWrapper) return;
        
        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            videoWrapper.requestFullscreen().catch(err => {
                this.showToast('error', 'Fullscreen Error', err.message);
            });
        }
    },
    
    /* ============================================
       TOAST NOTIFICATIONS
       ============================================ */
    showToast(type, title, message) {
        const icons = {
            success: '✅',
            error: '❌',
            info: 'ℹ️',
            warning: '⚠️'
        };
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                ${message ? `<div class="toast-message">${message}</div>` : ''}
            </div>
            <button class="toast-close">×</button>
        `;
        
        toast.querySelector('.toast-close').addEventListener('click', () => {
            this.removeToast(toast);
        });
        
        if (this.elements.toastContainer) {
            this.elements.toastContainer.appendChild(toast);
        }
        
        setTimeout(() => {
            this.removeToast(toast);
        }, CONFIG.APP.TOAST_DURATION);
    },
    
    removeToast(toast) {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    },
    
    /* ============================================
       MODAL
       ============================================ */
    showModal(content) {
        if (this.elements.modalContent) {
            this.elements.modalContent.innerHTML = content;
        }
        if (this.elements.modalOverlay) {
            this.elements.modalOverlay.classList.remove('hidden');
            setTimeout(() => {
                this.elements.modalOverlay.classList.add('visible');
            }, 10);
        }
    },
    
    closeModal() {
        if (this.elements.modalOverlay) {
            this.elements.modalOverlay.classList.remove('visible');
            setTimeout(() => {
                this.elements.modalOverlay.classList.add('hidden');
                if (this.elements.modalContent) {
                    this.elements.modalContent.innerHTML = '';
                }
            }, 300);
        }
    }
};

/* ============================================
   NAVIGATION MANAGER
   ============================================ */
const NavigationManager = {
    goToHome() {
        AppState.previousView = AppState.currentView;
        AppState.currentView = 'home';
        AppState.selectedModule = null;
        AppState.selectedLesson = null;
        
        // Close video if playing
        UIManager.closeVideo();
        
        // Update wheel with courses
        if (AppState.wheel && AppState.courses.length > 0) {
            AppState.wheel.setItems(
                AppState.courses.map(c => ({
                    ...c,
                    thumbnail_url: DataHelpers.getThumbnailUrl(c, 'course')
                })),
                'All Courses'
            );
        }
        
        // Select first course
        if (AppState.courses.length > 0) {
            AppState.selectedCourse = AppState.courses[0];
            UIManager.updateDetailsPanel({
                type: 'course',
                item: AppState.selectedCourse
            });
        }
        
        UIManager.updateBreadcrumb();
        this.animateTransition();
    },
    
    goToCourse(course) {
        if (!course) return;
        
        AppState.previousView = AppState.currentView;
        AppState.currentView = 'course';
        AppState.selectedCourse = course;
        AppState.selectedModule = null;
        AppState.selectedLesson = null;
        
        UIManager.closeVideo();
        
        const modules = DataHelpers.getModulesForCourse(course.id);
        
        if (modules.length === 0) {
            UIManager.showToast('info', 'No Modules', 'This course has no modules yet');
            return;
        }
        
        // Update wheel with modules
        if (AppState.wheel) {
            AppState.wheel.setItems(
                modules.map(m => ({
                    ...m,
                    thumbnail_url: DataHelpers.getThumbnailUrl(m, 'module')
                })),
                `${Utils.truncate(course.title, 25)} - Modules`
            );
        }
        
        // Select first module
        AppState.selectedModule = modules[0];
        UIManager.updateDetailsPanel({
            type: 'module',
            item: modules[0]
        });
        
        UIManager.updateBreadcrumb();
        this.animateTransition();
    },
    
    goToModule(module) {
        if (!module) return;
        
        // Check access
        if (!DataHelpers.canAccessCourse(AppState.selectedCourse)) {
            UIManager.showToast('warning', 'Locked', 'Purchase this course to access lessons');
            UIManager.scrollToPayment();
            return;
        }
        
        AppState.previousView = AppState.currentView;
        AppState.currentView = 'module';
        AppState.selectedModule = module;
        AppState.selectedLesson = null;
        
        const lessons = DataHelpers.getLessonsForModule(module.id);
        
        if (lessons.length === 0) {
            UIManager.showToast('info', 'No Lessons', 'This module has no lessons yet');
            return;
        }
        
        // Update wheel with lessons
        if (AppState.wheel) {
            AppState.wheel.setItems(
                lessons.map(l => ({
                    ...l,
                    thumbnail_url: DataHelpers.getThumbnailUrl(l, 'lesson')
                })),
                `${Utils.truncate(module.title, 25)} - Lessons`
            );
        }
        
        // Select first lesson
        AppState.selectedLesson = lessons[0];
        UIManager.updateDetailsPanel({
            type: 'lesson',
            item: lessons[0]
        });
        
        UIManager.updateBreadcrumb();
        this.animateTransition();
    },
    
    goBack() {
        switch (AppState.currentView) {
            case 'module':
                this.goToCourse(AppState.selectedCourse);
                break;
            case 'course':
                this.goToHome();
                break;
        }
    },
    
    animateTransition() {
        if (typeof gsap === 'undefined') return;
        
        const panels = [UIManager.elements.panelLeft, UIManager.elements.panelRight];
        
        gsap.fromTo(panels,
            { opacity: 0.5, x: (i) => i === 0 ? -20 : 20 },
            { opacity: 1, x: 0, duration: 0.4, stagger: 0.1, ease: 'power2.out' }
        );
    }
};

/* ============================================
   PAYMENT MANAGER
   ============================================ */
const PaymentManager = {
    processPayment() {
        const course = AppState.selectedCourse;
        
        if (!course) {
            UIManager.showToast('error', 'Error', 'No course selected');
            return;
        }
        
        if (DataHelpers.isCourseFree(course)) {
            this.unlockCourse(course.id);
            return;
        }
        
        // Show demo payment modal
        UIManager.showModal(`
            <h2 style="font-size: 1.5rem; margin-bottom: 1rem;">💳 Payment Demo</h2>
            <p style="color: var(--color-text-secondary); margin-bottom: 1.5rem;">
                This is a demo payment flow. In production, integrate with Razorpay, Instamojo, or Cashfree.
            </p>
            <p style="font-size: 1.25rem; font-weight: 600; color: var(--color-accent-primary); margin-bottom: 1.5rem;">
                Amount: ${Utils.formatPrice(course.price)}
            </p>
            <button class="btn-cta" onclick="PaymentManager.simulatePayment('${course.id}')" style="width: 100%;">
                <span class="btn-text">Simulate Payment Success</span>
            </button>
        `);
    },
    
    simulatePayment(courseId) {
        UIManager.closeModal();
        UIManager.showToast('info', 'Processing...', 'Verifying payment');
        
        setTimeout(() => {
            this.handlePaymentSuccess(courseId);
        }, 1500);
    },
    
    handlePaymentSuccess(courseId) {
        this.unlockCourse(courseId);
        UIManager.showToast('success', 'Payment Successful! 🎉', 'You now have full access');
        
        // Refresh UI
        if (AppState.selectedCourse && AppState.selectedCourse.id === courseId) {
            UIManager.updateDetailsPanel({
                type: 'course',
                item: AppState.selectedCourse
            });
        }
    },
    
    unlockCourse(courseId) {
        if (!AppState.purchasedCourses.includes(String(courseId))) {
            AppState.purchasedCourses.push(String(courseId));
            localStorage.setItem(
                CONFIG.APP.STORAGE_KEYS.PURCHASED_COURSES,
                JSON.stringify(AppState.purchasedCourses)
            );
        }
    },
    
    loadPurchasedCourses() {
        try {
            const saved = localStorage.getItem(CONFIG.APP.STORAGE_KEYS.PURCHASED_COURSES);
            if (saved) {
                AppState.purchasedCourses = JSON.parse(saved);
            }
        } catch (e) {
            console.warn('Failed to load purchases:', e);
        }
    }
};

// Make PaymentManager globally accessible for modal button
window.PaymentManager = PaymentManager;

/* ============================================
   MAIN APPLICATION
   ============================================ */
const App = {
    async init() {
        console.log('🚀 Course Platform - Initializing...');
        
        try {
            // Initialize UI
            UIManager.init();
            
            // Load purchases
            PaymentManager.loadPurchasedCourses();
            
            // Initialize wheel
            AppState.wheel = new CircularWheel({
                onSelect: (item, index) => this.handleWheelSelect(item, index),
                onChange: (item, index) => this.handleWheelChange(item, index)
            });
            AppState.wheel.init();
            
            // Fetch data
            const data = await GoogleSheetsService.fetchAllData();
            
            // Store data
            AppState.courses = data.courses;
            AppState.modules = data.modules;
            AppState.lessons = data.lessons;
            
            if (AppState.courses.length === 0) {
                UIManager.showError('No courses found. Please check your Google Sheet.');
                return;
            }
            
            // Set initial view
            NavigationManager.goToHome();
            
            // Hide loading
            setTimeout(() => {
                UIManager.hideLoadingScreen();
                AppState.isLoading = false;
                UIManager.showToast('success', 'Welcome! 👋', `${AppState.courses.length} courses loaded`);
            }, 500);
            
            console.log('✅ Application initialized successfully');
            
        } catch (error) {
            console.error('❌ Initialization failed:', error);
            UIManager.showError(error.message || 'Failed to load. Please try again.');
        }
    },
    
    handleWheelSelect(item, index) {
        const { currentView } = AppState;
        
        switch (currentView) {
            case 'home':
                NavigationManager.goToCourse(item);
                break;
            case 'course':
                NavigationManager.goToModule(item);
                break;
            case 'module':
                UIManager.playVideo(item);
                break;
        }
    },
    
    handleWheelChange(item, index, previousIndex) {
        const { currentView } = AppState;
        
        let type = 'course';
        switch (currentView) {
            case 'home':
                type = 'course';
                AppState.selectedCourse = item;
                break;
            case 'course':
                type = 'module';
                AppState.selectedModule = item;
                break;
            case 'module':
                type = 'lesson';
                AppState.selectedLesson = item;
                break;
        }
        
        UIManager.updateDetailsPanel({ type, item });
    }
};

/* ============================================
   INITIALIZE ON DOM READY
   ============================================ */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}

/* ============================================
   EXPORT FOR DEBUGGING
   ============================================ */
window.CoursePlatform = {
    App,
    AppState,
    UIManager,
    NavigationManager,
    PaymentManager,
    DataHelpers,
    GoogleSheetsService,
    Utils,
    CONFIG
};