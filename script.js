/* ===================================
   SCRIPT.JS — Portfolio Interactivity
   Keerthi Machanooru
   =================================== */

(function () {
  'use strict';

  /* ---------- LOADING SCREEN ---------- */
  const loader = document.getElementById('loader');
  const loaderFill = document.getElementById('loaderFill');
  let loadProgress = 0;
  const loadInterval = setInterval(() => {
    loadProgress += Math.random() * 16;
    if (loadProgress >= 100) {
      loadProgress = 100;
      loaderFill.style.width = '100%';
      clearInterval(loadInterval);
      setTimeout(() => loader.classList.add('hidden'), 500);
    } else {
      loaderFill.style.width = loadProgress + '%';
    }
  }, 70);

  /* ---------- CUSTOM CURSOR ---------- */
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  if (!isTouch && dot && ring) {
    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX - 4 + 'px';
      dot.style.top = mouseY - 4 + 'px';
    });

    function animateRing() {
      ringX += (mouseX - ringX) * 0.11;
      ringY += (mouseY - ringY) * 0.11;
      ring.style.left = ringX - 18 + 'px';
      ring.style.top = ringY - 18 + 'px';
      requestAnimationFrame(animateRing);
    }
    animateRing();

    const interactives = 'a, button, .project-card, .contact-card, .role-card, .cert-card, .tag, .info-item, .tech-bubble, .edu-card';
    document.addEventListener('mouseover', e => {
      if (e.target.closest(interactives)) ring.classList.add('hover');
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(interactives)) ring.classList.remove('hover');
    });

    document.addEventListener('mousedown', () => { dot.classList.add('click'); ring.classList.add('click'); });
    document.addEventListener('mouseup', () => { dot.classList.remove('click'); ring.classList.remove('click'); });
  }

  /* ---------- PARTICLE BACKGROUND (Three.js) ---------- */
  if (typeof THREE !== 'undefined') {
    const canvas = document.getElementById('particleCanvas');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 160;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    function makeGlowTexture(color) {
      const size = 64;
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grad.addColorStop(0, color);
      grad.addColorStop(0.4, color.replace('1)', '0.4)'));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      return new THREE.CanvasTexture(c);
    }

    const groups = [
      { color: 'rgba(139,92,246,1)', count: 280, size: 2.2, speed: 0.0003 },
      { color: 'rgba(6,182,212,1)', count: 200, size: 2.0, speed: 0.00023 },
      { color: 'rgba(236,72,153,1)', count: 120, size: 1.8, speed: 0.00018 },
      { color: 'rgba(255,255,255,1)', count: 100, size: 1.3, speed: 0.00013 },
    ];

    const meshes = groups.map(g => {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(g.count * 3);
      for (let i = 0; i < g.count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 330;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 330;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        size: g.size,
        map: makeGlowTexture(g.color),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const points = new THREE.Points(geo, mat);
      scene.add(points);
      return { points, speed: g.speed, mat };
    });

    let targetCamX = 0, targetCamY = 0;
    document.addEventListener('mousemove', e => {
      targetCamX = (e.clientX / window.innerWidth - 0.5) * 12;
      targetCamY = (e.clientY / window.innerHeight - 0.5) * -8;
    });

    let tick = 0;
    function animateParticles() {
      tick++;
      meshes.forEach((m, i) => {
        m.points.rotation.y += m.speed;
        m.points.rotation.x += m.speed * 0.5;
        m.mat.opacity = 0.5 + Math.sin(tick * 0.008 + i * 1.2) * 0.25;
      });
      camera.position.x += (targetCamX - camera.position.x) * 0.014;
      camera.position.y += (targetCamY - camera.position.y) * 0.014;
      renderer.render(scene, camera);
      requestAnimationFrame(animateParticles);
    }
    animateParticles();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  /* ---------- NAVBAR ---------- */
  const navbar = document.getElementById('navbar');
  const navLinks = document.getElementById('navLinks');
  const navHamburger = document.getElementById('navHamburger');
  const allNavLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  navHamburger.addEventListener('click', () => {
    navHamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  allNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      navHamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  /* ---------- ACTIVE NAV (IntersectionObserver) ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        allNavLinks.forEach(l => {
          l.classList.toggle('active', l.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { rootMargin: '-42% 0px -42% 0px' });
  sections.forEach(s => navObserver.observe(s));

  /* ---------- TYPED TEXT ---------- */
  const phrases = [
    'AI-Powered Applications',
    'Full-Stack ML Systems',
    'Data-Driven Solutions',
    'Intelligent Automation',
    'Computer Vision Models',
  ];
  const typedEl = document.getElementById('typedText');
  let phraseIndex = 0, charIndex = 0, isDeleting = false;

  function typeLoop() {
    const current = phrases[phraseIndex];
    if (!isDeleting) {
      typedEl.textContent = current.slice(0, charIndex + 1);
      charIndex++;
      if (charIndex === current.length) {
        setTimeout(() => { isDeleting = true; typeLoop(); }, 1800);
        return;
      }
      setTimeout(typeLoop, 75);
    } else {
      typedEl.textContent = current.slice(0, charIndex - 1);
      charIndex--;
      if (charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(typeLoop, 350);
        return;
      }
      setTimeout(typeLoop, 55);
    }
  }
  setTimeout(typeLoop, 2000);

  /* ---------- COUNTER ANIMATION ---------- */
  function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

  function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    const decimal = el.dataset.decimal || '';
    const duration = 1700;
    const start = performance.now();
    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value = Math.floor(easeOutQuart(progress) * target);
      el.textContent = value + (progress >= 1 ? decimal : '');
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const nums = entry.target.querySelectorAll('.stat-num');
        nums.forEach(n => animateCounter(n));
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) counterObserver.observe(heroStats);

  /* ---------- HERO 3D CARD TILT ---------- */
  const heroCard = document.getElementById('heroCard');
  if (heroCard) {
    const card3d = document.querySelector('.hero-3d');
    card3d.addEventListener('mousemove', e => {
      const rect = heroCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroCard.style.transform = `rotateY(${x * 32}deg) rotateX(${-y * 32}deg) scale(1.04)`;
    });
    card3d.addEventListener('mouseleave', () => {
      heroCard.style.transform = 'rotateY(0) rotateX(0) scale(1)';
    });
  }

  /* ---------- SCROLL REVEAL ---------- */
  const revealItems = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  revealItems.forEach(el => revealObserver.observe(el));

  /* ---------- PARALLAX ---------- */
  const heroContent = document.querySelector('.hero-content');
  const orbs = document.querySelectorAll('.orb');
  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    if (heroContent && sy < window.innerHeight) {
      heroContent.style.transform = `translateY(${sy * 0.16}px)`;
    }
    orbs.forEach((orb, i) => {
      const rate = [0.05, 0.08, 0.11][i] || 0.05;
      orb.style.transform = `translateY(${sy * rate}px)`;
    });
  });

  /* ---------- CLICK RIPPLE EFFECT ---------- */
  const rippleSelectors = 'button, .btn-primary, .btn-ghost, .project-card, .contact-card, .role-card, .cert-card, .tag, .tech-bubble, .nav-link, .info-item, .edu-card';
  document.addEventListener('click', e => {
    const target = e.target.closest(rippleSelectors);
    if (!target) return;
    target.style.position = target.style.position || 'relative';
    target.style.overflow = 'hidden';
    const ripple = document.createElement('span');
    ripple.classList.add('ripple-effect');
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = e.clientX - rect.left - size / 2 + 'px';
    ripple.style.top = e.clientY - rect.top - size / 2 + 'px';
    target.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });

  /* ---------- ELEMENT-SPECIFIC CLICK EFFECTS ---------- */
  document.addEventListener('click', e => {
    // Tech bubble bounce
    const bubble = e.target.closest('.tech-bubble');
    if (bubble) {
      bubble.classList.remove('tech-bounce');
      void bubble.offsetWidth;
      bubble.classList.add('tech-bounce');
    }
    // Project card flash
    const pCard = e.target.closest('.project-card');
    if (pCard) {
      pCard.classList.remove('project-flash');
      void pCard.offsetWidth;
      pCard.classList.add('project-flash');
    }
    // Contact card glow
    const cCard = e.target.closest('.contact-card');
    if (cCard) {
      cCard.classList.remove('contact-glow-burst');
      void cCard.offsetWidth;
      cCard.classList.add('contact-glow-burst');
    }
    // Nav link flash
    const nLink = e.target.closest('.nav-link');
    if (nLink) {
      nLink.classList.remove('nav-flash');
      void nLink.offsetWidth;
      nLink.classList.add('nav-flash');
    }
  });

  /* ---------- PROJECT CARD 3D TILT ---------- */
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-8px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

})();
