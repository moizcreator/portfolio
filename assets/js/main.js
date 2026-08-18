        // ================================================================
        // 1. THREE.JS — 3D Particles & Stars
        // ================================================================
        (function initThree() {
            const canvas = document.getElementById('three-canvas');
            const scene = new THREE.Scene();

            const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
            camera.position.z = 30;

            const renderer = new THREE.WebGLRenderer({
                canvas: canvas,
                alpha: true,
                antialias: true
            });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

            // Particles
            const particlesGeo = new THREE.BufferGeometry();
            const count = 1200;
            const positions = new Float32Array(count * 3);
            const colors = new Float32Array(count * 3);
            const color1 = new THREE.Color('#4F46E5');
            const color2 = new THREE.Color('#A855F7');
            const color3 = new THREE.Color('#38BDF8');

            for (let i = 0; i < count; i++) {
                positions[i * 3] = (Math.random() - 0.5) * 80;
                positions[i * 3 + 1] = (Math.random() - 0.5) * 80;
                positions[i * 3 + 2] = (Math.random() - 0.5) * 40;

                const mixVal = Math.random();
                let c;
                if (mixVal < 0.33) c = color1;
                else if (mixVal < 0.66) c = color2;
                else c = color3;
                colors[i * 3] = c.r;
                colors[i * 3 + 1] = c.g;
                colors[i * 3 + 2] = c.b;
            }

            particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

            const particlesMat = new THREE.PointsMaterial({
                size: 0.15,
                vertexColors: true,
                transparent: true,
                opacity: 0.8,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
            });

            const particles = new THREE.Points(particlesGeo, particlesMat);
            scene.add(particles);

            // Stars
            const starsGeo = new THREE.BufferGeometry();
            const starsCount = 600;
            const starPos = new Float32Array(starsCount * 3);
            for (let i = 0; i < starsCount; i++) {
                starPos[i * 3] = (Math.random() - 0.5) * 150;
                starPos[i * 3 + 1] = (Math.random() - 0.5) * 150;
                starPos[i * 3 + 2] = (Math.random() - 0.5) * 80 - 20;
            }
            starsGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
            const starsMat = new THREE.PointsMaterial({
                size: 0.06,
                color: 0xffffff,
                transparent: true,
                opacity: 0.6,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
            });
            const stars = new THREE.Points(starsGeo, starsMat);
            scene.add(stars);

            let mouseX = 0,
                mouseY = 0;
            document.addEventListener('mousemove', (e) => {
                mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
                mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
            });

            function animate() {
                requestAnimationFrame(animate);

                particles.rotation.x += 0.0002;
                particles.rotation.y += 0.0004;
                stars.rotation.x += 0.0001;
                stars.rotation.y += 0.0002;

                particles.rotation.x += (mouseY * 0.01 - particles.rotation.x) * 0.02;
                particles.rotation.y += (mouseX * 0.01 - particles.rotation.y) * 0.02;
                stars.rotation.x += (mouseY * 0.005 - stars.rotation.x) * 0.02;
                stars.rotation.y += (mouseX * 0.005 - stars.rotation.y) * 0.02;

                renderer.render(scene, camera);
            }
            animate();

            window.addEventListener('resize', () => {
                const w = window.innerWidth;
                const h = window.innerHeight;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h);
            });
        })();

        // ================================================================
        // 2. GSAP + ScrollTrigger
        // ================================================================
        gsap.registerPlugin(ScrollTrigger);

        document.querySelectorAll('.glass-card, .skill-item, .service-card, .portfolio-item, .stat-item, .timeline-item')
            .forEach((el, i) => {
                gsap.from(el, {
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 85%',
                        toggleActions: 'play none none none',
                    },
                    opacity: 0,
                    y: 40,
                    duration: 0.8,
                    delay: i * 0.05,
                    ease: 'power3.out',
                });
            });

        document.querySelectorAll('.timeline-item').forEach((el) => {
            gsap.from(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 80%',
                    toggleActions: 'play none none none',
                },
                opacity: 0,
                x: -30,
                duration: 0.7,
                delay: parseFloat(el.dataset.delay) || 0,
                ease: 'power3.out',
                onComplete: () => el.classList.add('visible'),
            });
        });

        document.querySelectorAll('.stat-number').forEach((el) => {
            const targetStr = el.dataset.target;
            const targetNum = parseInt(targetStr);
            const suffix = targetStr.includes('+') ? '+' : '';
            ScrollTrigger.create({
                trigger: el,
                start: 'top 90%',
                once: true,
                onEnter: () => {
                    const obj = { val: 0 };
                    gsap.to(obj, {
                        val: targetNum,
                        duration: 2,
                        ease: 'power2.out',
                        onUpdate: () => {
                            el.innerText = Math.floor(obj.val) + suffix;
                        },
                    });
                },
            });
        });

        // ================================================================
        // 3. TYPING EFFECT
        // ================================================================
        const roles = [
            'Professional Video Editor',
            'Motion Graphics Designer',
            'Content Creator',
            'Social Media Video Specialist'
        ];
        let idx = 0,
            charIdx = 0,
            isDeleting = false;
        const typingEl = document.getElementById('typingText');

        function type() {
            if (!typingEl) return;
            const current = roles[idx];
            if (!isDeleting) {
                typingEl.textContent = current.slice(0, ++charIdx);
                if (charIdx === current.length) setTimeout(() => isDeleting = true, 1600);
            } else {
                typingEl.textContent = current.slice(0, --charIdx);
                if (charIdx === 0) {
                    isDeleting = false;
                    idx = (idx + 1) % roles.length;
                }
            }
            setTimeout(type, isDeleting ? 50 : 120);
        }
        if (typingEl) type();

        // ================================================================
        // 4. RENDER SKILLS
        // ================================================================
        const skillsData = [
            { name: 'Adobe Premiere Pro', icon: 'fas fa-film', val: 92 },
            { name: 'After Effects', icon: 'fas fa-magic', val: 88 },
            { name: 'Filmora', icon: 'fas fa-video', val: 80 },
            { name: 'DaVinci Resolve', icon: 'fas fa-palette', val: 78 },
            { name: 'Color Grading', icon: 'fas fa-adjust', val: 85 },
            { name: 'Motion Graphics', icon: 'fas fa-bolt', val: 82 },
            { name: 'Audio Editing', icon: 'fas fa-volume-up', val: 75 },
            { name: 'YouTube Editing', icon: 'fab fa-youtube', val: 90 },
            { name: 'Reels Editing', icon: 'fab fa-instagram', val: 88 },
            { name: 'TikTok Editing', icon: 'fab fa-tiktok', val: 86 },
        ];
        const skillsGrid = document.getElementById('skillsGrid');
        if (skillsGrid) {
            skillsData.forEach(s => {
                const div = document.createElement('div');
                div.className = 'skill-item';
                div.innerHTML =
                    `<i class="${s.icon}"></i><h5>${s.name}</h5><div class="skill-bar"><div class="fill" data-width="${s.val}"></div></div>`;
                skillsGrid.appendChild(div);
            });
        }

        // ================================================================
        // 5. RENDER SERVICES
        // ================================================================
        const servicesData = [
            'Video Editing', 'YouTube Editing', 'Reels Editing', 'Motion Graphics',
            'Color Grading', 'Thumbnail Design', 'Social Media Editing', 'Podcast Editing'
        ];
        const servicesGrid = document.getElementById('servicesGrid');
        const iconMap = {
            'Video Editing': 'fas fa-play',
            'YouTube Editing': 'fab fa-youtube',
            'Reels Editing': 'fab fa-instagram',
            'Motion Graphics': 'fas fa-bolt',
            'Color Grading': 'fas fa-adjust',
            'Thumbnail Design': 'fas fa-paint-brush',
            'Social Media Editing': 'fas fa-share-alt',
            'Podcast Editing': 'fas fa-microphone'
        };
        if (servicesGrid) {
            servicesData.forEach(s => {
                const div = document.createElement('div');
                div.className = 'service-card';
                const iconClass = iconMap[s] || 'fas fa-star';
                div.innerHTML = `<i class="${iconClass}"></i><h4>${s}</h4>`;
                servicesGrid.appendChild(div);
            });
        }

        // ================================================================
        // 6. RENDER PORTFOLIO
        // ================================================================
        const fallbackPortfolioData = [
            { name: 'Video Project 7 (Part 1)', vid: 'assets/videos/7 part1.mp4' },
            { name: 'Video Project 7 (Part 2)', vid: 'assets/videos/7 part2.mp4' },
            { name: 'Video Project 8 (Part 1)', vid: 'assets/videos/8 part1.mp4' },
            { name: 'Video Project 8 (Part 2)', vid: 'assets/videos/8 part2.mp4' },
            { name: 'Video Project 1', vid: 'assets/videos/1.mp4' },
            { name: 'Video Project 2', vid: 'assets/videos/2.mp4' },
            { name: 'Video Project 3', vid: 'assets/videos/3.mp4' },
            { name: 'Video Project 4', vid: 'assets/videos/4.mp4' },
            { name: 'Video Project 5', vid: 'assets/videos/5.mp4' },
            { name: 'Video Project 6', vid: 'assets/videos/6.mp4' },
        ];
        const portfolioGrid = document.getElementById('portfolioGrid');
        const filterBtns = document.getElementById('filterButtons');
        
        function renderPortfolioItems(data) {
            if (!portfolioGrid) return;
            if (filterBtns) filterBtns.style.display = 'none';
            
            portfolioGrid.innerHTML = '';
            data.forEach(p => {
                const div = document.createElement('div');
                div.className = 'portfolio-item';
                div.style.cursor = 'pointer';
                div.innerHTML =
                    `<video src="${p.vid}" muted loop onmouseover="this.play()" onmouseout="this.pause()" style="width:100%; height:100%; object-fit:cover; border-radius:12px;"></video>
                     <div class="portfolio-info" style="pointer-events:none;"><h4>${p.name}</h4><i class="fas fa-play" style="font-size:2rem; margin-top:10px;"></i></div>`;
                     
                div.addEventListener('click', () => {
                    openVideoModal(p.vid);
                });
                portfolioGrid.appendChild(div);
            });

            // Re-trigger GSAP animations for new dynamic elements
            document.querySelectorAll('.portfolio-item').forEach((el, i) => {
                gsap.from(el, {
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 85%',
                        toggleActions: 'play none none none',
                    },
                    opacity: 0,
                    y: 40,
                    duration: 0.8,
                    delay: i * 0.05,
                    ease: 'power3.out',
                });
            });
        }

        if (portfolioGrid) {
            if (typeof db !== 'undefined' && typeof firebaseConfig !== 'undefined' && firebaseConfig.apiKey !== "YOUR_API_KEY_HERE") {
                db.collection('portfolio').get().then(snapshot => {
                    if (snapshot.empty) {
                        renderPortfolioItems(fallbackPortfolioData);
                    } else {
                        const fbData = [];
                        snapshot.forEach(doc => fbData.push(doc.data()));
                        renderPortfolioItems(fbData);
                    }
                }).catch(err => {
                    console.error("Error fetching portfolio from Firebase:", err);
                    renderPortfolioItems(fallbackPortfolioData);
                });
            } else {
                renderPortfolioItems(fallbackPortfolioData);
            }
        }

        // Modal Logic
        let videoModal = document.getElementById('videoModal');
        if (!videoModal) {
            videoModal = document.createElement('div');
            videoModal.id = 'videoModal';
            videoModal.className = 'video-modal hide';
            videoModal.innerHTML = `
                <div class="video-modal-overlay"></div>
                <div class="video-modal-content">
                    <button class="close-modal"><i class="fas fa-times"></i></button>
                    <video controls style="width:100%; max-height:80vh; border-radius:12px; outline:none;"></video>
                </div>
            `;
            document.body.appendChild(videoModal);
            
            videoModal.querySelector('.video-modal-overlay').addEventListener('click', closeVideoModal);
            videoModal.querySelector('.close-modal').addEventListener('click', closeVideoModal);
        }
        
        function openVideoModal(src) {
            const vidEl = videoModal.querySelector('video');
            vidEl.src = src;
            videoModal.classList.remove('hide');
            vidEl.play();
        }
        
        function closeVideoModal() {
            const vidEl = videoModal.querySelector('video');
            vidEl.pause();
            vidEl.src = '';
            videoModal.classList.add('hide');
        }

        // ================================================================
        // 7. TESTIMONIALS
        // ================================================================
        const testimonials = [
            { name: 'Sarah Khan', review: 'Incredible editor! Transformed our brand.', img: 'https://randomuser.me/api/portraits/women/44.jpg',
                rating: 5 },
            { name: 'Ahmed Raza', review: 'Motion graphics are top-tier. Highly recommend.', img: 'https://randomuser.me/api/portraits/men/45.jpg',
                rating: 5 },
            { name: 'Zara Ali', review: 'Our YouTube views doubled after working with Moiz.', img: 'https://randomuser.me/api/portraits/women/63.jpg',
                rating: 5 },
            { name: 'Usman Malik', review: 'Professional, fast, and incredibly creative.', img: 'https://randomuser.me/api/portraits/men/22.jpg',
                rating: 5 }
        ];
        const track = document.getElementById('testimonialTrack');
        if (track) {
            testimonials.forEach(t => {
                const div = document.createElement('div');
                div.className = 'testimonial-card';
                div.innerHTML =
                    `<img src="${t.img}" alt="${t.name}"><h4>${t.name}</h4><div class="stars">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</div><p>“${t.review}”</p>`;
                track.appendChild(div);
            });
            let currentSlide = 0;
            setInterval(() => {
                currentSlide = (currentSlide + 1) % testimonials.length;
                track.style.transform = `translateX(-${currentSlide * 100}%)`;
            }, 4800);
        }

        // ================================================================
        // 8. SKILL BARS (scroll trigger)
        // ================================================================
        function revealSkillBars() {
            document.querySelectorAll('.skill-bar .fill').forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight - 40 && rect.bottom > 0) {
                    el.style.width = el.dataset.width + '%';
                }
            });
        }
        window.addEventListener('scroll', revealSkillBars);
        window.addEventListener('load', () => setTimeout(revealSkillBars, 500));

        // ================================================================
        // 9. NAVBAR
        // ================================================================
        const navbar = document.getElementById('navbar');
        const sections = document.querySelectorAll('section[id]');
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 60);
            document.getElementById('progress-bar').style.width = (window.scrollY / (document.documentElement
                .scrollHeight - window.innerHeight) * 100) + '%';

            let current = '';
            sections.forEach(s => {
                const top = s.offsetTop - 130;
                if (window.scrollY >= top) current = s.getAttribute('id');
            });
            document.querySelectorAll('.nav-links a').forEach(a => {
                a.classList.toggle('active', a.getAttribute('href') === '#' + current);
            });
        });

        // ================================================================
        // 10. MOBILE MENU
        // ================================================================
        const hamburger = document.getElementById('hamburger');
        const navLinks = document.getElementById('navLinks');
        hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
        document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => navLinks.classList
            .remove('open')));

        // ================================================================
        // 11. BACK TO TOP
        // ================================================================
        const backTop = document.getElementById('backTop');
        window.addEventListener('scroll', () => backTop.classList.toggle('visible', window.scrollY > 500));
        backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

        // ================================================================
        // 12. THEME TOGGLE (with localStorage)
        // ================================================================
        const themeToggle = document.getElementById('themeToggle');
        const body = document.body;
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'light') {
            body.classList.add('light-mode');
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('light-mode');
            const isLight = body.classList.contains('light-mode');
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
            themeToggle.innerHTML = isLight ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        });

        // ================================================================
        // 13. CURSOR GLOW (background effect only)
        // ================================================================
        const glow = document.getElementById('cursor-glow');
        document.addEventListener('mousemove', (e) => {
            glow.style.left = e.clientX + 'px';
            glow.style.top = e.clientY + 'px';
        });

        // ================================================================
        // 14. RIPPLE EFFECT ON BUTTONS
        // ================================================================
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                const rect = this.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const ripple = document.createElement('span');
                ripple.className = 'ripple';
                ripple.style.left = x + 'px';
                ripple.style.top = y + 'px';
                ripple.style.width = '20px';
                ripple.style.height = '20px';
                this.appendChild(ripple);
                setTimeout(() => ripple.remove(), 700);
            });
        });

        // ================================================================
        // 15. 3D PROFILE MOUSE TILT
        // ================================================================
        const profile3d = document.getElementById('profile3d');
        if (profile3d) {
            document.addEventListener('mousemove', (e) => {
                const x = (e.clientX / window.innerWidth - 0.5) * 12;
                const y = (e.clientY / window.innerHeight - 0.5) * -12;
                profile3d.style.transform =
                    `translateY(${y * 0.3}px) rotateY(${x * 0.5}deg) rotateX(${y * 0.3}deg)`;
            });
        }

        // ================================================================
        // 16. PRELOADER
        // ================================================================
        window.addEventListener('load', () => {
            const preloader = document.getElementById('preloader');
            if (preloader) preloader.classList.add('hide');
            setTimeout(revealSkillBars, 600);
        });

        // ================================================================
        // 17. SMOOTH SCROLL FOR ANCHOR LINKS
        // ================================================================
        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) target.scrollIntoView({ behavior: 'smooth' });
            });
        });

        // ================================================================
        // 18. WHATSAPP CONTACT FORM
        // ================================================================
        document.querySelectorAll('.contact-form').forEach(form => {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                const nameInput = this.querySelector('input[placeholder="Full Name"]');
                const emailInput = this.querySelector('input[placeholder="Email Address"]');
                const subjectInput = this.querySelector('input[placeholder="Subject"]');
                const messageInput = this.querySelector('textarea[placeholder="Your Message"]');
                
                const name = nameInput ? nameInput.value : '';
                const email = emailInput ? emailInput.value : '';
                const subject = subjectInput ? subjectInput.value : '';
                const message = messageInput ? messageInput.value : '';
                
                const whatsappNumber = "923122245496";
                const text = `Hello Moiz,\n\n*Name:* ${name}\n*Email:* ${email}\n*Subject:* ${subject}\n\n*Message:*\n${message}`;
                
                const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
                window.open(whatsappUrl, '_blank');
            });
        });

        console.log('🚀 Moiz Malik · Premium 3D Portfolio loaded.');
