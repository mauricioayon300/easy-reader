// Builds index.html: compresses src/reader.js into a bookmark link and places it in the page.
const fs = require('fs');
const { minify } = require('terser');
(async () => {
  const src = fs.readFileSync('src/reader.js', 'utf8');
  const { code } = await minify(src, { compress: true, mangle: true, format: { comments: false } });
  const bookmarklet = 'javascript:' + code.replace(/%/g, '%25');
  const esc = bookmarklet.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = fs.readFileSync('src/index.template.html', 'utf8').replace('__BOOKMARKLET__', esc);
  fs.writeFileSync('index.html', html);
  console.log('Bookmark code length:', bookmarklet.length);
})();
