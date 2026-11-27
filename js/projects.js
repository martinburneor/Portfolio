// Renders everything that comes from data/projects.json:
//   - featured cards   (index.html    -> #featured)
//   - filter + grid    (projects.html -> #filters, #project-grid)
//   - project detail   (project.html  -> #project, reads ?id=)
// Re-renders whenever the language changes.

import { t, loc } from './i18n.js';
import { openLightbox } from './gallery.js';

export const CATEGORIES = ['photo', 'video', 'web', 'game'];

// 'no-cache' = ask the server if the file changed (fast 304 if not), so content edits show up right away
const dataPromise = fetch('data/projects.json', { cache: 'no-cache' })
  .then((r) => r.json())
  .then((d) => d.projects);

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const base = (p) => p.imageBase || `assets/projects/${p.id}/`;
const catLabel = (c) => t(`cat.${c}`);
const paragraphs = (value) => {
  const v = loc(value);
  return (Array.isArray(v) ? v : String(v).split(/\n\s*\n/)).filter(Boolean);
};
const coverSrc = (p) => p.cover || (p.images?.[0] && `${base(p)}thumbs/${p.images[0].file}`) || '';

// ---------- cards ----------
// `tag` keeps the heading order valid: h3 under the home page's h2, h2 directly under the Work page's h1.
function card(p, i, tag = 'h3') {
  const meta = [catLabel(p.categories[0]), p.year].filter(Boolean).join(' · ');
  return `
    <a class="card reveal" style="--i:${i}" href="project.html?id=${encodeURIComponent(p.id)}">
      <div class="card-media">
        <img src="${esc(coverSrc(p))}" alt="${esc(loc(p.coverAlt))}" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async" width="800" height="600">
      </div>
      <div class="card-body">
        <${tag} class="card-title">${esc(loc(p.title))}</${tag}>
        <span class="card-meta">${esc(meta)}</span>
      </div>
    </a>`;
}

function renderFeatured(el, projects) {
  const featured = projects.filter((p) => p.featured);
  el.innerHTML = (featured.length ? featured : projects).slice(0, 6).map((p, i) => card(p, i)).join('');
}

// ---------- projects page ----------
let activeCat = new URLSearchParams(location.search).get('cat') || 'all';

function renderIndex(filtersEl, gridEl, projects) {
  const present = CATEGORIES.filter((c) => projects.some((p) => p.categories.includes(c)));
  if (!present.includes(activeCat)) activeCat = 'all';

  filtersEl.innerHTML = ['all', ...present].map((c) => `
    <button type="button" data-cat="${c}" aria-pressed="${c === activeCat}">
      ${esc(c === 'all' ? t('filter.all') : catLabel(c))}
    </button>`).join('');

  const list = activeCat === 'all' ? projects : projects.filter((p) => p.categories.includes(activeCat));
  gridEl.innerHTML = list.length ? list.map((p, i) => card(p, i, 'h2')).join('') : `<p class="empty">${esc(t('filter.empty'))}</p>`;

  filtersEl.onclick = (e) => {
    const btn = e.target.closest('button[data-cat]');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    const url = new URL(location.href);
    if (activeCat === 'all') url.searchParams.delete('cat'); else url.searchParams.set('cat', activeCat);
    history.replaceState(null, '', url);
    renderIndex(filtersEl, gridEl, projects);
  };
}

// ---------- project page ----------
function videoBlock(v, p, n) {
  const title = loc(v.title) || loc(p.title);
  const poster = v.poster || `https://i.ytimg.com/vi/${v.youtube}/hqdefault.jpg`;
  return `
    <figure class="video">
      <div class="video-frame">
        <button type="button" class="video-facade" data-youtube="${esc(v.youtube)}" data-title="${esc(title)}">
          <img src="${esc(poster)}" alt="" loading="${n < 2 ? 'eager' : 'lazy'}">
          <span class="play" aria-hidden="true"></span>
          <span class="visually-hidden">${esc(t('project.playVideo'))}: ${esc(title)}</span>
        </button>
      </div>
      <figcaption>${esc(title)}</figcaption>
    </figure>`;
}

