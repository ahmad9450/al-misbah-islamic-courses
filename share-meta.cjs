// Resolve absolute social preview URLs during the Netlify build, before crawlers read the HTML.
const fs = require('node:fs');
const site = new URL(process.env.URL || process.env.DEPLOY_PRIME_URL);
if (site.protocol !== 'https:') throw new Error('Expected an HTTPS site URL');
const file = 'index.html';
const html = fs.readFileSync(file, 'utf8');
const original = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
const updated = html.replaceAll(original, site.origin + '/');
if (!updated.includes('property="og:image" content="' + site.origin + '/al-misbah-admission-banner.jpg"')) {
  throw new Error('Missing share image metadata');
}
fs.accessSync('al-misbah-admission-banner.jpg');
fs.writeFileSync(file, updated);
