// Language switch (EN / ES).
//
// - Static text:  <h1 data-i18n="home.title">Fallback English</h1>
// - Attributes:   <a data-i18n-attr="aria-label:nav.home">        (several: "a:key;b:key2")
// - In JS:        t('key'), loc({ en: '…', es: '…' })
// - Language order: ?lang=xx in the URL > saved choice > browser language > English.

export const LANGS = ['en', 'es'];
const STORE_KEY = 'lang';
const dictionaries = {};
let current = 'en';

function detect() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(fromUrl)) return fromUrl;
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch { /* storage blocked */ }
  return (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
}

async function load(lang) {
  if (!dictionaries[lang]) {
    const res = await fetch(`lang/${lang}.json`, { cache: 'no-cache' }); // always check for edits
    dictionaries[lang] = await res.json();
  }
  return dictionaries[lang];
}

export const getLang = () => current;

/** Translate a dotted key, e.g. t('nav.work'). Supports {placeholders}. */
export function t(key, vars = {}) {
  const value = dictionaries[current]?.[key] ?? dictionaries.en?.[key] ?? key;
  return value.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

/** Pick the current language from a { en, es } object (or return a plain string as is). */
export function loc(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return value[current] ?? value.en ?? '';
}

export function apply(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    });
  });
  const titleKey = document.body.dataset.titleKey;
  if (titleKey) document.title = `${t(titleKey)} — Martin Burneo Romero`;
}

export async function setLang(lang) {
  if (!LANGS.includes(lang)) return;
  await Promise.all([load('en'), load(lang)]);
  current = lang;
  document.documentElement.lang = lang;
  try { localStorage.setItem(STORE_KEY, lang); } catch { /* storage blocked */ }
  apply();
  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
}

export async function initI18n() {
  try {
    await setLang(detect());
  } finally {
    document.documentElement.classList.remove('i18n-pending');
  }
}