function galleryBlock(p) {
  return `
    <div class="gallery">
      ${p.images.map((im, i) => {
        const wide = im.w && im.h && im.w / im.h > 2.2;
        return `
        <button type="button" class="gallery-item reveal${wide ? ' is-wide' : ''}" style="--i:${Math.min(i, 8)}" data-index="${i}">
          <img src="${esc(base(p))}thumbs/${esc(im.file)}" alt="${esc(loc(im.alt))}"
               ${im.w ? `width="${im.w}" height="${im.h}"` : ''} ${i < 3 ? `loading="eager"${i === 0 ? ' fetchpriority="high"' : ''}` : 'loading="lazy"'} decoding="async">
        </button>`;
      }).join('')}
    </div>`;
}

function renderProject(el, projects) {
  const id = new URLSearchParams(location.search).get('id');
  const i = projects.findIndex((p) => p.id === id);

  if (i === -1) {
    document.title = `${t('project.notFound')} — Martin Burneo Romero`;
    el.innerHTML = `
      <div class="container page-head">
        <h1 class="page-title">${esc(t('project.notFound'))}</h1>
        <p class="page-intro"><a href="projects.html" class="link-arrow">${esc(t('project.back'))}</a></p>
      </div>`;
    return;
  }

  const p = projects[i];
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const title = loc(p.title);
  document.title = `${title} — Martin Burneo Romero`;

  const meta = [
    ['project.course', loc(p.course)],
    ['project.client', loc(p.client)],
    ['project.year', p.year],
    ['project.role', loc(p.role)],
    ['project.tools', (p.tools || []).join(', ')],
  ].filter(([, v]) => v);

  const links = (p.links || []).map((l, n) => `
    <a class="btn${n ? ' btn--ghost' : ''}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(loc(l.label))} ↗</a>`).join('');

  el.innerHTML = `
    <article>
      <header class="container project-head">
        <div>
          <a class="back-link" href="projects.html">${esc(t('project.back'))}</a>
          ${p.confidential ? `<div><span class="badge">${esc(t('project.confidential'))}</span></div>` : ''}
          <p class="eyebrow">${esc(p.categories.map(catLabel).join(' · '))}</p>
          <h1 class="page-title">${esc(title)}</h1>
        </div>
        ${meta.length ? `<dl class="meta-list">${meta.map(([k, v]) => `<dt>${esc(t(k))}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
      </header>

      <div class="container">
        <div class="project-text">
          ${paragraphs(p.description).map((txt) => `<p>${esc(txt)}</p>`).join('')}
          ${links ? `<div class="btn-row">${links}</div>` : ''}
        </div>

        ${p.videos?.length ? `<div class="videos">${p.videos.map((v, n) => videoBlock(v, p, n)).join('')}</div>` : ''}
        ${p.images?.length ? galleryBlock(p) : ''}

        ${projects.length > 1 ? `
        <nav class="project-pager" aria-label="${esc(t('project.more'))}">
          ${prev.id !== next.id ? `<a href="project.html?id=${encodeURIComponent(prev.id)}"><small>← ${esc(t('project.prev'))}</small><strong>${esc(loc(prev.title))}</strong></a>` : ''}
          ${next.id !== p.id ? `<a href="project.html?id=${encodeURIComponent(next.id)}"><small>${esc(t('project.next'))} →</small><strong>${esc(loc(next.title))}</strong></a>` : ''}
        </nav>` : ''}
      </div>
    </article>`;

  // Gallery -> lightbox
  const gallery = el.querySelector('.gallery');
  if (gallery) {
    const full = p.images.map((im) => ({ src: `${base(p)}full/${im.file}`, alt: loc(im.alt) }));
    gallery.addEventListener('click', (e) => {
      const btn = e.target.closest('.gallery-item');
      if (btn) openLightbox(full, Number(btn.dataset.index));
    });
  }

  // Video facade -> YouTube player (loads only on click)
  el.querySelectorAll('.video-facade').forEach((btn) => {
    btn.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.youtube}?autoplay=1&rel=0`;
      iframe.title = btn.dataset.title;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      btn.replaceWith(iframe);
    });
  });
}

// ---------- boot ----------
async function render() {
  let projects;
  try {
    projects = await dataPromise;
  } catch (err) {
    console.error('Could not load data/projects.json', err);
    return;
  }
  const featured = document.getElementById('featured');
  const filters = document.getElementById('filters');
  const grid = document.getElementById('project-grid');
  const detail = document.getElementById('project');
  if (featured) renderFeatured(featured, projects);
  if (filters && grid) renderIndex(filters, grid, projects);
  if (detail) renderProject(detail, projects);
}

document.addEventListener('langchange', render);
