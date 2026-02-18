/* ============================================
   CIRCULAR WHEEL SELECTOR
   With Drag, Scroll, Inertia & Mobile Support
   ============================================ */

class CircularWheel {
    constructor(options = {}) {
        // === Configuration ===
        this.config = {
            container: options.container || '#wheel-wrapper',
            wheel: options.wheel || '#wheel',
            itemClass: options.itemClass || 'wheel-item',
            radius: options.radius || 110,
            itemSize: options.itemSize || 70,
            rotationSpeed: options.rotationSpeed || 0.3,
            inertiaDamping: options.inertiaDamping || 0.92,
            minVelocity: options.minVelocity || 0.001,
            scrollSensitivity: options.scrollSensitivity || 0.003,
            dragSensitivity: options.dragSensitivity || 0.008,
            mobileBreakpoint: options.mobileBreakpoint || 992
        };

        // === State ===
        this.state = {
            items: [],
            currentIndex: 0,
            rotation: 0,
            targetRotation: 0,
            velocity: 0,
            isDragging: false,
            isAnimating: false,
            startX: 0,
            startY: 0,
            lastX: 0,
            lastY: 0,
            lastTime: 0,
            isMobile: false,
            itemAngle: 0,
            isInitialized: false
        };

        // === DOM Elements ===
        this.containerEl = null;
        this.wheelEl = null;
        this.dotsContainer = null;
        this.prevBtn = null;
        this.nextBtn = null;
        this.titleEl = null;
        this.countEl = null;

        // === Callbacks ===
        this.onSelect = options.onSelect || null;
        this.onHover = options.onHover || null;
        this.onChange = options.onChange || null;

        // === Bind Methods ===
        this.handleMouseDown = this.handleMouseDown.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleMouseUp = this.handleMouseUp.bind(this);
        this.handleWheel = this.handleWheel.bind(this);
        this.handleTouchStart = this.handleTouchStart.bind(this);
        this.handleTouchMove = this.handleTouchMove.bind(this);
        this.handleTouchEnd = this.handleTouchEnd.bind(this);
        this.handleResize = this.handleResize.bind(this);
        this.updateLoop = this.updateLoop.bind(this);
    }

    /* ============================================
       INITIALIZATION
       ============================================ */
    init() {
        this.containerEl = document.querySelector(this.config.container);
        this.wheelEl = document.querySelector(this.config.wheel);
        this.dotsContainer = document.getElementById('wheel-dots');
        this.prevBtn = document.getElementById('wheel-prev');
        this.nextBtn = document.getElementById('wheel-next');
        this.titleEl = document.getElementById('wheel-title');
        this.countEl = document.getElementById('wheel-count');

        if (!this.containerEl || !this.wheelEl) {
            console.error('CircularWheel: Container or wheel element not found');
            return false;
        }

        this.checkMobile();
        this.setupEventListeners();
        this.startAnimationLoop();

        this.state.isInitialized = true;
        console.log('CircularWheel: Initialized');
        return true;
    }

