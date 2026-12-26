import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Social crawlers read the initial HTML without running Angular. Use the same
// JSON Angular will fetch so the metadata always matches the deployed content.
const output = new URL('../dist/portfolio/browser/', import.meta.url);
const index = new URL('index.html', output);
const html = readFileSync(index, 'utf8');
const content = new URL('assets/content/', output);

// Catch editing mistakes before publication. Angular checks section fields at runtime.
let meta;
for (const file of readdirSync(content)) {
  if (!file.endsWith('.json')) continue;
  try {
    const data = JSON.parse(readFileSync(new URL(file, content), 'utf8'));
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('Expected a JSON object');
    }
    if (file === 'meta.json') meta = data;
  } catch (error) {
    throw new Error(`Invalid content in ${file}: ${error.message}`);
  }
}

if (!meta || ![meta.title, meta.description, meta.url, meta.ogImage].every(value =>
  typeof value === 'string' && value.trim())) {
  throw new Error('meta.json requires title, description, url and ogImage.');
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const title = escapeHtml(meta.title);
const description = escapeHtml(meta.description);
const canonical = escapeHtml(new URL(meta.url).href);
const image = escapeHtml(new URL(meta.ogImage, meta.url).href);
const tags = [
  `<title>${title}</title>`,
  `<meta name="description" content="${description}">`,
  `<link rel="canonical" href="${canonical}">`,
  `<meta property="og:title" content="${title}">`,
  `<meta property="og:description" content="${description}">`,
  `<meta property="og:url" content="${canonical}">`,
  `<meta property="og:image" content="${image}">`,
].join('\n  ');

const slot = /<title>\s*<\/title>/i;
if (!slot.test(html)) throw new Error('Expected an empty title in the Angular build output.');
writeFileSync(index, html.replace(slot, () => tags));
