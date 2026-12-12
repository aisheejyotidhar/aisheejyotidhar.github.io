const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const backToTop = document.getElementById('backToTop');
const filterButtons = document.querySelectorAll('.filter-btn');
const highlightCards = document.querySelectorAll('.highlight-card');

const setTheme = (theme) => {
  root.setAttribute('data-theme', theme);
  try { localStorage.setItem('theme', theme); } catch (err) { /* storage unavailable: theme still applies for this visit */ }
};

themeToggle?.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  setTheme(next);
});

navToggle?.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!expanded));
  navMenu?.classList.toggle('is-open');
});

document.querySelectorAll('.main-nav a').forEach((link) => {
  link.addEventListener('click', () => {
    navMenu?.classList.remove('is-open');
    navToggle?.setAttribute('aria-expanded', 'false');
  });
});

const supportsObserver = 'IntersectionObserver' in window;

const revealObserver = supportsObserver ? new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 }) : null;

document.querySelectorAll('.reveal').forEach((el) => {
  if (revealObserver) revealObserver.observe(el);
  else el.classList.add('is-visible');
});

const counters = document.querySelectorAll('.counter');
const counterObserver = supportsObserver ? new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.target || 0);
    const duration = 1000;
    const startTime = performance.now();

    const animate = (time) => {
      const progress = Math.min((time - startTime) / duration, 1);
      const value = Math.floor(progress * target);
      el.textContent = value;
      if (progress < 1) requestAnimationFrame(animate);
      else el.textContent = String(target);
    };

    requestAnimationFrame(animate);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 }) : null;

// Final values are already in the HTML; the count-up is an enhancement only.
if (counterObserver) counters.forEach((counter) => counterObserver.observe(counter));

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');

    highlightCards.forEach((card) => {
      const category = card.dataset.category;
      const show = filter === 'all' || filter === category;
      card.classList.toggle('hidden-card', !show);
    });
  });
});

window.addEventListener('scroll', () => {
  if (!backToTop) return;
  if (window.scrollY > 500) backToTop.classList.add('visible');
  else backToTop.classList.remove('visible');
}, { passive: true });

backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const contactForm = document.getElementById('contactForm');
const contactSubmit = document.getElementById('contactSubmit');
const contactError = document.getElementById('contactError');
const popupOverlay = document.getElementById('popupOverlay');
const popupClose = document.getElementById('popupClose');

const openPopup = () => {
  if (!popupOverlay) return;
  popupOverlay.hidden = false;
  requestAnimationFrame(() => popupOverlay.classList.add('is-visible'));
};

const closePopup = () => {
  if (!popupOverlay) return;
  popupOverlay.classList.remove('is-visible');
  setTimeout(() => { popupOverlay.hidden = true; }, 200);
};

popupClose?.addEventListener('click', closePopup);
popupOverlay?.addEventListener('click', (e) => {
  if (e.target === popupOverlay) closePopup();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && popupOverlay && !popupOverlay.hidden) closePopup();
});

contactForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  contactError.hidden = true;
  contactSubmit.disabled = true;
  contactSubmit.textContent = 'Sending…';

  try {
    const response = await fetch(contactForm.action, {
      method: 'POST',
      body: new FormData(contactForm),
      headers: { 'Accept': 'application/json' }
    });

    if (response.ok) {
      contactForm.reset();
      openPopup();
    } else {
      contactError.hidden = false;
    }
  } catch (err) {
    contactError.hidden = false;
  } finally {
    contactSubmit.disabled = false;
    contactSubmit.textContent = 'Send message';
  }
});
