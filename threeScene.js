/* ============================================
   THREE.JS 3D FLOATING CARD
   Premium WebGL Scene with Parallax Effects
   ============================================ */

class ThreeScene {
    constructor() {
        // === Configuration ===
        this.config = {
            card: {
                width: 3.0,
                height: 3.75,
                depth: 0.12,
                cornerRadius: 0.15
            },
            camera: {
                fov: 50,
                near: 0.1,
                far: 100,
                position: { x: 0, y: 0, z: 6 }
            },
            animation: {
                floatSpeed: 1.5,
                floatAmplitude: 0.12,
                rotationAmplitude: 0.03,
                parallaxStrength: 0.15,
                smoothing: 0.08
            },
            lights: {
                ambient: { color: 0x404060, intensity: 0.5 },
                main: { color: 0x6366f1, intensity: 1.2 },
                accent: { color: 0xec4899, intensity: 0.8 },
                rim: { color: 0x22d3ee, intensity: 0.6 }
            }
        };

        // === State ===
        this.state = {
            isInitialized: false,
            isAnimating: true,
            isVisible: true,
            mouseX: 0,
            mouseY: 0,
            targetRotationX: 0,
            targetRotationY: 0,
            currentRotationX: 0,
            currentRotationY: 0,
            currentTextureUrl: null,
            isTransitioning: false
        };

        // === Three.js Objects ===
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.card = null;
        this.cardGroup = null;
        this.glowMesh = null;
        this.particles = null;
        this.lights = {};
        this.textureLoader = null;
        this.clock = null;
        this.raycaster = null;
        this.mouse = null;

        // === DOM ===
        this.container = null;
        this.canvas = null;

        // === Bind Methods ===
        this.animate = this.animate.bind(this);
        this.onResize = this.onResize.bind(this);
        this.onMouseMove = this.onMouseMove.bind(this);
        this.onMouseLeave = this.onMouseLeave.bind(this);
    }

    /* ============================================
       INITIALIZATION
       ============================================ */
    init(containerId = 'canvas-container', canvasId = 'three-canvas') {
        this.container = document.getElementById(containerId);
        this.canvas = document.getElementById(canvasId);

        if (!this.container || !this.canvas) {
            console.warn('ThreeScene: Container or canvas not found');
            return false;
        }

        // Check WebGL support
        if (!this.checkWebGLSupport()) {
            console.warn('ThreeScene: WebGL not supported');
            return false;
        }

        try {
            this.setupScene();
            this.setupCamera();
            this.setupRenderer();
            this.setupLights();
            this.setupCard();
            this.setupGlow();
            this.setupParticles();
            this.setupEventListeners();

            this.clock = new THREE.Clock();
            this.textureLoader = new THREE.TextureLoader();
            this.textureLoader.crossOrigin = 'anonymous';
            
            this.raycaster = new THREE.Raycaster();
            this.mouse = new THREE.Vector2();

            this.state.isInitialized = true;
            this.animate();

            console.log('ThreeScene: Initialized successfully');
            return true;
        } catch (error) {
            console.error('ThreeScene: Initialization failed', error);
            return false;
        }
    }

