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

// Universal experiment viewer: detailed templates for selected works, lightbox for the rest.
const experimentDialog = document.querySelector('#experiment-dialog');
const experimentDialogContent = experimentDialog?.querySelector('[data-dialog-content]');
const experimentDialogClose = experimentDialog?.querySelector('[data-dialog-close]');
const experimentTriggers = document.querySelectorAll('[data-experiment-card]');
let lastExperimentTrigger = null;

const buildGenericExperiment = (card) => {
  const detail = document.createElement('article');
  detail.className = 'experiment-detail experiment-detail--generic';

  const header = document.createElement('header');
  header.className = 'experiment-detail-header';
  const title = document.createElement('h3');
  title.textContent = card.dataset.title || 'experiment';
  const meta = document.createElement('p');
  meta.textContent = card.dataset.meta || '';
  header.append(title, meta);

  const media = document.createElement('figure');
  media.className = 'experiment-dialog-media';
  const sourceImage = card.querySelector('img');
  if (sourceImage) {
    const image = sourceImage.cloneNode();
    image.removeAttribute('loading');
    media.append(image);
  }
  detail.append(header, media);
  return detail;
};

const openExperiment = (card, updateHash = true) => {
  if (!experimentDialog || !experimentDialogContent || experimentDialog.open) return;
  lastExperimentTrigger = card;
  const templateId = card.dataset.template;
  const template = templateId ? document.querySelector(`#${templateId}`) : null;
  experimentDialogContent.replaceChildren(
    template instanceof HTMLTemplateElement
      ? template.content.cloneNode(true)
      : buildGenericExperiment(card)
  );
  document.body.classList.add('dialog-open');
  experimentDialog.showModal();
  if (updateHash && card.dataset.experiment) {
    history.replaceState(null, '', `#${card.dataset.experiment}`);
  }
};

experimentTriggers.forEach((card) => {
  card.addEventListener('click', () => openExperiment(card));
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openExperiment(card);
    }
  });
});

experimentDialogClose?.addEventListener('click', () => experimentDialog.close());
experimentDialog?.addEventListener('click', (event) => {
  if (event.target === experimentDialog) experimentDialog.close();
});
experimentDialog?.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  experimentDialogContent?.replaceChildren();
  if (location.hash.slice(1) === lastExperimentTrigger?.dataset.experiment) {
    history.replaceState(null, '', '#experiments');
  }
  lastExperimentTrigger?.focus();
});

const openExperimentFromHash = () => {
  const slug = location.hash.slice(1);
  if (!slug || slug === 'experiments') return;
  const card = document.querySelector(`[data-experiment="${CSS.escape(slug)}"]`);
  if (card) openExperiment(card, false);
};

openExperimentFromHash();
window.addEventListener('hashchange', openExperimentFromHash);
