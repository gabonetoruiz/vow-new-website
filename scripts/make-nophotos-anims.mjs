// Builds the "no photos" copy of each scroll-story animation that contains photos.
// Usage: node scripts/make-nophotos-anims.mjs [dir]   (default: src/assets/anim/sports)
// The originals are never modified: <name>.html -> <name>.nophotos.html, every embedded
// JPEG replaced by a small brand-colour gradient. Files without photos are skipped.
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2] || 'src/assets/anim/sports';
const grad = (a, b) => 'data:image/svg+xml;base64,' + Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 10" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="16" height="10" fill="url(#g)"/></svg>`
).toString('base64');
const palette = [['#2B2F77', '#14213D'], ['#3B3F9A', '#1B1F5E'], ['#4A3F8F', '#241A5A'], ['#2D4CD7', '#14213D']];

for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.html') && !f.endsWith('.nophotos.html'))) {
  let n = 0;
  const html = fs.readFileSync(path.join(dir, f), 'utf8')
    .replace(/data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+/g, () => { const p = palette[n++ % palette.length]; return grad(p[0], p[1]); });
  if (!n) continue;
  fs.writeFileSync(path.join(dir, f.replace(/\.html$/, '.nophotos.html')), html);
  console.log(`${f}: ${n} photo(s) replaced`);
}
