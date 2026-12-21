const fs = require('node:fs');
const { createHash } = require('node:crypto');
// Run from the repository root. The HTML defines the order of styles and scripts.
let html = fs.readFileSync('index.html', 'utf8');
fs.mkdirSync('dist', { recursive: true });

function copyAsset(source) {
  const filename = source.split('/').pop();
  fs.copyFileSync(source, 'dist/' + filename);
  return filename;
}

// Preserve public icon URLs even though the sources are grouped by purpose.
html = html.replace(
  /href="(assets\/icons\/[\w.-]+)"/g,
  (_, source) => 'href="' + copyAsset(source) + '"',
);
// The README links to this film. The card itself never requests it.
copyAsset('assets/promo/christmas-card-preview.mp4');
const preview = copyAsset('assets/images/share-preview.webp');
let imageUrl = './' + preview;

const siteArgument = process.argv.find((argument) => argument.startsWith('--site='));
if (siteArgument) {
  const site = new URL(siteArgument.slice(7));
  if (site.protocol !== 'https:' || site.username || site.password || site.search || site.hash)
    throw new Error('Use a public HTTPS site URL without credentials, query, or fragment.');
  if (!site.pathname.endsWith('/')) site.pathname += '/';
  const escapedSite = site.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  imageUrl = new URL(preview, site).href.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  html = html.replace(
    '</head>',
    `  <meta property="og:url" content="${escapedSite}">\n  <link rel="canonical" href="${escapedSite}">\n</head>`,
  );
}
html = html.replace(
  'content="assets/images/share-preview.webp"',
  () => 'content="' + imageUrl + '"',
);

// Inline local sources only. Replacement functions preserve literal dollar signs in the artwork.
html = html.replace(
  /<link\s+rel="stylesheet"\s+href="(src\/styles\/[\w-]+\.css)"\s*\/?>/g,
  (_, file) => {
    const css = fs.readFileSync(file, 'utf8');
    // Remove indentation only from stylesheets. Preserve the spaces in ASCII strings.
    return '<style>\n' + css.replace(/^[ \t]+/gm, '').replace(/\n{2,}/g, '\n') + '\n</style>';
  },
);
html = html.replace(
  /<script\s+src="((?:src|vendor)\/[\w./-]+\.js)"\s*>\s*<\/script>/g,
  (_, file) => {
    const script = fs.readFileSync(file, 'utf8').replace(/<\/script/gi, '<\\/script');
    return '<script>\n' + script + '\n</script>';
  },
);

if (/<script\s+src=|<link\s+rel="stylesheet"/.test(html)) {
  throw new Error('Unbundled script or stylesheet. Check the paths in index.html.');
}

// Cache the standalone site as one version, including its install assets.
const worker = fs.readFileSync('src/offline/service-worker.js', 'utf8');
const version = createHash('sha256').update(html).update(worker);
for (const source of [
  'src/offline/app.webmanifest',
  'assets/icons/app-192.png',
  'assets/icons/app-512.png',
]) {
  copyAsset(source);
  version.update(fs.readFileSync(source));
}
fs.writeFileSync(
  'dist/service-worker.js',
  worker.replace('BUILD_VERSION', version.digest('hex').slice(0, 16)),
);

fs.writeFileSync('dist/sepucuk-natal.html', html);
fs.writeFileSync('dist/index.html', html);
fs.writeFileSync(
  'dist/_headers',
  `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: accelerometer=(self), gyroscope=(self), magnetometer=(self)

/service-worker.js
  Cache-Control: no-cache

/app.webmanifest
  Content-Type: application/manifest+json

/*.html
  Cache-Control: no-cache
`,
);
fs.writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\n');
console.log(`Created dist/sepucuk-natal.html (${Buffer.byteLength(html)} bytes).`);
