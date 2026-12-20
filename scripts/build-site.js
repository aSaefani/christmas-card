const fs = require('node:fs');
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
  (_, file) => '<style>\n' + fs.readFileSync(file, 'utf8') + '\n</style>',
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

fs.writeFileSync('dist/sepucuk-natal.html', html);
fs.writeFileSync('dist/index.html', html);
fs.writeFileSync(
  'dist/_headers',
`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: accelerometer=(self), gyroscope=(self), magnetometer=(self)

/*.html
  Cache-Control: no-cache
`,
);
fs.writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\n');
console.log(`Created dist/sepucuk-natal.html (${Buffer.byteLength(html)} bytes).`);
