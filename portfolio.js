const topNav = document.getElementById('topNav');
const menuToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
const contactForm = document.getElementById('contactForm');
const contactStatus = document.getElementById('contactStatus');
const contactInputs = [...contactForm.querySelectorAll('input')];
const contactSubmit = contactForm.querySelector('button[type="submit"]');
const scrollProgress = document.getElementById('scrollProgress');
const scrollProgressFill = document.getElementById('scrollProgressFill');
const backToTop = document.getElementById('backToTop');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
});

function updateScrollProgress() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0
    ? Math.min(100, Math.max(0, (window.scrollY / scrollableHeight) * 100))
    : 0;
  scrollProgress.setAttribute('aria-valuenow', String(Math.round(progress)));
  scrollProgressFill.style.width = `${progress}%`;
  topNav.classList.toggle('scrolled', window.scrollY > 60);
  const isBackToTopVisible = window.scrollY > 400;
  backToTop.classList.toggle('visible', isBackToTopVisible);
  backToTop.setAttribute('aria-hidden', String(!isBackToTopVisible));
  backToTop.tabIndex = isBackToTopVisible ? 0 : -1;
}

window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress);
updateScrollProgress();

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

menuToggle.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  menuToggle.classList.toggle('active', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  document.body.classList.toggle('menu-open', isOpen);
});

function closeMobileMenu() {
  mobileMenu.classList.remove('open');
  menuToggle.classList.remove('active');
  menuToggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
}

mobileMenu.querySelectorAll('.mobile-menu-link, .mobile-contact-cta').forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMobileMenu();
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 1024) closeMobileMenu();
});

const revealElements = new Set(document.querySelectorAll('.reveal'));
const revealObserver = 'IntersectionObserver' in window && !prefersReducedMotion
  ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) showReveal(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px 240px 0px' })
  : null;

function showReveal(element) {
  element.classList.add('visible');
  if (revealObserver) revealObserver.unobserve(element);
  revealElements.delete(element);
}

function revealNearViewport() {
  const revealThreshold = window.innerHeight + 240;
  revealElements.forEach(element => {
    if (element.getBoundingClientRect().top <= revealThreshold) showReveal(element);
  });
}

if (revealObserver) {
  revealElements.forEach(element => revealObserver.observe(element));
  let revealCheckScheduled = false;
  const scheduleRevealCheck = () => {
    if (revealCheckScheduled) return;
    revealCheckScheduled = true;
    requestAnimationFrame(() => {
      revealCheckScheduled = false;
      revealNearViewport();
    });
  };
  window.addEventListener('scroll', scheduleRevealCheck, { passive: true });
  window.addEventListener('resize', scheduleRevealCheck);
  scheduleRevealCheck();
} else {
  revealElements.forEach(showReveal);
}

contactForm.addEventListener('submit', event => {
  event.preventDefault();
  updateContactValidation();
  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    return;
  }
  contactStatus.textContent = 'Thank you. Your message has been sent.';
  contactForm.reset();
  contactInputs.forEach(input => delete input.dataset.touched);
  updateContactValidation();
});

function updateContactValidation() {
  contactInputs.forEach(input => {
    if (input.type === 'text') {
      input.setCustomValidity(input.value.trim() ? '' : 'Please enter your name.');
    } else if (input.type === 'tel') {
      input.setCustomValidity(/^\+?[0-9]{7,15}$/.test(input.value) ? '' : 'Enter 7–15 digits, with an optional + at the beginning.');
    }
    input.setAttribute('aria-invalid', String(input.dataset.touched === 'true' && !input.validity.valid));
  });
  contactSubmit.disabled = !contactForm.checkValidity();
}

function sanitizeMobileNumber(input) {
  const value = input.value;
  const cursorPosition = input.selectionStart ?? value.length;
  const allowedCharacters = /[^0-9+]/g;
  const sanitizedValue = value.replace(allowedCharacters, '');

  if (sanitizedValue !== value) {
    const sanitizedCursor = value.slice(0, cursorPosition).replace(allowedCharacters, '').length;
    input.value = sanitizedValue;
    input.setSelectionRange(sanitizedCursor, sanitizedCursor);
  }
}

contactInputs.forEach(input => {
  input.addEventListener('input', () => {
    if (input.type === 'tel') sanitizeMobileNumber(input);
    input.dataset.touched = 'true';
    updateContactValidation();
  });
  input.addEventListener('blur', () => {
    input.dataset.touched = 'true';
    updateContactValidation();
  });
});

updateContactValidation();