    checkWebGLSupport() {
        try {
            const canvas = document.createElement('canvas');
            return !!(window.WebGLRenderingContext && 
                (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
        } catch (e) {
            return false;
        }
    }

    /* ============================================
       SCENE SETUP
       ============================================ */
    setupScene() {
        this.scene = new THREE.Scene();
        // Transparent background
        this.scene.background = null;
    }

    /* ============================================
       CAMERA SETUP
       ============================================ */
    setupCamera() {
        const { fov, near, far, position } = this.config.camera;
        const aspect = this.container.clientWidth / this.container.clientHeight;

        this.camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
        this.camera.position.set(position.x, position.y, position.z);
        this.camera.lookAt(0, 0, 0);
    }

    /* ============================================
       RENDERER SETUP
       ============================================ */
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });

        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);
        
        // Enable shadows
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // Tone mapping
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
    }

    /* ============================================
       LIGHTING SETUP
       ============================================ */
    setupLights() {
        const { ambient, main, accent, rim } = this.config.lights;

        // Ambient light
        this.lights.ambient = new THREE.AmbientLight(ambient.color, ambient.intensity);
        this.scene.add(this.lights.ambient);

        // Main point light (purple)
        this.lights.main = new THREE.PointLight(main.color, main.intensity, 15);
        this.lights.main.position.set(3, 3, 4);
        this.lights.main.castShadow = true;
        this.lights.main.shadow.mapSize.width = 512;
        this.lights.main.shadow.mapSize.height = 512;
        this.scene.add(this.lights.main);

        // Accent light (pink)
        this.lights.accent = new THREE.PointLight(accent.color, accent.intensity, 12);
        this.lights.accent.position.set(-3, -2, 3);
        this.scene.add(this.lights.accent);

        // Rim light (cyan)
        this.lights.rim = new THREE.PointLight(rim.color, rim.intensity, 10);
        this.lights.rim.position.set(0, 0, -3);
        this.scene.add(this.lights.rim);

        // Top light
        this.lights.top = new THREE.DirectionalLight(0xffffff, 0.3);
        this.lights.top.position.set(0, 5, 2);
        this.scene.add(this.lights.top);
    }

    /* ============================================
       3D CARD CREATION
       ============================================ */
    setupCard() {
        const { width, height, depth, cornerRadius } = this.config.card;

        // Create group for card and effects
        this.cardGroup = new THREE.Group();

        // Create rounded rectangle shape
        const shape = this.createRoundedRectShape(width, height, cornerRadius);

        // Extrude to 3D
        const extrudeSettings = {
            depth: depth,
            bevelEnabled: true,
            bevelThickness: 0.02,
            bevelSize: 0.02,
            bevelSegments: 3,
            curveSegments: 12
        };

        const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        geometry.center();

        // Create materials
        // Front face material (will have texture)
        this.cardFrontMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            metalness: 0.1,
            roughness: 0.4,
            side: THREE.FrontSide
        });

        // Side material (glossy dark)
        this.cardSideMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a2e,
            metalness: 0.8,
            roughness: 0.2,
            side: THREE.FrontSide
        });

        // Back material
        this.cardBackMaterial = new THREE.MeshStandardMaterial({
            color: 0x12121a,
            metalness: 0.5,
            roughness: 0.5,
            side: THREE.BackSide
        });

        // Create mesh with material array
        this.card = new THREE.Mesh(geometry, [
            this.cardFrontMaterial,
            this.cardSideMaterial
        ]);

        this.card.castShadow = true;
        this.card.receiveShadow = true;

        // Add card to group
        this.cardGroup.add(this.card);

        // Create reflection/floor
        this.createReflection();

        // Add to scene
        this.scene.add(this.cardGroup);
    }

    createRoundedRectShape(width, height, radius) {
        const shape = new THREE.Shape();
        const x = -width / 2;
        const y = -height / 2;

        shape.moveTo(x + radius, y);
        shape.lineTo(x + width - radius, y);
        shape.quadraticCurveTo(x + width, y, x + width, y + radius);
        shape.lineTo(x + width, y + height - radius);
        shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        shape.lineTo(x + radius, y + height);
        shape.quadraticCurveTo(x, y + height, x, y + height - radius);
        shape.lineTo(x, y + radius);
        shape.quadraticCurveTo(x, y, x + radius, y);

        return shape;
    }

    createReflection() {
        const { width, height } = this.config.card;

        // Create reflection plane
        const reflectionGeometry = new THREE.PlaneGeometry(width * 1.5, height * 0.6);
        const reflectionMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.08,
            side: THREE.DoubleSide
        });

        this.reflection = new THREE.Mesh(reflectionGeometry, reflectionMaterial);
        this.reflection.position.y = -height * 0.55;
        this.reflection.position.z = -0.1;
        this.reflection.rotation.x = -Math.PI * 0.15;
        this.reflection.scale.y = -0.4;

        this.cardGroup.add(this.reflection);
    }

    /* ============================================
       GLOW EFFECT
       ============================================ */
    setupGlow() {
        const { width, height } = this.config.card;

        // Create glow plane behind card
        const glowGeometry = new THREE.PlaneGeometry(width * 1.8, height * 1.8);

        // Custom shader material for animated glow
        const glowMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                color1: { value: new THREE.Color(0x6366f1) },
                color2: { value: new THREE.Color(0xec4899) },
                color3: { value: new THREE.Color(0x22d3ee) },
                opacity: { value: 0.4 }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 color1;
                uniform vec3 color2;
                uniform vec3 color3;
                uniform float opacity;
                varying vec2 vUv;
                
                void main() {
                    vec2 center = vec2(0.5, 0.5);
                    float dist = distance(vUv, center);
                    
                    // Animated color mix
                    float t = time * 0.5;
                    vec3 color = mix(color1, color2, sin(t + vUv.x * 3.14159) * 0.5 + 0.5);
                    color = mix(color, color3, sin(t * 0.7 + vUv.y * 3.14159) * 0.3 + 0.3);
                    
                    // Radial falloff
                    float alpha = smoothstep(0.7, 0.0, dist) * opacity;
                    
                    // Pulse effect
                    alpha *= 0.8 + sin(time * 2.0) * 0.2;
                    
                    gl_FragColor = vec4(color, alpha);
                }
            `,
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });

        this.glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        this.glowMesh.position.z = -0.3;
        this.cardGroup.add(this.glowMesh);
    }

    /* ============================================
       PARTICLE SYSTEM
       ============================================ */
    setupParticles() {
        const particleCount = 80;
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        const randoms = new Float32Array(particleCount);

        const colorOptions = [
            new THREE.Color(0x6366f1),
            new THREE.Color(0x8b5cf6),
            new THREE.Color(0xec4899),
            new THREE.Color(0x22d3ee)
        ];

        for (let i = 0; i < particleCount; i++) {
            // Random positions in a sphere
            const radius = 4 + Math.random() * 6;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;

            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = (radius * Math.cos(phi)) - 3;

            // Random colors
            const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;

            // Random sizes
            sizes[i] = Math.random() * 4 + 1;
            
            // Random values for animation
            randoms[i] = Math.random();
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute('random', new THREE.BufferAttribute(randoms, 1));

        // Particle shader
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                pixelRatio: { value: this.renderer.getPixelRatio() }
            },
            vertexShader: `
                attribute float size;
                attribute vec3 color;
                attribute float random;
                varying vec3 vColor;
                varying float vAlpha;
                uniform float time;
                uniform float pixelRatio;
                
                void main() {
                    vColor = color;
                    
                    vec3 pos = position;
                    
                    // Floating animation
                    float offset = random * 6.28318;
                    pos.y += sin(time * 0.5 + offset) * 0.3;
                    pos.x += cos(time * 0.3 + offset) * 0.2;
                    pos.z += sin(time * 0.4 + offset * 0.5) * 0.1;
                    
                    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                    
                    // Size attenuation
                    gl_PointSize = size * pixelRatio * (250.0 / -mvPosition.z);
                    
                    // Alpha based on distance
                    vAlpha = 0.6 - (length(pos) / 15.0) * 0.3;
                    
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                varying float vAlpha;
                
                void main() {
                    // Circular particle with soft edge
                    float dist = length(gl_PointCoord - vec2(0.5));
                    if (dist > 0.5) discard;
                    
                    float alpha = (1.0 - smoothstep(0.2, 0.5, dist)) * vAlpha;
                    
                    gl_FragColor = vec4(vColor, alpha);
                }
            `,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            vertexColors: true
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }

    /* ============================================
       EVENT LISTENERS
       ============================================ */
    setupEventListeners() {
        window.addEventListener('resize', this.onResize);
        this.container.addEventListener('mousemove', this.onMouseMove);
        this.container.addEventListener('mouseleave', this.onMouseLeave);

        // Touch support
        this.container.addEventListener('touchmove', (e) => {
            if (e.touches.length === 1) {
                const touch = e.touches[0];
                const rect = this.container.getBoundingClientRect();
                this.updateMousePosition(
                    touch.clientX - rect.left,
                    touch.clientY - rect.top
                );
            }
        }, { passive: true });

        this.container.addEventListener('touchend', this.onMouseLeave);
    }

    onResize() {
        if (!this.container || !this.camera || !this.renderer) return;

        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Update particle pixel ratio
        if (this.particles && this.particles.material.uniforms) {
            this.particles.material.uniforms.pixelRatio.value = this.renderer.getPixelRatio();
        }
    }

    onMouseMove(event) {
        const rect = this.container.getBoundingClientRect();
        this.updateMousePosition(
            event.clientX - rect.left,
            event.clientY - rect.top
        );
    }

    updateMousePosition(x, y) {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        // Normalize to -1 to 1
        this.state.mouseX = (x / width) * 2 - 1;
        this.state.mouseY = -(y / height) * 2 + 1;

        // Calculate target rotation
        const { parallaxStrength } = this.config.animation;
        this.state.targetRotationY = this.state.mouseX * parallaxStrength;
        this.state.targetRotationX = this.state.mouseY * parallaxStrength * 0.5;
    }

    onMouseLeave() {
        this.state.targetRotationX = 0;
        this.state.targetRotationY = 0;
    }

    /* ============================================
       TEXTURE MANAGEMENT
       ============================================ */
    setTexture(imageUrl, callback) {
        if (!imageUrl || imageUrl === this.state.currentTextureUrl) {
            if (callback) callback();
            return;
        }

        // Skip if not initialized
        if (!this.state.isInitialized || !this.cardFrontMaterial) {
            if (callback) callback();
            return;
        }

        this.state.isTransitioning = true;

        // Animate out
        if (typeof gsap !== 'undefined' && this.cardGroup) {
            gsap.to(this.cardGroup.scale, {
                x: 0.92,
                y: 0.92,
                z: 0.92,
                duration: 0.15,
                ease: 'power2.in',
                onComplete: () => {
                    this.loadTexture(imageUrl, callback);
                }
            });
        } else {
            this.loadTexture(imageUrl, callback);
        }
    }

    loadTexture(imageUrl, callback) {
        // Handle YouTube thumbnails and other images
        const finalUrl = this.processImageUrl(imageUrl);

        this.textureLoader.load(
            finalUrl,
            (texture) => {
                // Configure texture
                texture.encoding = THREE.sRGBEncoding;
                texture.minFilter = THREE.LinearFilter;
                texture.magFilter = THREE.LinearFilter;
                texture.generateMipmaps = false;

                // Apply to front material
                if (this.cardFrontMaterial) {
                    this.cardFrontMaterial.map = texture;
                    this.cardFrontMaterial.needsUpdate = true;
                }

                this.state.currentTextureUrl = imageUrl;

                // Animate in
                if (typeof gsap !== 'undefined' && this.cardGroup) {
                    gsap.to(this.cardGroup.scale, {
                        x: 1,
                        y: 1,
                        z: 1,
                        duration: 0.35,
                        ease: 'back.out(1.7)',
                        onComplete: () => {
                            this.state.isTransitioning = false;
                            if (callback) callback();
                        }
                    });
                } else {
                    this.state.isTransitioning = false;
                    if (callback) callback();
                }
            },
            undefined,
            (error) => {
                console.warn('ThreeScene: Texture load failed, using fallback', error);
                this.loadFallbackTexture(callback);
            }
        );
    }

    processImageUrl(url) {
        if (!url) return this.generateFallbackDataUrl();

        // If it's already a data URL or valid URL, return it
        if (url.startsWith('data:') || url.startsWith('blob:')) {
            return url;
        }

        // For CORS issues with some images, we might need a proxy
        // For now, just return the URL
        return url;
    }

    loadFallbackTexture(callback) {
        const dataUrl = this.generateFallbackDataUrl();
        
        this.textureLoader.load(
            dataUrl,
            (texture) => {
                if (this.cardFrontMaterial) {
                    this.cardFrontMaterial.map = texture;
                    this.cardFrontMaterial.needsUpdate = true;
                }

                if (typeof gsap !== 'undefined' && this.cardGroup) {
                    gsap.to(this.cardGroup.scale, {
                        x: 1, y: 1, z: 1,
                        duration: 0.35,
                        ease: 'back.out(1.7)'
                    });
                }

                this.state.isTransitioning = false;
                if (callback) callback();
            }
        );
    }

    generateFallbackDataUrl() {
        const canvas = document.createElement('canvas');
        canvas.width = 400;
        canvas.height = 500;
        const ctx = canvas.getContext('2d');

        // Gradient background
        const gradient = ctx.createLinearGradient(0, 0, 400, 500);
        gradient.addColorStop(0, '#6366f1');
        gradient.addColorStop(0.5, '#8b5cf6');
        gradient.addColorStop(1, '#ec4899');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 400, 500);

        // Text
        ctx.fillStyle = 'white';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('📚', 200, 220);
        ctx.font = 'bold 24px Arial';
        ctx.fillText('Course', 200, 280);

        return canvas.toDataURL();
    }

    /* ============================================
       ANIMATION LOOP
       ============================================ */
    animate() {
        if (!this.state.isAnimating || !this.state.isInitialized) return;

        requestAnimationFrame(this.animate);

        const elapsed = this.clock.getElapsedTime();
        const { floatSpeed, floatAmplitude, rotationAmplitude, smoothing } = this.config.animation;

        // Update card group
        if (this.cardGroup && this.state.isVisible) {
            // Floating animation
            this.cardGroup.position.y = Math.sin(elapsed * floatSpeed) * floatAmplitude;
            this.cardGroup.position.x = Math.sin(elapsed * floatSpeed * 0.5) * floatAmplitude * 0.3;

            // Smooth rotation interpolation (parallax)
            this.state.currentRotationX += (this.state.targetRotationX - this.state.currentRotationX) * smoothing;
            this.state.currentRotationY += (this.state.targetRotationY - this.state.currentRotationY) * smoothing;

            // Apply rotation with subtle auto-rotation
            this.cardGroup.rotation.x = this.state.currentRotationX + Math.sin(elapsed * 0.5) * rotationAmplitude;
            this.cardGroup.rotation.y = this.state.currentRotationY + Math.cos(elapsed * 0.3) * rotationAmplitude;
        }

        // Update glow
        if (this.glowMesh && this.glowMesh.material.uniforms) {
            this.glowMesh.material.uniforms.time.value = elapsed;
        }

        // Update particles
        if (this.particles && this.particles.material.uniforms) {
            this.particles.material.uniforms.time.value = elapsed;
            this.particles.rotation.y = elapsed * 0.03;
            this.particles.rotation.x = Math.sin(elapsed * 0.1) * 0.05;
        }

        // Animate lights
        this.animateLights(elapsed);

        // Render
        this.renderer.render(this.scene, this.camera);
    }

    animateLights(elapsed) {
        if (this.lights.main) {
            this.lights.main.position.x = Math.sin(elapsed * 0.5) * 4;
            this.lights.main.position.y = Math.cos(elapsed * 0.3) * 3 + 2;
        }
        if (this.lights.accent) {
            this.lights.accent.position.x = Math.cos(elapsed * 0.4) * 4;
            this.lights.accent.position.z = Math.sin(elapsed * 0.6) * 2 + 3;
        }
        if (this.lights.rim) {
            this.lights.rim.intensity = 0.4 + Math.sin(elapsed) * 0.2;
        }
    }

    /* ============================================
       VISIBILITY CONTROLS
       ============================================ */
    show(callback) {
        this.state.isVisible = true;

        if (this.canvas) {
            this.canvas.style.display = 'block';
        }

        if (this.cardGroup && typeof gsap !== 'undefined') {
            gsap.fromTo(this.cardGroup.scale,
                { x: 0, y: 0, z: 0 },
                {
                    x: 1, y: 1, z: 1,
                    duration: 0.5,
                    ease: 'back.out(1.7)',
                    onComplete: callback
                }
            );
        } else if (callback) {
            callback();
        }
    }

    hide(callback) {
        if (this.cardGroup && typeof gsap !== 'undefined') {
            gsap.to(this.cardGroup.scale, {
                x: 0, y: 0, z: 0,
                duration: 0.3,
                ease: 'back.in(1.7)',
                onComplete: () => {
                    this.state.isVisible = false;
                    if (this.canvas) {
                        this.canvas.style.display = 'none';
                    }
                    if (callback) callback();
                }
            });
        } else {
            this.state.isVisible = false;
            if (this.canvas) {
                this.canvas.style.display = 'none';
            }
            if (callback) callback();
        }
    }

    /* ============================================
       SPECIAL EFFECTS
       ============================================ */
    pulse() {
        if (!this.cardGroup || typeof gsap === 'undefined') return;

        gsap.to(this.cardGroup.scale, {
            x: 1.08,
            y: 1.08,
            z: 1.08,
            duration: 0.2,
            ease: 'power2.out',
            yoyo: true,
            repeat: 1
        });
    }

    shake() {
        if (!this.cardGroup || typeof gsap === 'undefined') return;

        const tl = gsap.timeline();
        tl.to(this.cardGroup.rotation, { z: 0.05, duration: 0.1 })
          .to(this.cardGroup.rotation, { z: -0.05, duration: 0.1 })
          .to(this.cardGroup.rotation, { z: 0.03, duration: 0.1 })
          .to(this.cardGroup.rotation, { z: 0, duration: 0.1 });
    }

    /* ============================================
       THEME SUPPORT
       ============================================ */
    setTheme(theme) {
        if (theme === 'light') {
            // Lighter glow colors
            if (this.glowMesh && this.glowMesh.material.uniforms) {
                this.glowMesh.material.uniforms.opacity.value = 0.25;
            }
            // Adjust ambient light
            if (this.lights.ambient) {
                this.lights.ambient.intensity = 0.7;
            }
        } else {
            // Dark theme (default)
            if (this.glowMesh && this.glowMesh.material.uniforms) {
                this.glowMesh.material.uniforms.opacity.value = 0.4;
            }
            if (this.lights.ambient) {
                this.lights.ambient.intensity = 0.5;
            }
        }
    }

    /* ============================================
       CLEANUP
       ============================================ */
    dispose() {
        this.state.isAnimating = false;

        window.removeEventListener('resize', this.onResize);
        if (this.container) {
            this.container.removeEventListener('mousemove', this.onMouseMove);
            this.container.removeEventListener('mouseleave', this.onMouseLeave);
        }

        // Dispose geometries and materials
        if (this.scene) {
            this.scene.traverse((object) => {
                if (object.geometry) {
                    object.geometry.dispose();
                }
                if (object.material) {
                    if (Array.isArray(object.material)) {
                        object.material.forEach(m => {
                            if (m.map) m.map.dispose();
                            m.dispose();
                        });
                    } else {
                        if (object.material.map) object.material.map.dispose();
                        object.material.dispose();
                    }
                }
            });
        }

        if (this.renderer) {
            this.renderer.dispose();
        }

        this.state.isInitialized = false;
        console.log('ThreeScene: Disposed');
    }

    /* ============================================
       PAUSE / RESUME
       ============================================ */
    pause() {
        this.state.isAnimating = false;
    }

    resume() {
        if (!this.state.isAnimating && this.state.isInitialized) {
            this.state.isAnimating = true;
            this.clock.start();
            this.animate();
        }
    }
}

// Export
window.ThreeScene = ThreeScene;