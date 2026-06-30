/* ===================================================
   Nitin's Portfolio — script.js
   =================================================== */

// ===== VIDEO SLIDESHOW ENGINE =====
(function () {
  const wrap       = document.getElementById('heroVideoWrap');
  const heroSec    = document.getElementById('home');
  const slides     = Array.from(document.querySelectorAll('.vid-slide'));
  const dots       = Array.from(document.querySelectorAll('.vid-dot'));
  const captionEl  = document.getElementById('vidCaption');
  const captionTxt = document.getElementById('vidCaptionText');
  const fillBar    = document.getElementById('vidProgressFill');

  if (!wrap || !slides.length) return;

  const INTERVAL  = 4000;   // ms per slide
  const FADE_DUR  = 1100;   // ms crossfade (matches CSS transition)
  let   current   = 0;
  let   timer     = null;
  let   fillTimer = null;
  let   paused    = false;

  /* ── helpers ── */
  function getVideo(slide) { return slide.querySelector('video'); }

  function setCaption(label) {
    if (!captionEl || !captionTxt) return;
    captionEl.classList.remove('changing');
    void captionEl.offsetWidth;            // reflow → restart animation
    captionEl.classList.add('changing');
    captionTxt.textContent = label;
  }

  function setDot(idx) {
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  function startProgressBar() {
    if (!fillBar) return;
    clearTimeout(fillTimer);
    fillBar.style.transition = 'none';
    fillBar.style.width = '0%';
    void fillBar.offsetWidth;
    fillBar.style.transition = `width ${INTERVAL}ms linear`;
    fillBar.style.width = '100%';
  }

  /* ── go to a specific slide ── */
  function goTo(idx) {
    const prev = slides[current];
    const next = slides[idx];

    // crossfade
    prev.classList.remove('active');
    prev.classList.add('fade-out');
    setTimeout(() => prev.classList.remove('fade-out'), FADE_DUR);

    next.classList.add('active');

    // play next video from start
    const vid = getVideo(next);
    if (vid) { vid.currentTime = 0; vid.play().catch(() => {}); }

    // pause previous
    const prevVid = getVideo(prev);
    if (prevVid) setTimeout(() => prevVid.pause(), FADE_DUR);

    current = idx;
    setCaption(next.dataset.label || '');
    setDot(idx);
    startProgressBar();
  }

  /* ── auto-advance ── */
  function startLoop() {
    clearInterval(timer);
    timer = setInterval(() => {
      if (!paused) goTo((current + 1) % slides.length);
    }, INTERVAL);
  }

  /* ── dot click navigation ── */
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      if (i === current) return;
      goTo(i);
      startLoop();          // reset interval so it doesn't jump
    });
  });

  /* ── scroll: fade wrap in/out ── */
  wrap.classList.add('video-visible');

  const scrollObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        wrap.classList.remove('video-hidden');
        wrap.classList.add('video-visible');
        paused = false;
        // resume current video
        const vid = getVideo(slides[current]);
        if (vid) vid.play().catch(() => {});
        startLoop();
        startProgressBar();
      } else {
        wrap.classList.add('video-hidden');
        wrap.classList.remove('video-visible');
        paused = true;
        clearInterval(timer);
        // pause all videos to save memory
        slides.forEach(s => { const v = getVideo(s); if (v) v.pause(); });
      }
    });
  }, { threshold: 0.05 });

  if (heroSec) scrollObs.observe(heroSec);

  /* ── parallax scroll effect ── */
  window.addEventListener('scroll', () => {
    if (!heroSec) return;
    const rect = heroSec.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      const progress = Math.max(0, Math.min(1, -rect.top / rect.height));
      const activeVid = getVideo(slides[current]);
      if (activeVid) activeVid.style.transform = `scale(${1.06 + progress * 0.06})`;
    }
  });

  /* ── init: play first slide ── */
  const firstVid = getVideo(slides[0]);
  if (firstVid) firstVid.play().catch(() => {});
  setCaption(slides[0].dataset.label || '');
  setDot(0);
  startProgressBar();
  startLoop();
})();

// ===== NAVBAR SCROLL =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ===== HAMBURGER MENU =====
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  hamburger.classList.toggle('open');
});
// Close on link click
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
  });
});

// ===== ACTIVE NAV LINK ON SCROLL =====
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-link');
const observerNav = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navItems.forEach(l => l.classList.remove('active'));
      const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(s => observerNav.observe(s));

// ===== TYPING ANIMATION =====
const roles   = ['Cybersecurity Student', 'Programmer', 'Future Tech Builder'];
const typedEl = document.getElementById('typed');
let roleIdx = 0, charIdx = 0, deleting = false;

