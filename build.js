const fs = require('node:fs');
let html = fs.readFileSync('index.html', 'utf8');
const siteArgument = process.argv.find(argument => argument.startsWith('--site='));
if (siteArgument) {
  const site = new URL(siteArgument.slice(7));
  if (site.protocol !== 'https:' || site.username || site.password || site.search || site.hash) throw new Error('Use a public HTTPS site URL without credentials, query, or fragment.');
  if (!site.pathname.endsWith('/')) site.pathname += '/';
  const escapedSite = site.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const imageUrl = new URL('share-preview.webp', site).href.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  html = html.replace('content="./share-preview.webp"', `content="${imageUrl}"`);
  html = html.replace('</head>', `  <meta property="og:url" content="${escapedSite}">\n  <link rel="canonical" href="${escapedSite}">\n</head>`);
}
html = html.replace('<link rel="stylesheet" href="styles.css">', () => `<style>${fs.readFileSync('styles.css', 'utf8')}</style>`);
for (const file of ['language.js', 'motion.js', 'vendor/qrcode-generator.min.js', 'creator.js', 'santa-art.js', 'scene.js', 'experience.js', 'interactions.js']) {
  html = html.replace(`<script src="${file}"></script>`, () => `<script>${fs.readFileSync(file, 'utf8').replace(/<\/script/gi, '<\\/script')}</script>`);
}
fs.mkdirSync('dist', { recursive: true });
for (const icon of ['favicon.ico', 'favicon.svg', 'favicon-16.png', 'apple-touch-icon.png']) {
  fs.copyFileSync(icon, 'dist/' + icon);
}
fs.writeFileSync('dist/sepucuk-natal.html', html);
fs.writeFileSync('dist/index.html', html);
fs.writeFileSync('dist/_headers', '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Permissions-Policy: accelerometer=(self), gyroscope=(self), magnetometer=(self)\n\n/*.html\n  Cache-Control: no-cache\n');
fs.writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\n');
if (fs.existsSync('preview/share-preview.webp')) fs.copyFileSync('preview/share-preview.webp', 'dist/share-preview.webp');
console.log(`Created dist/sepucuk-natal.html (${Buffer.byteLength(html)} bytes).`);