    /* ============================================
       EVENT LISTENERS
       ============================================ */
    setupEventListeners() {
        // Mouse events
        this.containerEl.addEventListener('mousedown', this.handleMouseDown);
        document.addEventListener('mousemove', this.handleMouseMove);
        document.addEventListener('mouseup', this.handleMouseUp);

        // Touch events
        this.containerEl.addEventListener('touchstart', this.handleTouchStart, { passive: false });
        document.addEventListener('touchmove', this.handleTouchMove, { passive: false });
        document.addEventListener('touchend', this.handleTouchEnd);

        // Wheel/scroll
        this.containerEl.addEventListener('wheel', this.handleWheel, { passive: false });

        // Resize
        window.addEventListener('resize', this.handleResize);

        // Navigation buttons
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prev());
        }
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.next());
        }

        // Keyboard
        document.addEventListener('keydown', (e) => {
            if (!this.state.isInitialized) return;
            
            if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault();
                this.prev();
            } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault();
                this.next();
            } else if (e.key === 'Enter') {
                this.selectCurrent();
            }
        });
    }

    /* ============================================
       MOBILE DETECTION
       ============================================ */
    checkMobile() {
        const wasMobile = this.state.isMobile;
        this.state.isMobile = window.innerWidth <= this.config.mobileBreakpoint;

        if (wasMobile !== this.state.isMobile && this.state.items.length > 0) {
            this.renderItems();
        }
    }

    handleResize() {
        this.checkMobile();
        
        if (this.containerEl && !this.state.isMobile) {
            const size = Math.min(
                this.containerEl.clientWidth,
                this.containerEl.clientHeight
            );
            this.config.radius = Math.max(80, (size / 2) - this.config.itemSize - 10);
        }

        if (this.state.isInitialized && this.state.items.length > 0) {
            this.positionItems();
        }
    }

    /* ============================================
       DATA MANAGEMENT
       ============================================ */
    setItems(items, title = 'Items', animate = true) {
        if (!Array.isArray(items)) {
            console.error('CircularWheel: Items must be an array');
            return;
        }

        const hadItems = this.state.items.length > 0;
        
        if (hadItems && animate && typeof gsap !== 'undefined') {
            this.animateOut(() => {
                this._setItemsInternal(items, title);
                this.animateIn();
            });
        } else {
            this._setItemsInternal(items, title);
            if (animate && typeof gsap !== 'undefined') {
                this.animateIn();
            }
        }
    }

    _setItemsInternal(items, title) {
        this.state.items = items;
        this.state.currentIndex = 0;
        this.state.rotation = 0;
        this.state.targetRotation = 0;
        this.updateTitle(title);
        this.renderItems();
    }

    updateTitle(title) {
        if (this.titleEl) {
            this.titleEl.textContent = title;
        }
        if (this.countEl) {
            this.countEl.textContent = `${this.state.items.length} item${this.state.items.length !== 1 ? 's' : ''}`;
        }
    }

    /* ============================================
       RENDERING
       ============================================ */
    renderItems() {
        if (!this.wheelEl) return;

        this.wheelEl.innerHTML = '';

        const itemCount = this.state.items.length;
        if (itemCount === 0) {
            this.renderEmptyState();
            return;
        }

        this.state.itemAngle = (2 * Math.PI) / itemCount;

        this.state.items.forEach((item, index) => {
            const element = this.createItemElement(item, index);
            this.wheelEl.appendChild(element);
        });

        this.positionItems();
        this.renderDots();
        this.hideSkeleton();
    }

    createItemElement(item, index) {
        const element = document.createElement('div');
        element.className = this.config.itemClass;
        element.dataset.index = index;
        element.dataset.id = item.id;

        // Create thumbnail with fallback
        const img = document.createElement('img');
        img.src = this.getThumbnailUrl(item);
        img.alt = item.title || `Item ${index + 1}`;
        img.loading = 'lazy';
        img.crossOrigin = 'anonymous';
        
        // Fallback on error
        img.onerror = () => {
            img.src = this.generatePlaceholder(item.title || 'Course');
        };

        // Create label
        const label = document.createElement('span');
        label.className = 'wheel-item-label';
        label.textContent = this.truncateText(item.title || `Item ${index + 1}`, 15);

        element.appendChild(img);
        element.appendChild(label);

        // Events
        element.addEventListener('click', (e) => this.handleItemClick(e, index));
        element.addEventListener('mouseenter', () => this.handleItemHover(index));

        return element;
    }

    getThumbnailUrl(item) {
        // Priority: thumbnail_url > thumbnail > video thumbnail > placeholder
        if (item.thumbnail_url && item.thumbnail_url.trim() !== '') {
            return item.thumbnail_url;
        }
        if (item.thumbnail && item.thumbnail.trim() !== '') {
            return item.thumbnail;
        }
        // Extract YouTube thumbnail if video_url exists
        if (item.video_url) {
            const videoId = this.extractYouTubeId(item.video_url);
            if (videoId) {
                return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
            }
        }
        return this.generatePlaceholder(item.title || 'Course');
    }

    extractYouTubeId(url) {
        if (!url) return null;
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/,
            /^([a-zA-Z0-9_-]{11})$/
        ];
        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match) return match[1];
        }
        return null;
    }

    generatePlaceholder(text) {
        const colors = ['6366f1', '8b5cf6', 'ec4899', '22d3ee', '10b981'];
        const color = colors[Math.abs(text.charCodeAt(0)) % colors.length];
        const initials = text.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=${color}&color=fff&size=150&bold=true`;
    }

    truncateText(text, maxLength) {
        if (!text) return '';
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    }

    positionItems() {
        const items = this.wheelEl.querySelectorAll(`.${this.config.itemClass}`);
        
        if (this.state.isMobile) {
            this.positionItemsHorizontal(items);
        } else {
            this.positionItemsCircular(items);
        }
    }

    positionItemsCircular(items) {
        const centerX = this.containerEl.clientWidth / 2;
        const centerY = this.containerEl.clientHeight / 2;
        const radius = this.config.radius;
        const itemSize = this.config.itemSize;

        items.forEach((item, index) => {
            const angle = (index * this.state.itemAngle) + this.state.rotation - (Math.PI / 2);
            
            const x = centerX + Math.cos(angle) * radius - (itemSize / 2);
            const y = centerY + Math.sin(angle) * radius - (itemSize / 2);

            // Scale based on position (top items larger)
            const normalizedY = (Math.sin(angle) + 1) / 2;
            const scale = 0.7 + (1 - normalizedY) * 0.3;
            const opacity = 0.5 + (1 - normalizedY) * 0.5;
            const zIndex = Math.round((1 - normalizedY) * 10);

            item.style.cssText = `
                position: absolute;
                width: ${itemSize}px;
                height: ${itemSize}px;
                left: ${x}px;
                top: ${y}px;
                transform: scale(${scale});
                opacity: ${opacity};
                z-index: ${zIndex};
            `;

            if (index === this.state.currentIndex) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    positionItemsHorizontal(items) {
        this.wheelEl.style.cssText = `
            display: flex;
            flex-direction: row;
            gap: 12px;
            padding: 16px;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
        `;

        items.forEach((item, index) => {
            item.style.cssText = `
                position: relative;
                flex-shrink: 0;
                scroll-snap-align: center;
                width: 80px;
                height: 80px;
                opacity: 1;
                transform: none;
            `;

            if (index === this.state.currentIndex) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        this.scrollToActiveHorizontal();
    }

    scrollToActiveHorizontal() {
        if (!this.state.isMobile) return;
        const activeItem = this.wheelEl.querySelector(`.${this.config.itemClass}.active`);
        if (activeItem) {
            activeItem.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    }

    renderDots() {
        if (!this.dotsContainer) return;

        this.dotsContainer.innerHTML = '';
        const maxDots = 7;
        const itemCount = this.state.items.length;

        if (itemCount <= maxDots) {
            this.state.items.forEach((_, index) => {
                const dot = document.createElement('button');
                dot.className = `wheel-dot${index === this.state.currentIndex ? ' active' : ''}`;
                dot.setAttribute('aria-label', `Go to item ${index + 1}`);
                dot.addEventListener('click', () => this.goToIndex(index));
                this.dotsContainer.appendChild(dot);
            });
        } else {
            const info = document.createElement('span');
            info.textContent = `${this.state.currentIndex + 1} / ${itemCount}`;
            info.style.cssText = 'font-size: 0.75rem; color: var(--color-text-secondary);';
            this.dotsContainer.appendChild(info);
        }
    }

    renderEmptyState() {
        this.wheelEl.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 200px; color: var(--color-text-tertiary);">
                <div style="font-size: 3rem; margin-bottom: 1rem;">📭</div>
                <p>No items to display</p>
            </div>
        `;
        if (this.dotsContainer) this.dotsContainer.innerHTML = '';
    }

    hideSkeleton() {
        const skeleton = document.getElementById('wheel-skeleton');
        if (skeleton) skeleton.classList.add('hidden');
    }

    showSkeleton() {
        const skeleton = document.getElementById('wheel-skeleton');
        if (skeleton) skeleton.classList.remove('hidden');
    }

    /* ============================================
       MOUSE EVENTS
       ============================================ */
    handleMouseDown(e) {
        if (this.state.isMobile) return;
        if (e.target.closest('button')) return;

        this.state.isDragging = true;
        this.state.startX = e.clientX;
        this.state.startY = e.clientY;
        this.state.lastX = e.clientX;
        this.state.lastY = e.clientY;
        this.state.lastTime = Date.now();
        this.state.velocity = 0;

        this.containerEl.style.cursor = 'grabbing';
        e.preventDefault();
    }

    handleMouseMove(e) {
        if (!this.state.isDragging || this.state.isMobile) return;

        const deltaX = e.clientX - this.state.lastX;
        const deltaY = e.clientY - this.state.lastY;
        const currentTime = Date.now();
        const deltaTime = currentTime - this.state.lastTime;

        const movement = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const direction = deltaY > 0 ? 1 : -1;
        const rotationDelta = movement * this.config.dragSensitivity * direction;

        this.state.rotation += rotationDelta;
        this.state.targetRotation = this.state.rotation;

        if (deltaTime > 0) {
            this.state.velocity = rotationDelta / deltaTime * 16;
        }

        this.state.lastX = e.clientX;
        this.state.lastY = e.clientY;
        this.state.lastTime = currentTime;

        this.positionItems();
        e.preventDefault();
    }

    handleMouseUp(e) {
        if (!this.state.isDragging) return;

        this.state.isDragging = false;
        this.containerEl.style.cursor = 'grab';

        const totalMovement = Math.sqrt(
            Math.pow(e.clientX - this.state.startX, 2) +
            Math.pow(e.clientY - this.state.startY, 2)
        );

        if (totalMovement < 5) {
            this.state.velocity = 0;
        }

        if (Math.abs(this.state.velocity) > this.config.minVelocity) {
            this.applyInertia();
        } else {
            this.snapToNearest();
        }
    }

    /* ============================================
       TOUCH EVENTS
       ============================================ */
    handleTouchStart(e) {
        if (this.state.isMobile) return;
        if (e.touches.length !== 1) return;

        const touch = e.touches[0];
        this.state.isDragging = true;
        this.state.startX = touch.clientX;
        this.state.startY = touch.clientY;
        this.state.lastX = touch.clientX;
        this.state.lastY = touch.clientY;
        this.state.lastTime = Date.now();
        this.state.velocity = 0;
    }

    handleTouchMove(e) {
        if (!this.state.isDragging || this.state.isMobile) return;
        if (e.touches.length !== 1) return;

        const touch = e.touches[0];
        const deltaX = touch.clientX - this.state.lastX;
        const deltaY = touch.clientY - this.state.lastY;
        const currentTime = Date.now();
        const deltaTime = currentTime - this.state.lastTime;

        const movement = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const direction = deltaY > 0 ? 1 : -1;
        const rotationDelta = movement * this.config.dragSensitivity * direction;

        this.state.rotation += rotationDelta;
        this.state.targetRotation = this.state.rotation;

        if (deltaTime > 0) {
            this.state.velocity = rotationDelta / deltaTime * 16;
        }

        this.state.lastX = touch.clientX;
        this.state.lastY = touch.clientY;
        this.state.lastTime = currentTime;

        this.positionItems();
        e.preventDefault();
    }

    handleTouchEnd() {
        if (!this.state.isDragging) return;

        this.state.isDragging = false;

        if (Math.abs(this.state.velocity) > this.config.minVelocity) {
            this.applyInertia();
        } else {
            this.snapToNearest();
        }
    }

    /* ============================================
       WHEEL/SCROLL
       ============================================ */
    handleWheel(e) {
        if (this.state.isMobile) return;
        e.preventDefault();

        const delta = e.deltaY * this.config.scrollSensitivity;
        this.state.rotation += delta;
        this.state.targetRotation = this.state.rotation;
        this.state.velocity = delta * 0.5;

        clearTimeout(this.scrollTimeout);
        this.scrollTimeout = setTimeout(() => {
            this.snapToNearest();
        }, 150);

        this.positionItems();
    }

    /* ============================================
       ITEM EVENTS
       ============================================ */
    handleItemClick(e, index) {
        const totalMovement = Math.sqrt(
            Math.pow(e.clientX - this.state.startX, 2) +
            Math.pow(e.clientY - this.state.startY, 2)
        );

        if (totalMovement > 5 && !this.state.isMobile) {
            return;
        }

        if (index === this.state.currentIndex) {
            this.selectCurrent();
        } else {
            this.goToIndex(index);
        }
    }

    handleItemHover(index) {
        if (this.onHover && !this.state.isMobile) {
            this.onHover(this.state.items[index], index);
        }
    }

    /* ============================================
       NAVIGATION
       ============================================ */
    next() {
        const nextIndex = (this.state.currentIndex + 1) % this.state.items.length;
        this.goToIndex(nextIndex);
    }

    prev() {
        const prevIndex = (this.state.currentIndex - 1 + this.state.items.length) % this.state.items.length;
        this.goToIndex(prevIndex);
    }

    goToIndex(index, animate = true) {
        if (index < 0 || index >= this.state.items.length) return;
        if (index === this.state.currentIndex && this.state.items.length > 1) return;

        const previousIndex = this.state.currentIndex;
        this.state.currentIndex = index;

        if (this.state.isMobile) {
            this.updateActiveState();
            this.scrollToActiveHorizontal();
        } else {
            const targetAngle = -(index * this.state.itemAngle);
            
            if (animate && typeof gsap !== 'undefined') {
                this.state.isAnimating = true;
                
                gsap.to(this.state, {
                    rotation: targetAngle,
                    duration: 0.5,
                    ease: 'power2.out',
                    onUpdate: () => this.positionItems(),
                    onComplete: () => {
                        this.state.isAnimating = false;
                        this.state.targetRotation = this.state.rotation;
                    }
                });
            } else {
                this.state.rotation = targetAngle;
                this.state.targetRotation = targetAngle;
                this.positionItems();
            }
        }

        this.renderDots();

        if (this.onChange) {
            this.onChange(this.state.items[index], index, previousIndex);
        }
    }

    updateActiveState() {
        const items = this.wheelEl.querySelectorAll(`.${this.config.itemClass}`);
        items.forEach((item, index) => {
            if (index === this.state.currentIndex) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    selectCurrent() {
        if (this.state.items.length === 0) return;

        const currentItem = this.state.items[this.state.currentIndex];
        this.pulseActiveItem();

        if (this.onSelect) {
            this.onSelect(currentItem, this.state.currentIndex);
        }
    }

    /* ============================================
       PHYSICS
       ============================================ */
    applyInertia() {
        if (this.state.isMobile) return;

        const animate = () => {
            if (Math.abs(this.state.velocity) < this.config.minVelocity) {
                this.snapToNearest();
                return;
            }

            this.state.rotation += this.state.velocity;
            this.state.velocity *= this.config.inertiaDamping;

            this.positionItems();
            requestAnimationFrame(animate);
        };

        animate();
    }

    snapToNearest() {
        if (this.state.isMobile || this.state.items.length === 0) return;

        let normalizedRotation = this.state.rotation % (Math.PI * 2);
        if (normalizedRotation > 0) normalizedRotation -= Math.PI * 2;

        let nearestIndex = 0;
        let smallestDiff = Infinity;

        for (let i = 0; i < this.state.items.length; i++) {
            const itemAngle = -(i * this.state.itemAngle);
            const diff = Math.abs(normalizedRotation - itemAngle);
            const altDiff = Math.abs(normalizedRotation - itemAngle + Math.PI * 2);
            const altDiff2 = Math.abs(normalizedRotation - itemAngle - Math.PI * 2);
            const minDiff = Math.min(diff, altDiff, altDiff2);

            if (minDiff < smallestDiff) {
                smallestDiff = minDiff;
                nearestIndex = i;
            }
        }

        this.goToIndex(nearestIndex);
    }

    startAnimationLoop() {
        this.updateLoop();
    }

    updateLoop() {
        requestAnimationFrame(this.updateLoop);

        if (!this.state.isDragging && !this.state.isAnimating && !this.state.isMobile) {
            const diff = this.state.targetRotation - this.state.rotation;
            if (Math.abs(diff) > 0.001) {
                this.state.rotation += diff * 0.1;
                this.positionItems();
            }
        }
    }

    /* ============================================
       ANIMATIONS
       ============================================ */
    animateIn() {
        if (typeof gsap === 'undefined') return;

        const items = this.wheelEl.querySelectorAll(`.${this.config.itemClass}`);
        
        gsap.fromTo(items,
            { scale: 0, opacity: 0 },
            {
                scale: 1,
                opacity: 1,
                duration: 0.4,
                stagger: 0.05,
                ease: 'back.out(1.7)',
                onComplete: () => this.positionItems()
            }
        );
    }

    animateOut(callback) {
        if (typeof gsap === 'undefined') {
            if (callback) callback();
            return;
        }

        const items = this.wheelEl.querySelectorAll(`.${this.config.itemClass}`);
        
        gsap.to(items, {
            scale: 0,
            opacity: 0,
            duration: 0.25,
            stagger: 0.02,
            ease: 'back.in(1.7)',
            onComplete: callback
        });
    }

    pulseActiveItem() {
        if (typeof gsap === 'undefined') return;

        const activeItem = this.wheelEl.querySelector(`.${this.config.itemClass}.active`);
        if (!activeItem) return;

        gsap.to(activeItem, {
            scale: 1.2,
            duration: 0.15,
            ease: 'power2.out',
            yoyo: true,
            repeat: 1
        });
    }

    /* ============================================
       PUBLIC API
       ============================================ */
    getCurrentItem() {
        return this.state.items[this.state.currentIndex] || null;
    }

    getCurrentIndex() {
        return this.state.currentIndex;
    }

    getItems() {
        return this.state.items;
    }

    destroy() {
        clearTimeout(this.scrollTimeout);
        
        if (this.containerEl) {
            this.containerEl.removeEventListener('mousedown', this.handleMouseDown);
            this.containerEl.removeEventListener('touchstart', this.handleTouchStart);
            this.containerEl.removeEventListener('wheel', this.handleWheel);
        }

        document.removeEventListener('mousemove', this.handleMouseMove);
        document.removeEventListener('mouseup', this.handleMouseUp);
        document.removeEventListener('touchmove', this.handleTouchMove);
        document.removeEventListener('touchend', this.handleTouchEnd);
        window.removeEventListener('resize', this.handleResize);

        if (this.wheelEl) this.wheelEl.innerHTML = '';
        if (this.dotsContainer) this.dotsContainer.innerHTML = '';

        this.state.isInitialized = false;
        console.log('CircularWheel: Destroyed');
    }
}

// Export
window.CircularWheel = CircularWheel;