function type() {
  const current = roles[roleIdx];
  if (!deleting) {
    typedEl.textContent = current.slice(0, charIdx + 1);
    charIdx++;
    if (charIdx === current.length) {
      setTimeout(() => { deleting = true; type(); }, 1800);
      return;
    }
  } else {
    typedEl.textContent = current.slice(0, charIdx - 1);
    charIdx--;
    if (charIdx === 0) {
      deleting = false;
      roleIdx  = (roleIdx + 1) % roles.length;
    }
  }
  setTimeout(type, deleting ? 55 : 85);
}
type();

// ===== FLOATING PARTICLES =====
function createParticles() {
  const container = document.getElementById('particles');
  const count = 42;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    const size    = Math.random() * 3 + 1;
    const x       = Math.random() * 100;
    const delay   = Math.random() * 8;
    const dur     = Math.random() * 10 + 8;
    const opacity = Math.random() * 0.45 + 0.05;
    const colors  = ['168,85,247', '236,72,153', '196,132,252', '244,114,182'];
    const color   = colors[Math.floor(Math.random() * colors.length)];

    p.style.cssText = `
      position: absolute;
      left: ${x}%;
      bottom: -10px;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: rgba(${color}, ${opacity});
      animation: floatUp ${dur}s ${delay}s linear infinite;
      box-shadow: 0 0 ${size * 2}px rgba(${color}, 0.6);
    `;
    container.appendChild(p);
  }

  // Inject keyframes
  if (!document.getElementById('particle-kf')) {
    const style = document.createElement('style');
    style.id = 'particle-kf';
    style.textContent = `
      @keyframes floatUp {
        0%   { transform: translateY(0) translateX(0) scale(1); opacity: 0; }
        10%  { opacity: 1; }
        90%  { opacity: 0.6; }
        100% { transform: translateY(-100vh) translateX(${Math.random() > 0.5 ? '+' : '-'}40px) scale(0.4); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
}
createParticles();

// ===== SKILL BARS (triggered on scroll) =====
function animateSkillBars() {
  document.querySelectorAll('.skill-fill').forEach(bar => {
    const w = bar.getAttribute('data-width');
    bar.style.width = w + '%';
  });
}

const skillsSection = document.getElementById('skills');
const skillObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    animateSkillBars();
    skillObserver.disconnect();
  }
}, { threshold: 0.3 });
if (skillsSection) skillObserver.observe(skillsSection);

// ===== COLLABORATORS: shared floating tooltip (hover on desktop, tap on touch) =====
(function () {
  const names    = Array.from(document.querySelectorAll('.collab-name'));
  const tooltip  = document.getElementById('collabTooltip');
  const skill1El = document.getElementById('collabTooltipSkill1');
  const skill2El = document.getElementById('collabTooltipSkill2');
  const bioEl    = document.getElementById('collabTooltipBio');
  if (!names.length || !tooltip) return;

  const isTouch = () => window.matchMedia('(hover: none)').matches;

  function showTooltip(nameEl) {
    const bio    = nameEl.dataset.bio    || '';
    const skill  = nameEl.dataset.skill  || '';
    const skill2 = nameEl.dataset.skill2 || '';
    const icon   = nameEl.dataset.icon   || 'fa-code';

    skill1El.innerHTML = `<i class="fas ${icon}"></i> ${skill}`;
    skill2El.innerHTML = skill2 ? `<i class="fas fa-check-circle"></i> ${skill2}` : '';
    skill2El.style.display = skill2 ? 'inline-flex' : 'none';
    bioEl.textContent = bio;

    const rect = nameEl.getBoundingClientRect();
    const tipWidth = tooltip.offsetWidth || 240;
    let left = rect.left + rect.width / 2;
    // keep tooltip inside viewport horizontally
    const margin = 12;
    left = Math.max(tipWidth / 2 + margin, Math.min(window.innerWidth - tipWidth / 2 - margin, left));

    tooltip.style.left = left + 'px';
    tooltip.style.top  = (rect.bottom + 10) + 'px';
    tooltip.classList.add('visible');
  }

  function hideTooltip() {
    tooltip.classList.remove('visible');
  }

  names.forEach(nameEl => {
    nameEl.addEventListener('mouseenter', () => {
      if (isTouch()) return;
      showTooltip(nameEl);
    });
    nameEl.addEventListener('mouseleave', () => {
      if (isTouch()) return;
      hideTooltip();
    });

    nameEl.addEventListener('click', (e) => {
      if (!isTouch()) return;
      e.stopPropagation();
      const wasOpen = nameEl.classList.contains('tapped');
      names.forEach(n => n.classList.remove('tapped'));
      if (wasOpen) {
        hideTooltip();
      } else {
        nameEl.classList.add('tapped');
        showTooltip(nameEl);
      }
    });
  });

  // Keep tooltip glued to the name while the marquee scrolls/animates
  let raf;
  function trackActive() {
    const active = document.querySelector('.collab-name:hover, .collab-name.tapped');
    if (active && tooltip.classList.contains('visible')) showTooltip(active);
    raf = requestAnimationFrame(trackActive);
  }
  raf = requestAnimationFrame(trackActive);

  document.addEventListener('click', () => {
    if (!isTouch()) return;
    names.forEach(n => n.classList.remove('tapped'));
    hideTooltip();
  });

  window.addEventListener('scroll', () => {
    if (isTouch()) { names.forEach(n => n.classList.remove('tapped')); hideTooltip(); }
  }, { passive: true });
})();

// ===== SCROLL REVEAL (cinematic, variant-aware) =====

// Section headers: cinematic blur+rise
document.querySelectorAll('.section-header').forEach(el => el.classList.add('reveal-header'));

// Cards / tiles: bouncy pop
document.querySelectorAll(
  '.service-card, .project-card, .contact-card, .monsoon-card, .collab-marquee'
).forEach(el => el.classList.add('reveal-pop'));

// Paired content blocks: slide in from opposite sides for a dynamic two-column feel
const aboutImg  = document.querySelector('.about-image-wrap');
const aboutText = document.querySelector('.about-text');
if (aboutImg)  aboutImg.classList.add('reveal-left');
if (aboutText) aboutText.classList.add('reveal-right');

const skillsText = document.querySelector('.skills-text');
const skillsBars = document.querySelector('.skills-bars');
if (skillsText) skillsText.classList.add('reveal-left');
if (skillsBars) skillsBars.classList.add('reveal-right');

const contactInfo = document.querySelector('.contact-info');
const contactForm = document.querySelector('.contact-form');
if (contactInfo) contactInfo.classList.add('reveal-left');
if (contactForm) contactForm.classList.add('reveal-right');

// Note: .about-container and .skills-container don't get their own reveal class —
// their children (image/text, text/bars) already animate individually via
// reveal-left / reveal-right above, which looks more dynamic than a single fade.
const allRevealTargets = document.querySelectorAll(
  '.reveal, .reveal-header, .reveal-pop, .reveal-left, .reveal-right'
);
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
allRevealTargets.forEach(el => revealObserver.observe(el));

// Staggered cards: snappier cascade with a small randomized "life" to the timing
function staggerCards(selector, delay = 100) {
  const cards = document.querySelectorAll(selector);
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const idx = [...cards].indexOf(entry.target);
        setTimeout(() => entry.target.classList.add('visible'), idx * delay);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  cards.forEach(c => obs.observe(c));
}
staggerCards('.service-card', 110);
staggerCards('.project-card', 110);
staggerCards('.monsoon-card', 110);
staggerCards('.collab-marquee', 0);



// ===== CONTACT FORM SUBMIT =====
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
    btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
      btn.style.background = '';
      btn.disabled = false;
      form.reset();
    }, 3000);
  });
}

// ===== SMOOTH CURSOR GLOW on hero =====
const hero = document.querySelector('.hero');
if (hero) {
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top)  / rect.height) * 100;
    hero.style.background = `
      radial-gradient(ellipse at ${x}% ${y}%, rgba(168,85,247,0.1) 0%, transparent 55%),
      radial-gradient(ellipse at ${100-x}% ${100-y}%, rgba(236,72,153,0.08) 0%, transparent 50%)
    `;
  });
  hero.addEventListener('mouseleave', () => {
    hero.style.background = '';
  });
}

// ===== 3D TILT on About Image =====
const tiltImg = document.querySelector('.tilt-img');
const tiltBox = document.querySelector('.about-img-box');
if (tiltBox && tiltImg) {
  tiltBox.addEventListener('mousemove', (e) => {
    const rect = tiltBox.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;  // -0.5 to 0.5
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    tiltBox.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
  });
  tiltBox.addEventListener('mouseleave', () => {
    tiltBox.style.transform = 'perspective(700px) rotateY(0deg) rotateX(0deg) scale(1)';
  });
}

// ===== IMAGE LOAD FADE-IN =====
document.querySelectorAll('img').forEach(img => {
  img.style.opacity = '0';
  img.style.transition = 'opacity 0.6s ease';
  if (img.complete) {
    img.style.opacity = '1';
  } else {
    img.addEventListener('load', () => { img.style.opacity = '1'; });
    img.addEventListener('error', () => { img.style.opacity = '0.3'; });
  }
});

// ===== PAGE LOAD FADE IN =====
document.body.style.opacity = '0';
window.addEventListener('load', () => {
  document.body.style.transition = 'opacity 0.6s ease';
  document.body.style.opacity   = '1';
});
