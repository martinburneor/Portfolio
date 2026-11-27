# Portfolio — Development Plan

Personal portfolio for Martin Burneo Romero, Interactive Media Design student at Universidad San Francisco de Quito (USFQ).

**Decisions made**
| Topic | Decision |
|---|---|
| Stack | Plain **HTML + CSS + JavaScript**, with no framework and no build step |
| Languages | **English + Spanish**, with a language switch (EN/ES) in the header |
| Hosting | **GitHub Pages** from `https://github.com/martinburneor/Portfolio` (branch `main`, folder **`/ (root)`**), live at `https://martinburneor.github.io/Portfolio/` |
| Folder roles | Site code lives at the **repo root**. `docs/` holds **only documents and source material** (CVs, original project files) |
| Videos | **Embedded from YouTube** |
| CV | EN + ES, `docs/CV/*.docx` (source) + `*.pdf` (linked from the site) |
| Project types | Photography, Video, Websites (live link or screenshots only), Videogames |

---

## 1. Assets

| Path | Content | Status |
|---|---|---|
| `docs/proyectos/fotografia-final/` | 18 B&W original photos (not committed) | ✅ Web versions in `assets/projects/fotografia-final/` |
| `docs/proyectos/salud-video/` | 2 original `.mp4` files (not committed) | ✅ On YouTube (`yHUcEdb2cCQ`, `Xwp_ap3dQSw`), posters in `assets/projects/salud-video/` |
| `docs/CV/` | CV EN/ES, `.docx` + `.pdf` | ✅ Linked from About page, footer and home |

---

## 2. Architecture

### Hosting setup
- GitHub Pages → **Deploy from a branch** → `main` / **`/ (root)`**.
- The site lives under `/Portfolio/`, so **every link and asset path must be relative** (`css/styles.css`, never `/css/styles.css`). The only exception is `404.html`, which uses `/Portfolio/...` because it can be served at any URL depth.
- GitHub Pages is **case-sensitive**: `Foto_1.JPG` ≠ `foto_1.jpg`. Use lowercase, hyphenated file names with no spaces, accents or `&`.
- `.nojekyll` makes GitHub serve the files exactly as they are.

### File structure
```
portafolio/
├─ index.html            Home: name, statement, panorama, featured projects, short bio
├─ projects.html         All projects + category filter (?cat=photo|video|web|game)
├─ project.html          ONE template for every project → project.html?id=<id>
├─ about.html            Bio, education, experience, awards, skills, CV downloads
├─ 404.html
├─ css/styles.css        design tokens (colors, type, spacing) + all styles
├─ js/
│  ├─ lang-early.js      hides text until Spanish loads (no flash of English)
│  ├─ i18n.js            language switch (t(), loc(), data-i18n)
│  ├─ main.js            shared header/footer, social links, CV links  ← edit SITE here
│  ├─ projects.js        cards, filter, project page (gallery, YouTube, links)
│  └─ gallery.js         fullscreen lightbox (arrows, Esc, swipe)
├─ data/projects.json    ALL project content, in EN + ES
├─ lang/en.json, es.json interface text
├─ assets/
│  ├─ img/               favicon, og-image (link preview)
│  └─ projects/<id>/     web-ready images: full/ (≤2000px) + thumbs/ (≤800px)
├─ tools/optimize-images.mjs   dev tool: originals → web images
├─ docs/                 documents only: CV/, proyectos/ (originals, mostly git-ignored)
├─ package.json          dev tooling only (sharp, local server)
├─ PLAN.md, README.md
└─ .gitignore, .nojekyll
```

### How projects work (data-driven)
Every project is one entry in `data/projects.json`, and the array order is the display order. JavaScript builds the cards, the filter and the project page from it. No HTML to copy.

