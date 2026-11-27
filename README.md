# Portfolio — Martin Burneo Romero

Personal portfolio (Interactive Media Design, USFQ). Plain HTML, CSS and JavaScript, bilingual EN/ES.

**Live site:** https://martinburneor.github.io/Portfolio/

- Site code lives at the repo root and is published by GitHub Pages (branch `main`, folder `/ (root)`).
- `docs/` contains documents only (CVs, original project files).
- All project content is in [`data/projects.json`](data/projects.json); interface text is in [`lang/`](lang/).
- Development plan and how-tos: [PLAN.md](PLAN.md)

## Local preview
```bash
npm install      # first time only
npm run serve    # http://localhost:4321
```

## Add a project
1. Put the original images in `docs/proyectos/<id>/`
2. `npm run images -- <id>` → creates `assets/projects/<id>/full` and `thumbs`
3. Add an entry to `data/projects.json` (paste the printed `images` array, write EN/ES texts and alt texts)
4. `npm run check` (validates content, updates sitemap.xml)
5. `git push`
