document.addEventListener('DOMContentLoaded', () => {
    // 1. SMART CURSOR LOGIC
    const cursor = document.getElementById('smart-cursor');
    const links = document.querySelectorAll('a, button, .interactive-hover');
    const inputs = document.querySelectorAll('input, textarea');

    // Move cursor
    document.addEventListener('mousemove', (e) => {
        cursor.style.left = `${e.clientX}px`;
        cursor.style.top = `${e.clientY}px`;
    });

    // Hover interactions for links/buttons
    links.forEach(link => {
        link.addEventListener('mouseenter', () => {
            cursor.classList.add('hovering-link');
        });
        link.addEventListener('mouseleave', () => {
            cursor.classList.remove('hovering-link');
        });
    });

    // Hover interactions for inputs
    inputs.forEach(input => {
        input.addEventListener('mouseenter', () => {
            cursor.classList.add('hovering-input');
        });
        input.addEventListener('mouseleave', () => {
            cursor.classList.remove('hovering-input');
        });
    });

    // 2. GENERATIVE PARTICLE NETWORK (HERO BACKGROUND)
    const canvas = document.getElementById('particle-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width, height;
        let particles = [];
        const mouse = { x: null, y: null, radius: 150 };

        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            initParticles();
        }

        window.addEventListener('resize', resize);

        document.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });

        document.addEventListener('mouseout', () => {
            mouse.x = null;
            mouse.y = null;
        });

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 2 + 1;
                this.baseX = this.x;
                this.baseY = this.y;
                this.density = (Math.random() * 30) + 1;
                this.opacity = Math.random() * 0.45 + 0.3;
            }

            draw() {
                ctx.fillStyle = `rgba(255, 68, 43, ${this.opacity})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.closePath();
                ctx.fill();
            }

            update() {
                // Return to base position
                if (mouse.x === null) {
                    this.x -= (this.x - this.baseX) / 10;
                    this.y -= (this.y - this.baseY) / 10;
                } else {
                    let dx = mouse.x - this.x;
                    let dy = mouse.y - this.y;
                    let distance = Math.sqrt(dx * dx + dy * dy);
                    let forceDirectionX = dx / distance;
                    let forceDirectionY = dy / distance;
                    let maxDistance = mouse.radius;
                    let force = (maxDistance - distance) / maxDistance;
                    let directionX = forceDirectionX * force * this.density;
                    let directionY = forceDirectionY * force * this.density;

                    if (distance < mouse.radius) {
                        this.x -= directionX;
                        this.y -= directionY;
                    } else {
                        if (this.x !== this.baseX) {
                            let dx = this.x - this.baseX;
                            this.x -= dx / 10;
                        }
                        if (this.y !== this.baseY) {
                            let dy = this.y - this.baseY;
                            this.y -= dy / 10;
                        }
                    }
                }
                this.draw();
            }
        }

        function initParticles() {
            particles = [];
            const numberOfParticles = (width * height) / 9000;
            for (let i = 0; i < numberOfParticles; i++) {
                particles.push(new Particle());
            }
        }

        function connect() {
            for (let a = 0; a < particles.length; a++) {
                for (let b = a; b < particles.length; b++) {
                    let distance = ((particles[a].x - particles[b].x) * (particles[a].x - particles[b].x))
                        + ((particles[a].y - particles[b].y) * (particles[a].y - particles[b].y));
                    if (distance < (width / 10) * (height / 10)) {
                        let opacityValue = 1 - (distance / 20000);
                        ctx.strokeStyle = `rgba(255, 68, 43, ${opacityValue * 0.32})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.stroke();
                    }
                }
            }
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
            }
            connect();
            requestAnimationFrame(animate);
        }

        resize();
        animate();
    }

    // 3. SERVICES SECTION ANIMATION
    const serviceBlocks = document.querySelectorAll('.service-block');

    if (serviceBlocks.length > 0) {
        let currentActiveIndex = null;

        const observerOptions = {
            root: null,
            rootMargin: '-30% 0px -30% 0px',
            threshold: 0.1
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const block = entry.target;
                    const indexAttr = block.getAttribute('data-index');
                    if (indexAttr !== currentActiveIndex) {
                        currentActiveIndex = indexAttr;

                        const animElement = block.querySelector('.increment-anim');
                        if (animElement) {
                            // Trigger drop-down animation
                            animElement.classList.remove('animate');
                            void animElement.offsetWidth; // trigger reflow
                            animElement.classList.add('animate');
                        }
                    }
                }
            });
        }, observerOptions);

        serviceBlocks.forEach(block => observer.observe(block));
    }

    // 5. SECTION REVEAL ON SCROLL (a11y-safe)
    const revealTargets = document.querySelectorAll('.section-header, .project-card, .service-block, .contact-wrapper, .resume-wrapper');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        revealTargets.forEach(t => t.classList.add('reveal'));
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry, i) => {
                if (entry.isIntersecting) {
                    setTimeout(() => entry.target.classList.add('revealed'), i * 90);
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        revealTargets.forEach(t => revealObserver.observe(t));
    }
});