```jsonc
{
  "id": "my-project",                      // URL: project.html?id=my-project, image folder name
  "categories": ["web"],                   // photo | video | web | game (first one shows on the card)
  "year": 2026,
  "featured": true,                        // shown on the home page (max 6)
  "confidential": false,                   // true → "Private project · in development" badge
  "title":       { "en": "…", "es": "…" },
  "course":      { "en": "…", "es": "…" }, // optional
  "client":      { "en": "…", "es": "…" }, // optional (who the work was for)
  "role":        { "en": "…", "es": "…" }, // optional
  "tools": ["Figma", "React"],             // optional
  "cover": "assets/projects/my-project/thumbs/01.jpg",
  "coverAlt":    { "en": "…", "es": "…" },
  "description": { "en": ["Paragraph 1", "Paragraph 2"], "es": ["…", "…"] },
  "videos": [ { "youtube": "VIDEO_ID", "title": { "en": "…", "es": "…" }, "poster": "optional.jpg" } ],
  "images": [ { "file": "01.jpg", "w": 1800, "h": 1205, "alt": { "en": "…", "es": "…" } } ],
  "links":  [ { "url": "https://…", "label": { "en": "Visit site", "es": "Ver sitio" } } ]
}
```
Leave out any field that doesn't apply: `videos`, `images`, `links`, `course`, `role` and `tools` are all optional.

### What each project type shows
| Type | Fields to use | Notes |
|---|---|---|
| **Photo** | `images` | Grid + lightbox. Images wider than 2.2:1 (panoramas) span the full row |
| **Video** | `videos` | YouTube thumbnail first; the player (`youtube-nocookie.com`) loads only on click |
| **Website: public** | `images` (screenshots) + `links` | First link is a filled button, the rest are outlined |
| **Website: confidential** | `images` + `"confidential": true`, **no links** | **Inventory system:** fake/demo data in screenshots, blur names, emails, IDs and URLs |
| **Videogame** | `videos` (gameplay) + `images` + `links` (itch.io) | Host playable builds on itch.io; WebGL builds are too heavy for the repo |

### Bilingual approach
- **EN | ES** switch in the header, using hand-written translations (no machine translation).
- Interface text: `data-i18n="key"` → `lang/en.json` / `lang/es.json`. Attributes: `data-i18n-attr="alt:key"`.
- Project text: `{ "en": …, "es": … }` fields in `projects.json`.
- Language order: `?lang=es` in the URL > saved choice > browser language > English.
- CV buttons always point to the PDF in the active language.

### Images
```bash
# 1. Put originals in docs/proyectos/<id>/
# 2. Run:
npm run images -- <id>
# 3. Paste the printed "images" array into data/projects.json and write the alt texts
```
The originals of `fotografia-final` are git-ignored. For a new project, add its originals to `.gitignore` too if they are large.

---

## 3. Phases

### Phase 0: Setup ✅
- [x] GitHub access (collaborator)
- [x] `git init`, `.gitignore`, remote, first commit
- [x] Rename project folders, CVs to PDF
- [x] GitHub Pages enabled

### Phase 1: Content (your part)
- [x] Upload both `Salud` videos to YouTube
- [ ] **Review the draft project texts** in `data/projects.json` (see "To verify" below)
- [ ] Profile photo for the About page
- [x] LinkedIn
- [ ] Other social links (Instagram, Behance, itch.io): add them in `js/main.js` → `SITE`
- [ ] Inventory system: anonymized screenshots + EN/ES text
- [ ] Videogames: gameplay videos (YouTube), screenshots, itch.io pages
- [ ] Other websites: URLs + screenshots
- [ ] Other photography and video projects

**To verify (drafts written from the CV and the files):**
- ~~Photography project~~ ✅ confirmed and updated (Ansel Adams reference, intent, and location in every caption added)
- ~~Health clips~~ ✅ confirmed and updated

### Phase 2: Visual design (base built, ready for your adjustments)
- [x] Base identity: monochrome palette + CV red accent, Space Grotesk + Inter, light/dark mode
- [ ] Personal wordmark/logo (currently text "Martin Burneo." and an "MB" favicon)
- [ ] Adjust tokens at the top of `css/styles.css` (colors, fonts, spacing) to your own design

