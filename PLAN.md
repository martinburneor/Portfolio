# Portfolio — Development Plan

Personal portfolio for Martín Burneo Romero, Interactive Media Design student at Universidad San Francisco de Quito (USFQ).

**Decisions made**
| Topic | Decision |
|---|---|
| Stack | Plain **HTML + CSS + JavaScript**, with no framework and no build step |
| Languages | **English + Spanish**, with a language switch (EN/ES) in the header |
| Hosting | **GitHub Pages** from `https://github.com/martinburneor/Portfolio`, live at `https://martinburneor.github.io/Portfolio/` |
| Videos | **Embedded from YouTube** (uploading them is a to-do) |
| CV | EN + ES, source files in `docs/CV/*.docx`, published as PDF downloads |
| Project types | Photography, Video, Websites (live link or screenshots only), Videogames |

---

## 1. Current assets

| Path | Content | Action |
|---|---|---|
| `docs/proyectos/FinalFoto/` | 18 B&W landscape photos, 1–2 MB each | Export web versions: large (~2000px) and thumbnail (~800px) |
| `docs/proyectos/Mediosemestre_V&M/` | 2 videos, `*_Salud.mp4` (21 MB) | **TO-DO:** upload to YouTube. Then keep the `.mp4` files out of git |
| `docs/CV/CV_Martin_Burneo_Romero_EN.docx` / `_ES.docx` | CVs | Export to PDF (Word is installed, so this can be scripted) |

---

## 2. Architecture

### Hosting setup
- GitHub Pages → **Deploy from a branch** → `main` / **`/docs` folder**. The `docs/` folder *is* the website, so no build step or Actions workflow is needed.
- The site lives under `/Portfolio/`, so **every link and asset path must be relative** (`css/styles.css`, never `/css/styles.css`).
- GitHub Pages is **case-sensitive**: `Foto_1.JPG` ≠ `foto_1.jpg`. Use lowercase, hyphenated file names with no spaces, accents or `&`.

> ⚠️ **Access:** the GitHub CLI on this computer is logged in as `MBurneoestud`, which only has **read** access to `martinburneor/Portfolio`. Before the first push, either log in as `martinburneor` (`gh auth login`) or add `MBurneoestud` as a collaborator with write access.

### File structure
```
portafolio/
├─ PLAN.md
├─ README.md
├─ .gitignore                  ← *.mp4, raw exports, .psd, Thumbs.db, ~$*.docx
└─ docs/                       ← published website root
   ├─ index.html               Home: intro + featured projects
   ├─ projects.html            All projects + category filter
   ├─ project.html             ONE template for every project → project.html?id=fotografia-final
   ├─ about.html               Bio, skills/tools, education, CV downloads
   ├─ 404.html
   ├─ css/
   │  └─ styles.css            design tokens (colors, type, spacing) + layout
   ├─ js/
   │  ├─ i18n.js               language switch
   │  ├─ projects.js           renders cards, filter and project page from JSON
   │  ├─ gallery.js            lightbox (keyboard + swipe)
   │  └─ main.js               nav, mobile menu, shared header/footer
   ├─ data/
   │  └─ projects.json         all project info, in both languages
   ├─ lang/
   │  ├─ en.json               UI text (menu, buttons, headings)
   │  └─ es.json
   ├─ img/                     logo, profile photo, favicon, og-image
   ├─ CV/
   │  ├─ CV_Martin_Burneo_Romero_EN.pdf
   │  └─ CV_Martin_Burneo_Romero_ES.pdf
   └─ proyectos/
      ├─ fotografia-final/     (renamed from FinalFoto)
      │  ├─ thumbs/  01.jpg …
      │  └─ full/    01.jpg …
      └─ salud-video/          (renamed from Mediosemestre_V&M, poster image only)
```

### How projects work (data-driven)
Every project is one entry in `data/projects.json`. JavaScript builds the cards, the filter and the project page from it, so **adding a project = add an image folder + add a JSON entry**. No HTML to copy.

```json
{
  "id": "fotografia-final",
  "type": "photo",
  "year": 2024,
  "featured": true,
  "cover": "proyectos/fotografia-final/thumbs/01.jpg",
  "title":       { "en": "Final Photography Project", "es": "Proyecto Final de Fotografía" },
  "course":      { "en": "Photography", "es": "Fotografía" },
  "description": { "en": "…", "es": "…" },
  "role":        { "en": "Photography & editing", "es": "Fotografía y edición" },
  "tools": ["Lightroom"],
  "images": ["01.jpg", "02.jpg", "…"],
  "youtube": null,
  "link": null,
  "confidential": false
}
```

### What each project type shows
| Type | Display | Notes |
|---|---|---|
| **Photo** | Grid gallery + fullscreen lightbox | Lazy-loaded thumbnails, full size opens on click |
| **Video** | YouTube embed via `youtube-nocookie.com` | Shows a thumbnail first and loads the player only on click (faster, more private) |
| **Website: public** | Screenshots + "Visit site" button (`link`) | Optional mobile/desktop mockups |
| **Website: confidential** | Screenshots only, `"confidential": true` shows an "In development / private" label | **Inventory system (university equipment rental):** use fake/demo data in the screenshots and blur names, emails, IDs and URLs. No live link, no repo link |
| **Videogame** | Gameplay video (YouTube) + screenshots + "Play" button | Host playable builds on **itch.io** (free) and link or embed them. Unity WebGL builds are often too heavy for the repo |

