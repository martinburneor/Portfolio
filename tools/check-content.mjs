// Content checker + sitemap generator.
//
//   npm run check
//
// Run it before every `git push` that adds or edits a project. It checks:
//   - data/projects.json: required fields, EN + ES text, valid categories, unique ids,
//     image/cover files exist, alt text in both languages, YouTube ids, link URLs
//   - lang/en.json and lang/es.json have the same keys
// and then rewrites sitemap.xml with every page and project.
// Exit code 1 if there are errors (warnings don't fail).

import fs from 'node:fs';

const SITE_URL = 'https://martinburneor.github.io/Portfolio/';
const CATEGORIES = ['photo', 'video', 'web', 'game'];
const LANGS = ['en', 'es'];

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

function readJson(path) {
  try {
    return JSON.parse(fs.readFileSync(path, 'utf8'));
  } catch (e) {
    err(path, `invalid JSON (${e.message})`);
    return null;
  }
}

// Bilingual field: { en: '…', es: '…' } (or arrays of paragraphs for description)
function checkLoc(where, value, { required = true } = {}) {
  if (value == null) { if (required) err(where, 'missing'); return; }
  if (typeof value !== 'object') { err(where, 'must be { "en": …, "es": … }'); return; }
  for (const l of LANGS) {
    const v = value[l];
    const empty = v == null || (Array.isArray(v) ? v.join('').trim() === '' : String(v).trim() === '');
    if (empty) err(where, `"${l}" text is missing`);
  }
}

const fileExists = (where, path) => { if (!fs.existsSync(path)) err(where, `file not found: ${path}`); };

// ---------- projects.json ----------
const data = readJson('data/projects.json');
const projects = data?.projects;
if (data && !Array.isArray(projects)) err('data/projects.json', 'needs a "projects" array');

const seen = new Set();
for (const [n, p] of (projects || []).entries()) {
  const where = `project #${n + 1} (${p.id || 'no id'})`;

  if (!p.id) err(where, 'missing "id"');
  else {
    if (!/^[a-z0-9-]+$/.test(p.id)) err(where, 'id must be lowercase letters, numbers and hyphens only');
    if (seen.has(p.id)) err(where, 'duplicate id');
    seen.add(p.id);
  }

  if (!Array.isArray(p.categories) || !p.categories.length) err(where, 'needs "categories", e.g. ["photo"]');
  else p.categories.filter((c) => !CATEGORIES.includes(c)).forEach((c) => err(where, `unknown category "${c}" (use ${CATEGORIES.join(', ')})`));

  if (p.year && !/^\d{4}$/.test(String(p.year))) err(where, 'year must be 4 digits');
  checkLoc(`${where} title`, p.title);
  checkLoc(`${where} description`, p.description);
  for (const f of ['course', 'client', 'role']) checkLoc(`${where} ${f}`, p[f], { required: false });

  const base = p.imageBase || `assets/projects/${p.id}/`;

  if (p.cover) {
    if (!/^https?:/.test(p.cover)) fileExists(`${where} cover`, p.cover);
    checkLoc(`${where} coverAlt`, p.coverAlt);
  } else if (!p.images?.length) {
    warn(where, 'no "cover" and no images: the card will have no picture');
  }

  for (const [i, im] of (p.images || []).entries()) {
    const w = `${where} image ${i + 1}`;
    if (!im.file) { err(w, 'missing "file"'); continue; }
    fileExists(w, `${base}full/${im.file}`);
    fileExists(w, `${base}thumbs/${im.file}`);
    checkLoc(`${w} alt`, im.alt);
    if (!im.w || !im.h) warn(w, 'missing "w"/"h" (copy them from the npm run images output)');
  }

  for (const [i, v] of (p.videos || []).entries()) {
    const w = `${where} video ${i + 1}`;
    if (!/^[\w-]{11}$/.test(v.youtube || '')) err(w, `"youtube" must be the 11-character video id (got "${v.youtube}")`);
    if (v.poster && !/^https?:/.test(v.poster)) fileExists(w, v.poster);
    checkLoc(`${w} title`, v.title, { required: false });
  }

  for (const [i, l] of (p.links || []).entries()) {
    const w = `${where} link ${i + 1}`;
    if (!/^https?:\/\//.test(l.url || '')) err(w, '"url" must start with https://');
    checkLoc(`${w} label`, l.label);
  }

  if (p.confidential && p.links?.length) warn(where, 'confidential project has links — make sure none point to the private system');
  if (!p.images?.length && !p.videos?.length && !p.links?.length) warn(where, 'no images, videos or links to show');
}

if (projects && projects.filter((p) => p.featured).length > 6) warn('data/projects.json', 'more than 6 featured projects: the home page shows only the first 6');

// ---------- lang files ----------
const dicts = Object.fromEntries(LANGS.map((l) => [l, readJson(`lang/${l}.json`)]));
if (dicts.en && dicts.es) {
  for (const [a, b] of [['en', 'es'], ['es', 'en']]) {
    Object.keys(dicts[a]).filter((k) => !(k in dicts[b])).forEach((k) => err(`lang/${b}.json`, `missing key "${k}" (present in ${a}.json)`));
  }
  for (const l of LANGS) Object.entries(dicts[l]).filter(([, v]) => !String(v).trim()).forEach(([k]) => err(`lang/${l}.json`, `empty text for "${k}"`));
}

// ---------- sitemap ----------
if (!errors.length && projects) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = ['', 'projects.html', 'about.html', ...projects.map((p) => `project.html?id=${p.id}`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generated by tools/check-content.mjs (npm run check). Do not edit by hand. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE_URL}${u.replace(/&/g, '&amp;')}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
  const old = fs.existsSync('sitemap.xml') ? fs.readFileSync('sitemap.xml', 'utf8') : '';
  // only rewrite when the list of URLs changed, so the file doesn't change on every run
  const strip = (s) => s.replace(/<lastmod>[^<]*<\/lastmod>/g, '');
  if (strip(old) !== strip(xml)) { fs.writeFileSync('sitemap.xml', xml); console.log(`sitemap.xml updated (${urls.length} pages)`); }
}

// ---------- report ----------
warnings.forEach((w) => console.log(`⚠  ${w}`));
errors.forEach((e) => console.log(`✗  ${e}`));
console.log(errors.length
  ? `\n${errors.length} error(s). Fix them before pushing.`
  : `\n✓ Content OK: ${projects?.length ?? 0} projects, ${(projects || []).reduce((n, p) => n + (p.images?.length || 0), 0)} images, ${warnings.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