### Phase 3: Build ✅
- [x] `styles.css`: tokens, typography, grid, responsive, light/dark
- [x] Shared header/footer, language switch
- [x] `i18n.js` + `en.json` / `es.json`
- [x] `projects.json` with the first two projects
- [x] Home, Projects (filter), Project template (gallery, YouTube, links, confidential badge, prev/next)
- [x] Lightbox (arrows, Esc, swipe, counter, captions)
- [x] About page + CV buttons, 404 page
- [x] Image optimizer script

### Phase 4: Polish
- [x] Lighthouse audit on the live site (mobile): **99–100 in all four categories on every page** (first paint ≈0.9 s, LCP ≤1.7 s, no layout shift)
- [x] Self-hosted fonts (removed the render-blocking Google Fonts request), eager-loaded first images
- [x] Automated QA at 360 / 768 / 1366px: no console or network errors, no horizontal overflow, every image has alt text, one h1 per page, no broken internal links
- [x] Keyboard: skip link first, visible focus outline, lightbox opens with Enter, ← → navigate, Esc closes and returns focus
- [x] Language switch persists across pages; CV links follow the active language
- [x] Tested WebP: no size gain for these grainy B&W photos, so the site stays on optimized JPG
- [ ] Test on real phones (iOS Safari, Android Chrome) and Firefox (your part)
- [ ] Check link previews by pasting the URL into WhatsApp / LinkedIn (your part)

### Phase 5: Launch & maintenance
Built:
- [x] `npm run check`: content checker (missing translations, missing image files, empty alt text, bad YouTube ids, unknown categories, lang key mismatches)
- [x] `sitemap.xml`, regenerated by `npm run check` whenever projects are added or removed
- [x] Optional visitor stats: set `goatcounter` in `js/main.js` → `SITE` (off until you add your code)

Your part (launch):
- [ ] Add the site URL to the GitHub repo: repo page → ⚙ next to "About" → Website (needs the `martinburneor` account)
- [ ] Add it to LinkedIn: Profile → Contact info → Website, and Featured → Add link
- [ ] Post on LinkedIn / Instagram (drafts provided in the chat)
- [ ] Google Search Console (free): add property `https://martinburneor.github.io/Portfolio/` (URL prefix), verify with the HTML-file method, submit `sitemap.xml`
- [ ] Optional: GoatCounter account → put the code in `SITE.goatcounter`
- [ ] Optional, later: custom domain (~$10–15/year) → Settings → Pages → Custom domain

Known limitation: link previews (WhatsApp, LinkedIn) show the site-wide image and title for every page, including project pages, because previews don't run JavaScript. If a project needs its own preview, it would need its own static HTML page.

---

## 4. Maintenance workflow

### Daily
```bash
npm install          # first time only (installs the image tool)
npm run serve        # preview at http://localhost:4321
npm run check        # validate content + update sitemap — before every push
git add .
git commit -m "Add project: …"
git push             # GitHub Pages republishes in ~1 minute
```
Opening the HTML files by double-click (`file://`) won't load the JSON data. Always use the local server (or VS Code "Live Server").

### Adding a project (checklist)
1. Originals in `docs/proyectos/<id>/` (lowercase-hyphen id; add large originals to `.gitignore`)
2. `npm run images -- <id>` → paste the printed `images` array into `data/projects.json`
3. Fill in EN + ES: title, description, course/client/role/tools as relevant, alt text for every image, `coverAlt`
4. Videos: upload to YouTube, use the 11-character id (the part after `youtu.be/`)
5. Confidential work: `"confidential": true`, screenshots with fake data, no links
6. `npm run check` → fix anything it reports → preview → push

### Updating the CV
Edit the `.docx` in `docs/CV/`, export to PDF with the **same file name**, push. The site links update automatically.

### Caching
Project text and translations update on a normal reload. CSS/JS changes may take up to 10 minutes to show for returning visitors (GitHub Pages cache); Ctrl + Shift + R forces it.
