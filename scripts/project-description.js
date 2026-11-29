const revealElements = new Set(document.querySelectorAll('.reveal'));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
