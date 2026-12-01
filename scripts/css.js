// Builds the theme as one static stylesheet for BigBlueButton's custom style
// URL (public.app.customStyleUrl in settings.yml, or userdata-bbb_custom_style_url
// on /join). Local images become data URIs and @import rules move to the top.
//
//   dist/theme.css        src/theme.css, for BigBlueButton 4.0.5 or later
//   dist/4.0.0/theme.css  src/4.0.0/theme.css, for 4.0.0 to 4.0.4
//
// dist/4.0.1/ and dist/4.0.3/ are copies of dist/4.0.0/, so the URLs older
// versions of this README gave keep working.
const fs = require('fs');
const path = require('path');

const repo = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(repo, 'package.json'), 'utf8'));
const MIME = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

function inline(file) {
  const dir = path.dirname(file);
  return fs.readFileSync(file, 'utf8').replace(/url\((['"]?)(\.{1,2}\/[^'")]+)\1\)/g, (m, q, ref) => {
    const asset = path.resolve(dir, ref);
    const type = MIME[path.extname(asset)];
    if (!type) throw new Error(`${file}: no MIME type for ${ref}`);
    return `url("data:${type};base64,${fs.readFileSync(asset).toString('base64')}")`;
  });
}

function stylesheet(src, label) {
  const imports = [];
  const body = inline(path.join(repo, src)).replace(/^@import\b.*;[ \t]*\n?/gm, (rule) => {
    imports.push(rule.trim());
    return '';
  }).trim();
  return [`/* ${pkg.name} ${pkg.version} for BigBlueButton ${label}. ${pkg.license} license. */`, ...imports, '', body, ''].join('\n');
}

function write(rel, text) {
  const file = path.join(repo, 'dist', rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  console.log(`dist/${rel}`, `${Math.round(text.length / 1024)} KB`);
}

write('theme.css', stylesheet('src/theme.css', '4.0.5 or later'));
write('4.0.0/theme.css', stylesheet('src/4.0.0/theme.css', '4.0.0 to 4.0.4'));
for (const alias of ['4.0.1', '4.0.3']) {
  fs.cpSync(path.join(repo, 'dist', '4.0.0'), path.join(repo, 'dist', alias), { recursive: true });
  console.log(`dist/${alias}/: copy of dist/4.0.0/`);
}
