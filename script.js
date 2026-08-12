/* ============================================================
   VIKSIT BHARAT 2047 — Cinematic Web Presentation
   JavaScript: Scroll Animations, Parallax, Particles & Effects
   ============================================================ */

(function () {
  'use strict';

  // ─── DOM References ────────────────────────────────────────
  const preloader = document.getElementById('preloader');
  const preloaderFill = document.getElementById('preloaderFill');
  const progressBar = document.getElementById('progressBar');
  const sceneNav = document.getElementById('sceneNav');
  const navDots = document.querySelectorAll('.scene-nav-dot');
  const scenes = document.querySelectorAll('.scene, .final-card');
  const particleCanvas = document.getElementById('particles');
  const ctx = particleCanvas.getContext('2d');

  // ─── Preloader ──────────────────────────────────────────────
  let loadProgress = 0;
  const images = document.querySelectorAll('.scene-bg img');
  let loadedCount = 0;
  const totalImages = images.length;

  function updatePreloader() {
    loadProgress = totalImages > 0 ? (loadedCount / totalImages) * 100 : 100;
    preloaderFill.style.width = loadProgress + '%';

    if (loadProgress >= 100) {
      setTimeout(() => {
        preloader.classList.add('hidden');
        sceneNav.classList.add('visible');
        // Trigger first scene animation
        scenes[0].classList.add('in-view');
      }, 600);
    }
  }

  images.forEach((img) => {
    if (img.complete) {
      loadedCount++;
      updatePreloader();
    } else {
      img.addEventListener('load', () => {
        loadedCount++;
        updatePreloader();
      });
      img.addEventListener('error', () => {
        loadedCount++;
        updatePreloader();
      });
    }
  });

  // Fallback if no images
  if (totalImages === 0) {
    updatePreloader();
  }

  // Safety fallback: force preloader to disappear after 5s
  setTimeout(() => {
    if (!preloader.classList.contains('hidden')) {
      preloader.classList.add('hidden');
      sceneNav.classList.add('visible');
      scenes[0].classList.add('in-view');
    }
  }, 5000);

  // ─── Intersection Observer for Scene Animations ─────────────
  const sceneObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          // Update navigation dots
          const sceneIndex = entry.target.dataset.sceneIndex;
          if (sceneIndex !== undefined) {
            updateNavDots(parseInt(sceneIndex));
          }
        }
      });
    },
    {
      threshold: 0.35,
      rootMargin: '-5% 0px -5% 0px',
    }
  );

  scenes.forEach((scene) => {
    sceneObserver.observe(scene);
  });

  // ─── Navigation Dots ────────────────────────────────────────
  function updateNavDots(activeIndex) {
    navDots.forEach((dot, i) => {
      dot.classList.toggle('active', i === activeIndex);
    });
  }

  navDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const sceneIndex = parseInt(dot.dataset.scene);
      const targetScene = document.getElementById(`scene-${sceneIndex}`);
      if (targetScene) {
        targetScene.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ─── Progress Bar ──────────────────────────────────────────
  function updateProgressBar() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = scrollPercent + '%';
  }

  // ─── Parallax Effect on Scene Backgrounds ───────────────────
  function updateParallax() {
    const scrollTop = window.scrollY;
    const windowHeight = window.innerHeight;

    scenes.forEach((scene) => {
      const bgImg = scene.querySelector('.scene-bg img');
      if (!bgImg) return;

      const rect = scene.getBoundingClientRect();
      const sceneCenter = rect.top + rect.height / 2;
      const viewportCenter = windowHeight / 2;
      const offset = (sceneCenter - viewportCenter) / windowHeight;

      // Subtle parallax: move image slightly based on scroll position
      const translateY = offset * -30; // max 30px movement
      bgImg.style.transform = `scale(1.05) translateY(${translateY}px)`;
    });
  }

  // ─── Scroll Event Handler (Throttled) ───────────────────────
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateProgressBar();
        updateParallax();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // ─── Particle System ────────────────────────────────────────
  let particles = [];
  const particleCount = 40;

  function resizeCanvas() {
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Color schemes matching the color journey
  const particleColors = [
    'rgba(212, 168, 83, 0.3)',   // Gold
    'rgba(242, 210, 125, 0.2)',  // Light gold
    'rgba(255, 152, 0, 0.15)',   // Saffron
    'rgba(14, 165, 233, 0.15)',  // Tech blue
    'rgba(34, 197, 94, 0.12)',   // Green
    'rgba(255, 255, 255, 0.08)', // White
  ];

  function createParticle() {
    return {
      x: Math.random() * particleCanvas.width,
      y: Math.random() * particleCanvas.height,
      radius: Math.random() * 2 + 0.5,
      color: particleColors[Math.floor(Math.random() * particleColors.length)],
      speedX: (Math.random() - 0.5) * 0.3,
      speedY: (Math.random() - 0.5) * 0.2 - 0.1,
      opacity: Math.random() * 0.5 + 0.1,
      fadeDirection: Math.random() > 0.5 ? 1 : -1,
      fadeSpeed: Math.random() * 0.003 + 0.001,
    };
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(createParticle());
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);

    particles.forEach((p) => {
      // Update position
      p.x += p.speedX;
      p.y += p.speedY;

      // Fade in/out
      p.opacity += p.fadeDirection * p.fadeSpeed;
      if (p.opacity >= 0.6) {
        p.fadeDirection = -1;
      } else if (p.opacity <= 0.05) {
        p.fadeDirection = 1;
      }

      // Wrap around edges
      if (p.x < -10) p.x = particleCanvas.width + 10;
      if (p.x > particleCanvas.width + 10) p.x = -10;
      if (p.y < -10) p.y = particleCanvas.height + 10;
      if (p.y > particleCanvas.height + 10) p.y = -10;

      // Draw
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.opacity;
      ctx.fill();
    });

    ctx.globalAlpha = 1;
    requestAnimationFrame(animateParticles);
  }

  initParticles();
  animateParticles();

  // ─── Typewriter Effect for Final Card ───────────────────────
  const finalCard = document.querySelector('.final-card');
  let typewriterDone = false;

  const finalCardObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !typewriterDone) {
          typewriterDone = true;
          // Animate the core message text
          const coreMessage = finalCard.querySelector('.scene-description');
          if (coreMessage) {
            setTimeout(() => {
              coreMessage.style.opacity = '1';
              coreMessage.style.transform = 'translateY(0)';
            }, 1500);
          }
        }
      });
    },
    { threshold: 0.5 }
  );

  if (finalCard) {
    finalCardObserver.observe(finalCard);
  }

  // ─── Keyboard Navigation ───────────────────────────────────
  let currentSceneIndex = 0;
  const totalScenes = scenes.length;

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      currentSceneIndex = Math.min(currentSceneIndex + 1, totalScenes - 1);
      scenes[currentSceneIndex].scrollIntoView({ behavior: 'smooth' });
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      currentSceneIndex = Math.max(currentSceneIndex - 1, 0);
      scenes[currentSceneIndex].scrollIntoView({ behavior: 'smooth' });
    } else if (e.key === 'Home') {
      e.preventDefault();
      currentSceneIndex = 0;
      scenes[0].scrollIntoView({ behavior: 'smooth' });
    } else if (e.key === 'End') {
      e.preventDefault();
      currentSceneIndex = totalScenes - 1;
      scenes[totalScenes - 1].scrollIntoView({ behavior: 'smooth' });
    }
  });

  // Update current scene index on scroll for keyboard nav
  const sceneIndexObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const idx = parseInt(entry.target.dataset.sceneIndex);
          if (!isNaN(idx)) {
            currentSceneIndex = idx;
          }
        }
      });
    },
    { threshold: 0.5 }
  );

  scenes.forEach((scene) => {
    sceneIndexObserver.observe(scene);
  });

  // ─── Ambient Glow Effect (follows mouse subtly) ─────────────
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Create ambient glow element
  const ambientGlow = document.createElement('div');
  ambientGlow.style.cssText = `
    position: fixed;
    width: 400px;
    height: 400px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(212, 168, 83, 0.04) 0%, transparent 70%);
    pointer-events: none;
    z-index: 1;
    transition: transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    will-change: transform;
  `;
  document.body.appendChild(ambientGlow);

  function updateAmbientGlow() {
    ambientGlow.style.transform = `translate(${mouseX - 200}px, ${mouseY - 200}px)`;
    requestAnimationFrame(updateAmbientGlow);
  }

  updateAmbientGlow();

  // ─── Smooth scroll-snap update ──────────────────────────────
  // Ensure scroll-snap works well with programmatic scrolling
  let scrollTimeout;
  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      // Find the most visible scene
      let maxVisibility = 0;
      let mostVisibleScene = 0;

      scenes.forEach((scene, i) => {
        const rect = scene.getBoundingClientRect();
        const visibility = Math.max(
          0,
          Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)
        );
        if (visibility > maxVisibility) {
          maxVisibility = visibility;
          mostVisibleScene = i;
        }
      });

      currentSceneIndex = mostVisibleScene;
    }, 100);
  }, { passive: true });

  // ─── Initial Setup ──────────────────────────────────────────
  updateProgressBar();

  console.log(
    '%c🇮🇳 Viksit Bharat 2047 — Imagine the Future with AI',
    'font-size: 16px; font-weight: bold; color: #D4A853; background: #0A0A0A; padding: 10px 20px; border-radius: 4px;'
  );
})();
