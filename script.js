// Small progressive enhancements only — the site remains usable without JavaScript.
document.documentElement.classList.add('js');
const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('.mobile-nav');
const siteHeader = document.querySelector('.site-header');

if (menuButton && mobileNav) {
  menuButton.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'Close' : 'Menu';
  });
  mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    mobileNav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = 'Menu';
  }));
}

// Hide the header while scrolling down; reveal it after a small upward movement.
if (siteHeader) {
  let lastScrollY = window.scrollY;
  let upwardDistance = 0;
  let ticking = false;
  const updateHeader = () => {
    const currentY = Math.max(window.scrollY, 0);
    const delta = currentY - lastScrollY;
    const menuIsOpen = mobileNav?.classList.contains('is-open');
    if (currentY < 40 || menuIsOpen) {
      siteHeader.classList.remove('is-hidden');
      upwardDistance = 0;
    } else if (delta > 4) {
      siteHeader.classList.add('is-hidden');
      upwardDistance = 0;
    } else if (delta < 0) {
      upwardDistance += Math.abs(delta);
      if (upwardDistance > 18) siteHeader.classList.remove('is-hidden');
    }
    lastScrollY = currentY;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { window.requestAnimationFrame(updateHeader); ticking = true; }
  }, { passive: true });
}

document.querySelectorAll('[data-year]').forEach((node) => { node.textContent = new Date().getFullYear(); });

// Reveal content gently as it enters the viewport.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.08 });
  revealItems.forEach((item) => observer.observe(item));
} else { revealItems.forEach((item) => item.classList.add('is-visible')); }

// Visible fallback if an image path is missing or replaced incorrectly.
document.querySelectorAll('img').forEach((image) => {
  image.addEventListener('error', () => {
    const fallback = document.createElement('div');
    fallback.className = 'image-fallback';
    fallback.textContent = image.alt || 'Image coming soon';
    image.replaceWith(fallback);
  });
});

// Filter the compact experiments gallery without reloading the page.
const filterButtons = document.querySelectorAll('[data-filter]');
const experimentCards = document.querySelectorAll('.experiment-item[data-category]');
const experimentGrid = document.querySelector('.experiment-grid');
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const selected = button.dataset.filter;
    if (experimentGrid) experimentGrid.dataset.activeFilter = selected;
    filterButtons.forEach((item) => item.classList.toggle('is-active', item === button));
    experimentCards.forEach((card) => {
      const shouldHide = selected === 'selected'
        ? card.dataset.featured !== 'true'
        : card.dataset.category !== selected;
      card.classList.toggle('is-filtered-out', shouldHide);
    });
  });
});

// Keep the landing page concise: show the curated selection on first load.
document.querySelector('[data-filter="selected"]')?.click();

// Desktop uses hover; touch and keyboard users can toggle the kitchen clay view.
const kitchenCard = document.querySelector('.kitchen-card');
if (kitchenCard) {
  const toggleKitchen = () => {
    const clayVisible = kitchenCard.classList.toggle('is-clay');
    kitchenCard.setAttribute('aria-pressed', String(clayVisible));
  };
  kitchenCard.addEventListener('click', toggleKitchen);
  kitchenCard.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggleKitchen(); }
  });
}
