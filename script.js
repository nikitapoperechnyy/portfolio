// Small progressive enhancements only — the site remains usable without JavaScript.
document.documentElement.classList.add('js');
const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('.mobile-nav');
const siteHeader = document.querySelector('.site-header');

if (menuButton && mobileNav) {
  const isRussianInterface = document.documentElement.lang === 'ru';
  const menuLabel = isRussianInterface ? 'Меню' : 'Menu';
  const closeLabel = isRussianInterface ? 'Закрыть' : 'Close';

  menuButton.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? closeLabel : menuLabel;
  });
  mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    mobileNav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = menuLabel;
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

// Universal experiment viewer: detailed templates for selected works, lightbox for the rest.
const experimentDialog = document.querySelector('#experiment-dialog');
const experimentDialogContent = experimentDialog?.querySelector('[data-dialog-content]');
const experimentDialogClose = experimentDialog?.querySelector('[data-dialog-close]');
const experimentTriggers = document.querySelectorAll('[data-experiment-card]');
let lastExperimentTrigger = null;

const initializeHorizontalScrollers = (root) => {
  root.querySelectorAll('.experiment-horizontal-scroll').forEach((scroller) => {
    scroller.tabIndex = 0;
    const frame = document.createElement('div');
    frame.className = 'experiment-scroll-frame';
    scroller.before(frame);
    frame.append(scroller);

    const slides = [...scroller.querySelectorAll('.experiment-slide')];
    const hasOverflow = scroller.scrollWidth > scroller.clientWidth + 1;
    if (hasOverflow) {
      const isRussian = document.documentElement.lang === 'ru';
      const previousButton = document.createElement('button');
      const nextButton = document.createElement('button');
      previousButton.type = 'button';
      nextButton.type = 'button';
      previousButton.className = 'experiment-scroll-button experiment-scroll-button--previous';
      nextButton.className = 'experiment-scroll-button experiment-scroll-button--next';
      previousButton.setAttribute('aria-label', isRussian ? 'Предыдущее изображение' : 'Previous image');
      nextButton.setAttribute('aria-label', isRussian ? 'Следующее изображение' : 'Next image');
      frame.append(previousButton, nextButton);

      const updateButtons = () => {
        const maxScroll = scroller.scrollWidth - scroller.clientWidth;
        previousButton.disabled = scroller.scrollLeft <= 1;
        nextButton.disabled = scroller.scrollLeft >= maxScroll - 1;
      };

      const moveToAdjacentSlide = (direction) => {
        const current = scroller.scrollLeft;
        const scrollerLeft = scroller.getBoundingClientRect().left;
        const slidePosition = (slide) => (
          slide.getBoundingClientRect().left - scrollerLeft + current
        );
        const target = direction > 0
          ? slides.find((slide) => slidePosition(slide) > current + 6)
          : [...slides].reverse().find((slide) => slidePosition(slide) < current - 6);
        const fallback = direction > 0 ? scroller.scrollWidth : 0;
        scroller.scrollTo({
          left: target ? slidePosition(target) : fallback,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
      };

      previousButton.addEventListener('click', () => moveToAdjacentSlide(-1));
      nextButton.addEventListener('click', () => moveToAdjacentSlide(1));
      scroller.addEventListener('scroll', updateButtons, { passive: true });
      updateButtons();
    }

    let activePointer = null;
    let startX = 0;
    let startScrollLeft = 0;

    scroller.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch' || event.button !== 0) return;
      activePointer = event.pointerId;
      startX = event.clientX;
      startScrollLeft = scroller.scrollLeft;
      scroller.setPointerCapture(event.pointerId);
      scroller.classList.add('is-dragging');
    });

    scroller.addEventListener('pointermove', (event) => {
      if (event.pointerId !== activePointer) return;
      scroller.scrollLeft = startScrollLeft - (event.clientX - startX);
    });

    const finishDrag = (event) => {
      if (event.pointerId !== activePointer) return;
      activePointer = null;
      scroller.classList.remove('is-dragging');
      if (scroller.hasPointerCapture(event.pointerId)) scroller.releasePointerCapture(event.pointerId);
    };

    scroller.addEventListener('pointerup', finishDrag);
    scroller.addEventListener('pointercancel', finishDrag);
  });
};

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
  initializeHorizontalScrollers(experimentDialogContent);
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
