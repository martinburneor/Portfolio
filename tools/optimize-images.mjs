// Turns original project images into web-ready versions.
//
//   npm run images                 -> processes every folder in docs/proyectos/
//   npm run images -- <project-id> -> processes only docs/proyectos/<project-id>/
//
// Source:  docs/proyectos/<id>/*.jpg|jpeg|png|webp|tif   (originals, not committed)
// Output:  assets/projects/<id>/full/01.jpg     (max 2000px long edge)
//          assets/projects/<id>/thumbs/01.jpg   (max 800px long edge)
//
// Files are numbered in natural order (img_2 comes before img_10).
// At the end it prints a JSON "images" array to paste into data/projects.json
// (fill in the alt texts there).

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC_ROOT = 'docs/proyectos';
const OUT_ROOT = 'assets/projects';
const SIZES = { full: 2000, thumbs: 800 };
const EXT = /\.(jpe?g|png|webp|tiff?)$/i;

const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

const only = process.argv[2];
const projects = fs.readdirSync(SRC_ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && (!only || d.name === only))
  .map((d) => d.name);

if (!projects.length) {
  console.error(only ? `No folder docs/proyectos/${only}` : 'No project folders found.');
  process.exit(1);
}

for (const id of projects) {
  const files = fs.readdirSync(path.join(SRC_ROOT, id)).filter((f) => EXT.test(f)).sort(natural);
  if (!files.length) { console.log(`- ${id}: no images, skipped`); continue; }

  const pad = Math.max(2, String(files.length).length);
  const manifest = [];

  for (const [size, max] of Object.entries(SIZES)) {
    fs.mkdirSync(path.join(OUT_ROOT, id, size), { recursive: true });
  }

  for (const [i, file] of files.entries()) {
    const name = `${String(i + 1).padStart(pad, '0')}.jpg`;
    const src = path.join(SRC_ROOT, id, file);
    let dims;
    for (const [size, max] of Object.entries(SIZES)) {
      const info = await sharp(src)
        .rotate() // respect camera orientation
        .resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: size === 'thumbs' ? 78 : 82, mozjpeg: true, progressive: true })
        .toFile(path.join(OUT_ROOT, id, size, name));
      if (size === 'full') dims = { w: info.width, h: info.height };
    }
    manifest.push({ file: name, ...dims, alt: { en: '', es: '' } });
    process.stdout.write(`  ${id}: ${i + 1}/${files.length}\r`);
  }

  console.log(`\n✓ ${id}: ${files.length} images -> ${OUT_ROOT}/${id}/`);
  console.log(`  "images": ${JSON.stringify(manifest)}\n`);
}