### Bilingual approach (language switch)
- An **EN | ES** toggle in the header, using hand-written translations rather than Google Translate. Machine translation would garble design vocabulary and look unprofessional, and the toggle is instant with no third-party scripts.
- UI text: elements carry `data-i18n="nav.projects"` and their text comes from `lang/en.json` / `lang/es.json`.
- Project text: the `{ "en": …, "es": … }` fields in `projects.json`.
- First visit uses the browser language (`navigator.language`). The choice is saved in `localStorage` and sets `<html lang="…">`.
- The CV download button points to the PDF in the active language.
- Optional extra: a Google Translate widget for other languages. Not recommended.

### Images (no build tool, so optimize before committing)
- Export from Lightroom/Photoshop, or with [Squoosh](https://squoosh.app) (free):
  - `full/`: 2000px long edge, JPG quality ~80 (≈300–500 KB)
  - `thumbs/`: 800px long edge (≈80–120 KB)
- Optional helper: a small local Node script that does this in bulk. It's a dev tool only and the site stays plain HTML.
- Every image gets `alt` text, plus `loading="lazy"`, `width` and `height` attributes.

---

## 3. Site pages

| Page | Content |
|---|---|
| **Home** | Name, one-line statement (EN/ES), 3–6 featured projects, link to all work |
| **Projects** | Grid of all projects, filter: All / Photography / Video / Web / Games |
| **Project** | Title, meta (course, year, role, tools), hero, concept text, gallery or video or links, previous/next |
| **About** | Photo, bio, skills & software, education (USFQ), CV EN/ES download |
| **Footer (all pages)** | Email, LinkedIn, Instagram, Behance/itch.io/GitHub, language switch |
| **404** | Friendly "not found" page with a link home |

---

## 4. Phases

### Phase 0: Setup
- [ ] Fix GitHub access (see the ⚠️ note above)
- [ ] `git init`, `.gitignore`, connect the remote `martinburneor/Portfolio`, first commit
- [ ] Rename the project folders (`FinalFoto` → `fotografia-final`, `Mediosemestre_V&M` → `salud-video`)
- [ ] Convert the CVs to PDF
- [ ] Placeholder `docs/index.html`, push, enable Pages (`main` / `/docs`), confirm the URL loads

### Phase 1: Content (your part)
- [ ] **TO-DO: upload both `Salud` videos to YouTube** (Public or Unlisted) and copy the video IDs
- [ ] Per project: title, course, year, role, tools, 1–3 paragraph description, **in EN and ES**
- [ ] Choose the cover image for each project
- [ ] Bio (EN/ES), profile photo, social links, contact email
- [ ] Inventory system: anonymized screenshots
- [ ] Videogames: gameplay videos, screenshots, itch.io pages
- [ ] Other websites: URLs + screenshots

### Phase 2: Visual design
- [ ] Moodboard (3–5 reference portfolios)
- [ ] Wordmark/logo, 2 typefaces (Google Fonts), palette. The B&W photography suggests a monochrome base with one accent color
- [ ] Figma wireframes: home, projects, project page, about, plus mobile versions
- [ ] Interaction details: card hover, page fade transitions, lightbox; respect `prefers-reduced-motion`

### Phase 3: Build
- [ ] `styles.css`: tokens, typography, grid, responsive breakpoints, dark-friendly palette
- [ ] Shared header/footer + mobile menu
- [ ] `i18n.js` + `en.json` / `es.json`
- [ ] `projects.json` with the first two projects
- [ ] Home + Projects page (cards, filter)
- [ ] `project.html` template: photo gallery, YouTube embed, website, game variants
- [ ] Lightbox (arrows, Esc, swipe)
- [ ] About page + CV buttons
- [ ] 404 page

### Phase 4: Polish
- [ ] Test on phone, tablet and desktop in Chrome, Safari and Firefox
- [ ] Accessibility: alt text, keyboard navigation, focus styles, contrast
- [ ] SEO/sharing: `<title>`, meta description, Open Graph image (link previews on WhatsApp/LinkedIn), favicon, `hreflang`
- [ ] Lighthouse 90+ (image sizes, lazy loading)
- [ ] Check every link works under `/Portfolio/` (relative paths)

### Phase 5: Launch & maintenance
- [ ] Share the link on LinkedIn, Instagram and the USFQ profile
- [ ] Optional: free analytics (GoatCounter), custom domain later
- [ ] **Adding a project:** create `docs/proyectos/<id>/` with images, add an entry to `projects.json`, then `git push`. Live in about 1 minute

---

## 5. Daily workflow
```bash
# preview locally (any of these):
#   VS Code "Live Server" extension, or
npx serve docs
git add .
git commit -m "Add project: …"
git push          # GitHub Pages republishes automatically
```
Note: opening the HTML files with a double-click (`file://`) won't load the JSON files. Always use a local server.
