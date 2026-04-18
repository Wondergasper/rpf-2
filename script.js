/* =============================================
   REAL PARENTING FOUNDATION — script.js
   Dynamic, interactive JavaScript
   ============================================= */

'use strict';

// ============================================
// 1. PRELOADER
// ============================================
const preloader = document.getElementById('preloader');

window.addEventListener('load', () => {
  setTimeout(() => {
    preloader.classList.add('hidden');
    document.body.style.overflow = '';
    // Trigger hero animations after preloader
    initAOS();
  }, 800);
});

document.body.style.overflow = 'hidden';

// ============================================
// 2. NAVBAR — scroll state & active links
// ============================================
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

let lastScrollY = 0;

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  // Scrolled state
  if (scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Active nav link
  let currentSection = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - (navbar.offsetHeight + 80);
    if (scrollY >= top) currentSection = sec.id;
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${currentSection}`) {
      link.classList.add('active');
    }
  });

  // Back to top
  const backToTop = document.getElementById('back-to-top');
  if (scrollY > 400) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }

  lastScrollY = scrollY;
}, { passive: true });

// Back to top click
document.getElementById('back-to-top')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ============================================
// 3. MOBILE HAMBURGER DRAWER
// ============================================
const hamburger = document.getElementById('hamburger');
const navDrawer = document.getElementById('nav-drawer');
const drawerOverlay = document.getElementById('drawer-overlay');
const drawerClose = document.getElementById('drawer-close');
const drawerLinks = document.querySelectorAll('.drawer-link');

function openDrawer() {
  hamburger.classList.add('open');
  navDrawer.classList.add('open');
  drawerOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  hamburger.classList.remove('open');
  navDrawer.classList.remove('open');
  drawerOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

hamburger?.addEventListener('click', () => {
  navDrawer.classList.contains('open') ? closeDrawer() : openDrawer();
});
drawerClose?.addEventListener('click', closeDrawer);
drawerOverlay?.addEventListener('click', closeDrawer);
drawerLinks.forEach(link => link.addEventListener('click', closeDrawer));

// ============================================
// 4. SMOOTH SCROLL for all anchor links
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = navbar.offsetHeight + 10;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ============================================
// 5. INTERSECTION OBSERVER — AOS animations & counters
// ============================================
function initAOS() {
  const aosElements = document.querySelectorAll('[data-aos]');

  const aosObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.aosDelay || '0');
        setTimeout(() => {
          entry.target.classList.add('aos-animate');
        }, delay);
        aosObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  aosElements.forEach(el => aosObserver.observe(el));
}

// Counter animation
const counterItems = document.querySelectorAll('.stat-item');
let countersStarted = false;

const counterObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting && !countersStarted) {
    countersStarted = true;
    counterItems.forEach(item => {
      const target = parseInt(item.dataset.count);
      const counter = item.querySelector('.counter');
      animateCounter(counter, 0, target, 2000);
    });
    counterObserver.disconnect();
  }
}, { threshold: 0.3 });

const statsSection = document.getElementById('stats');
if (statsSection) counterObserver.observe(statsSection);

function animateCounter(el, start, end, duration) {
  if (!el) return;
  const startTime = performance.now();
  const range = end - start;

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Easing: easeOutExpo
    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const current = Math.round(start + range * eased);
    el.textContent = current.toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// ============================================
// 6. TESTIMONIALS CAROUSEL
// ============================================
const testiCards = document.querySelectorAll('.testimonial-card');
const testiDots = document.querySelectorAll('.testi-dot');
let currentTesti = 0;
let testiInterval;

function showTestimonial(idx) {
  testiCards.forEach(c => c.classList.remove('active'));
  testiDots.forEach(d => d.classList.remove('active'));
  currentTesti = (idx + testiCards.length) % testiCards.length;
  testiCards[currentTesti].classList.add('active');
  testiDots[currentTesti].classList.add('active');
}

document.getElementById('testi-next')?.addEventListener('click', () => {
  showTestimonial(currentTesti + 1);
  resetTestiInterval();
});
document.getElementById('testi-prev')?.addEventListener('click', () => {
  showTestimonial(currentTesti - 1);
  resetTestiInterval();
});
testiDots.forEach(dot => {
  dot.addEventListener('click', () => {
    showTestimonial(parseInt(dot.dataset.idx));
    resetTestiInterval();
  });
});

function resetTestiInterval() {
  clearInterval(testiInterval);
  testiInterval = setInterval(() => showTestimonial(currentTesti + 1), 5500);
}

// Swipe support for testimonials
let tsStartX = 0;
const testiTrack = document.getElementById('testimonials-track');
testiTrack?.addEventListener('touchstart', e => { tsStartX = e.touches[0].clientX; }, { passive: true });
testiTrack?.addEventListener('touchend', e => {
  const diff = tsStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 40) {
    diff > 0 ? showTestimonial(currentTesti + 1) : showTestimonial(currentTesti - 1);
    resetTestiInterval();
  }
}, { passive: true });

testiInterval = setInterval(() => showTestimonial(currentTesti + 1), 5500);

// ============================================
// 7. GALLERY LIGHTBOX
// ============================================
const galleryItems = document.querySelectorAll('.gallery-item');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.getElementById('lightbox-close');

galleryItems.forEach(item => {
  item.addEventListener('click', () => {
    const img = item.querySelector('img');
    if (img) {
      lightboxImg.src = img.src.replace('w=500', 'w=1200').replace('w=700', 'w=1400');
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  });
});

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

lightboxClose?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

// ============================================
// 8. DONATE AMOUNT BUTTONS
// ============================================
const amountBtns = document.querySelectorAll('.amount-btn');

amountBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    amountBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (btn.dataset.amount === 'custom') {
      const custom = prompt('Enter your donation amount (₦):');
      if (custom && !isNaN(parseInt(custom))) {
        btn.textContent = `₦${parseInt(custom).toLocaleString()}`;
        btn.dataset.amount = parseInt(custom);
      }
    }
  });
});

// ============================================
// 9. COPY ACCOUNT NUMBER
// ============================================
const copyBtn = document.getElementById('copy-acct');
const acctNumber = document.getElementById('acct-number');

copyBtn?.addEventListener('click', () => {
  const text = acctNumber?.textContent;
  if (text) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Account number copied!');
      copyBtn.innerHTML = '<i class="fas fa-check"></i>';
      setTimeout(() => { copyBtn.innerHTML = '<i class="fas fa-copy"></i>'; }, 2000);
    }).catch(() => {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Account number copied!');
    });
  }
});

// ============================================
// 10. TOAST NOTIFICATION
// ============================================
const toast = document.getElementById('toast');
const toastMsg = document.getElementById('toast-message');
let toastTimeout;

function showToast(message, duration = 3000) {
  if (!toast) return;
  toastMsg.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), duration);
}

// ============================================
// 11. CONTACT FORM
// ============================================
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

contactForm?.addEventListener('submit', function (e) {
  e.preventDefault();

  const name = document.getElementById('contact-name').value.trim();
  const email = document.getElementById('contact-email-input').value.trim();
  const message = document.getElementById('contact-message').value.trim();

  if (!name || !email || !message) {
    formStatus.textContent = '⚠ Please fill in all required fields.';
    formStatus.className = 'form-status error';
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    formStatus.textContent = '⚠ Please enter a valid email address.';
    formStatus.className = 'form-status error';
    return;
  }

  const submitBtn = contactForm.querySelector('[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

  // Simulate API call
  setTimeout(() => {
    formStatus.textContent = '✅ Thank you! Your message has been sent. We\'ll get back to you shortly.';
    formStatus.className = 'form-status success';
    contactForm.reset();
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
    showToast('Message sent successfully! 🎉');
  }, 1800);
});

// ============================================
// 12. NEWSLETTER FORM
// ============================================
const newsletterForm = document.getElementById('newsletter-form');

newsletterForm?.addEventListener('submit', function (e) {
  e.preventDefault();
  const email = document.getElementById('newsletter-email').value.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast('Please enter a valid email address.');
    return;
  }
  newsletterForm.reset();
  showToast('🎉 You\'ve subscribed to our newsletter!');
});

// ============================================
// 13. NAVBAR LOGO CLICK
// ============================================
document.getElementById('nav-logo')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ============================================
// 14. PROGRAM CARD — micro-animation on hover
// ============================================
const programCards = document.querySelectorAll('.program-card');
programCards.forEach(card => {
  card.addEventListener('mouseenter', function () {
    this.style.willChange = 'transform, box-shadow';
  });
  card.addEventListener('mouseleave', function () {
    this.style.willChange = 'auto';
  });
});

// ============================================
// 15. KEYBOARD ACCESSIBILITY
// ============================================
document.addEventListener('keydown', (e) => {
  // Close drawer with Escape
  if (e.key === 'Escape' && navDrawer.classList.contains('open')) {
    closeDrawer();
  }
});

// ============================================
// 16. DYNAMIC YEAR IN FOOTER
// ============================================
const footerYearEls = document.querySelectorAll('.footer-bottom-inner p');
footerYearEls.forEach(el => {
  el.innerHTML = el.innerHTML.replace('2026', new Date().getFullYear());
});

// ============================================
// 17. PARALLAX EFFECT on Hero blob
// ============================================
const heroBlob = document.querySelector('.hero-bg-blob');
const heroBlob2 = document.querySelector('.hero-bg-blob.blob-2');

window.addEventListener('mousemove', (e) => {
  if (!heroBlob) return;
  const x = (e.clientX / window.innerWidth - 0.5) * 30;
  const y = (e.clientY / window.innerHeight - 0.5) * 30;
  heroBlob.style.transform = `translate(${x}px, ${y}px) scale(1.02)`;
  if (heroBlob2) heroBlob2.style.transform = `translate(${-x * 0.7}px, ${-y * 0.7}px)`;
}, { passive: true });

// ============================================
// 18. INTERSECTION OBSERVER for section reveals
// ============================================
(function initSectionObserver() {
  const cards = document.querySelectorAll('.program-card, .event-card, .gallery-item, .stat-item');

  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, i * 80);
        cardObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  cards.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(24px)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    cardObserver.observe(card);
  });
})();

// ============================================
// 19. SCROLL PROGRESS BAR
// ============================================
(function createScrollProgress() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed; top: 0; left: 0; z-index: 1001;
    height: 3px; width: 0%; background: linear-gradient(90deg, #E85D04, #F47920, #FFB347);
    transition: width 0.1s linear; pointer-events: none;
  `;
  bar.id = 'scroll-progress';
  document.body.prepend(bar);

  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (window.scrollY / docHeight) * 100;
    bar.style.width = `${Math.min(progress, 100)}%`;
  }, { passive: true });
})();

// ============================================
// 20. TYPED EFFECT in Hero title (optional subtle)
// ============================================
(function subtleAnimateHeading() {
  const heroTitle = document.querySelector('.hero-title');
  if (!heroTitle) return;
  // Already animated by CSS, no extra needed
})();

console.log('%c🧡 Real Parenting Foundation', 'font-size:18px; font-weight:bold; color:#F47920;');
console.log('%cBuilding Stronger Families, Healthier Communities.', 'color:#2ABFBF; font-size:13px;');
