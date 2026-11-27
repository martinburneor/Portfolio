// Shared layout: header (nav + language switch), footer, CV links.
// Every page loads this file: <script type="module" src="js/main.js"></script>

import { initI18n, setLang, getLang, LANGS } from './i18n.js';

export const SITE = {
  name: 'Martin Burneo Romero',
  email: 'martinburneor@gmail.com',
  github: 'https://github.com/martinburneor',
  linkedin: 'https://www.linkedin.com/in/martin-burneo-a83448440',
  // Add more profiles here; they appear in the footer automatically.
  // instagram: 'https://www.instagram.com/…',
  cv: {
    en: 'docs/CV/CV_Martin_Burneo_Romero_EN.pdf',
    es: 'docs/CV/CV_Martin_Burneo_Romero_ES.pdf',
  },
  // Profile photo for the About page (e.g. 'assets/img/profile.jpg', portrait ~4:5). Empty = hidden.
  photo: '',
  // Visitor stats (optional, free, no cookies): create a site at https://www.goatcounter.com
  // and put its code here, e.g. 'martinburneo' for martinburneo.goatcounter.com. Empty = off.
  goatcounter: '',
};

function loadAnalytics() {
  if (!SITE.goatcounter || location.hostname === 'localhost' || location.hostname === '127.0.0.1') return;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${SITE.goatcounter}.goatcounter.com/count`;
  document.head.append(s);
}

function renderHeader() {
  const page = document.body.dataset.page;
  const current = (name) => (page === name ? ' aria-current="page"' : '');
  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <a class="skip-link" href="#main" data-i18n="a11y.skip">Skip to content</a>
    <div class="container">
      <a class="brand" href="index.html">Martin Burneo<span>.</span></a>
      <nav class="nav" data-i18n-attr="aria-label:a11y.mainNav">
        <ul class="nav-links">
          <li><a href="projects.html"${current('projects')} data-i18n="nav.work">Work</a></li>
          <li><a href="about.html"${current('about')} data-i18n="nav.about">About</a></li>
        </ul>
        <div class="lang-switch" role="group" data-i18n-attr="aria-label:a11y.language">
          ${LANGS.map((l) => `<button type="button" data-lang="${l}" lang="${l}">${l.toUpperCase()}</button>`).join('')}
        </div>
      </nav>
    </div>`;
  document.body.prepend(header);

  header.querySelector('.lang-switch').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-lang]');
    if (btn) setLang(btn.dataset.lang);
  });
}

function renderFooter() {
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  const extra = [
    SITE.linkedin && `<li><a href="${SITE.linkedin}" target="_blank" rel="noopener">LinkedIn</a></li>`,
    SITE.instagram && `<li><a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram</a></li>`,
  ].filter(Boolean).join('');
  footer.innerHTML = `
    <div class="container">
      <ul class="footer-links">
        <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
        <li><a href="${SITE.github}" target="_blank" rel="noopener">GitHub</a></li>
        ${extra}
        <li><a data-cv-link target="_blank" rel="noopener" data-i18n="footer.cv">CV (PDF)</a></li>
      </ul>
      <p style="margin:0">© ${new Date().getFullYear()} ${SITE.name}</p>
    </div>`;
  document.body.append(footer);
}

function syncLangUI() {
  const lang = getLang();
  document.querySelectorAll('.lang-switch button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  });
  document.querySelectorAll('[data-cv-link]').forEach((a) => { a.href = SITE.cv[lang]; });
  document.querySelectorAll('[data-cv-link-other]').forEach((a) => {
    const other = LANGS.find((l) => l !== lang);
    a.href = SITE.cv[other];
  });
}

renderHeader();
renderFooter();
document.querySelectorAll('[data-profile-photo]').forEach((img) => {
  if (SITE.photo) { img.src = SITE.photo; img.hidden = false; }
});
document.addEventListener('langchange', syncLangUI);
initI18n();
loadAnalytics();
