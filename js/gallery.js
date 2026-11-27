// Fullscreen image viewer.
// openLightbox(items, startIndex), items = [{ src, alt }]
// Keys: ← → to navigate, Esc to close. Swipe on touch screens.

import { t } from './i18n.js';

let dialog, img, caption, counter, items = [], index = 0, opener = null;

// Drawn icon instead of a ← → character: the arrow glyphs aren't in the site font,
// so a fallback font with different metrics pushed them off-center.
const chevron = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function build() {
  dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.innerHTML = `
    <div class="lightbox-bar">
      <span class="lightbox-counter" aria-live="polite"></span>
      <button type="button" class="lightbox-close" data-i18n="gallery.close">Close</button>
    </div>
    <div class="lightbox-stage"><img alt=""></div>
    <p class="lightbox-caption"></p>
    <button type="button" class="lightbox-nav lightbox-prev" data-i18n-attr="aria-label:gallery.prev">${chevron('M15 18l-6-6 6-6')}</button>
    <button type="button" class="lightbox-nav lightbox-next" data-i18n-attr="aria-label:gallery.next">${chevron('M9 18l6-6-6-6')}</button>`;
  document.body.append(dialog);

  img = dialog.querySelector('.lightbox-stage img');
  caption = dialog.querySelector('.lightbox-caption');
  counter = dialog.querySelector('.lightbox-counter');

  dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.lightbox-prev').addEventListener('click', () => go(-1));
  dialog.querySelector('.lightbox-next').addEventListener('click', () => go(1));
  dialog.addEventListener('close', () => { document.body.style.overflow = ''; opener?.focus(); });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
  });
  // Click on the dark area (not the image or buttons) closes
  dialog.querySelector('.lightbox-stage').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) dialog.close();
  });

  // Swipe
  let startX = null;
  const stage = dialog.querySelector('.lightbox-stage');
  stage.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  stage.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });

  document.addEventListener('langchange', show);
}

function preload(i) {
  const item = items[(i + items.length) % items.length];
  if (item) new Image().src = item.src;
}

function show() {
  if (!dialog?.open || !items.length) return;
  const item = items[index];
  img.src = item.src;
  img.alt = item.alt || '';
  caption.textContent = item.alt || '';
  counter.textContent = t('gallery.counter', { n: index + 1, total: items.length });
  const multi = items.length > 1;
  dialog.querySelectorAll('.lightbox-nav').forEach((b) => { b.hidden = !multi; });
  preload(index + 1);
  preload(index - 1);
}

function go(step) {
  index = (index + step + items.length) % items.length;
  show();
}

export function openLightbox(list, start = 0) {
  if (!dialog) build();
  items = list;
  index = start;
  opener = document.activeElement;
  // translate the lightbox's own labels
  dialog.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  dialog.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    const [attr, key] = el.dataset.i18nAttr.split(':');
    el.setAttribute(attr, t(key));
  });
  document.body.style.overflow = 'hidden';
  dialog.showModal();
  show();
}
