import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = await readFile(path.join(root, 'index.html'), 'utf8');
const cname = (await readFile(path.join(root, 'CNAME'), 'utf8')).trim();

assert.equal(cname, 'consequences.locopro.pw');
assert.match(html, /Consequences on Coffman Street/);
assert.match(html, /Sunday, January 24, 2027/);
assert.match(html, /datetime="2027-01-24"/);
assert.match(html, /Historic Elks Lodge Ballroom/);
assert.match(html, /Longmont, Colorado/);
assert.match(html, /Doors 5:00 PM\. Bell 6:15 PM\./);
assert.match(html, /306 Coffman St/);
assert.match(html, /VIP ringside \$35/);
assert.match(html, /General admission \$20/);
assert.match(html, /href="https:\/\/tickets\.locopro\.pw\/"/);
assert.match(html, /class="event-logo"/);
assert.match(html, /src="webimages\/branding\/consequences-on-coffman-st\.svg"/);
assert.doesNotMatch(html, /class="street-sign"/);
assert.doesNotMatch(html, /Last Stand|August 30, 2026|BLACKFRIDAY/i);

const carouselOrder = ['Carter Cash', 'Zeak Gallent', 'Nicky Hyde', 'Adam Starling'];
const slides = [...html.matchAll(/<figure\b[^>]*\bdata-person="([^"]+)"[^>]*>/g)];
const controls = [...html.matchAll(/<button\b[^>]*\bdata-slide="(\d+)"[^>]*\baria-label="Show ([^"]+)"[^>]*>/g)];
assert.deepEqual(slides.map((slide) => slide[1]), carouselOrder, 'Hero order must end with Starling');
assert.deepEqual(controls.map((control) => control[2]), carouselOrder, 'Controls must match the photo order');
slides.forEach((slide, index) => {
  assert.ok(slide[0].includes(`aria-label="${index + 1} of 4: ${carouselOrder[index]}"`));
  assert.ok(slide[0].includes(`aria-hidden="${index === 0 ? 'false' : 'true'}"`));
  assert.equal(/\bis-active\b/.test(slide[0]), index === 0, 'Only Cash starts active');
  assert.equal(Number(controls[index][1]), index);
  assert.ok(controls[index][0].includes(`aria-pressed="${index === 0 ? 'true' : 'false'}"`));
});

const localRefs = [...html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)]
  .map((match) => match[1])
  .filter((ref) => !/^(?:https?:|data:|mailto:|tel:)/.test(ref));

for (const ref of localRefs) {
  const clean = ref.split('?')[0];
  const target = clean === './' ? 'index.html' : clean;
  await access(path.join(root, target), constants.R_OK);
}

console.log(`Verified title, event details, CNAME, Cash > Gallent > Hyde > Starling carousel order, and ${localRefs.length} local asset references.`);
