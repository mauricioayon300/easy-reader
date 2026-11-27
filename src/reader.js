/* Easy Reader: turns an archive.is / archive.today snapshot into a clean, phone-sized article.
   This is the readable source. build.js compresses it into the bookmark code shown on the site. */
(function () {
  if (window.__easyReaderOn) { location.reload(); return; }
  window.__easyReaderOn = true;

  var root = document.getElementById('CONTENT') || document.body;
  var KEEP_TAGS = /^(A|B|STRONG|I|EM|U|SUP|SUB|BR|CODE|SPAN|MARK|SMALL|S)$/;
  var BLOCKS = 'h1,h2,h3,h4,h5,h6,p,blockquote,li,figcaption,pre,img';
  var JUNK = /^(advertisement|subscribe|sign in|log in|share|newsletter|skip to content)/i;

  function hidden(el) {
    if (el.getClientRects().length === 0) return true;
    return window.getComputedStyle(el).visibility === 'hidden';
  }

  /* Copy an element's contents, keeping only simple text formatting and links. */
  function cleanCopy(src, tag) {
    var out = document.createElement(tag);
    (function walk(from, to) {
      for (var i = 0; i < from.childNodes.length; i++) {
        var n = from.childNodes[i];
        if (n.nodeType === 3) { to.appendChild(document.createTextNode(n.nodeValue)); continue; }
        if (n.nodeType !== 1 || hidden(n)) continue;
        if (KEEP_TAGS.test(n.tagName)) {
          var keep = document.createElement(n.tagName === 'SPAN' ? 'span' : n.tagName);
          if (n.tagName === 'A' && n.href && /^https?:/.test(n.href)) keep.setAttribute('href', n.href);
          walk(n, keep);
          to.appendChild(keep);
        } else {
          walk(n, to);
        }
      }
    })(src, out);
    return out;
  }

  var article = document.createElement('article');
  var seenImg = {};
  var seenText = {};
  var count = 0;
  var nodes = root.querySelectorAll(BLOCKS);

  for (var i = 0; i < nodes.length; i++) {
    var n = nodes[i];
    var tag = n.tagName;
    if (n.closest('nav,footer,aside,form,button,select,noscript')) continue;

    if (tag === 'IMG') {
      var w = n.naturalWidth || n.width || 0;
      var src = n.currentSrc || n.src;
      if (w < 250 || !src || seenImg[src] || hidden(n)) continue;
      seenImg[src] = 1;
      var img = document.createElement('img');
      img.src = src;
      img.alt = n.alt || '';
      article.appendChild(img);
      continue;
    }

    /* Skip blocks that sit inside another block we already copy. */
    if (n.parentElement && n.parentElement.closest('p,blockquote,li,figcaption,pre,h1,h2,h3,h4,h5,h6')) continue;
    if (hidden(n)) continue;

    var text = (n.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text || seenText[text]) continue;
    if (JUNK.test(text) && text.length < 80) continue;
    if ((tag === 'P' || tag === 'LI') && text.length < 25 && !/[.!?:"”]$/.test(text) && !/^by /i.test(text)) continue;
    seenText[text] = 1;

    var outTag = tag === 'LI' ? 'p' : tag.toLowerCase();
    var copy = cleanCopy(n, outTag);
    if (tag === 'LI') copy.className = 'li';
    article.appendChild(copy);

    /* Pick up images that live inside a paragraph or figure caption. */
    var inner = n.querySelectorAll('img');
    for (var j = 0; j < inner.length; j++) {
      var s2 = inner[j].currentSrc || inner[j].src;
      if ((inner[j].naturalWidth || inner[j].width) >= 250 && s2 && !seenImg[s2]) {
        seenImg[s2] = 1;
        var im2 = document.createElement('img');
        im2.src = s2;
        article.insertBefore(im2, copy);
      }
    }
    count++;
  }

  if (count < 3) {
    alert('Easy Reader could not find an article on this page. Make sure the archive.is page has finished loading, then try again.');
    window.__easyReaderOn = false;
    return;
  }

  /* Reading settings, remembered on this phone when possible. */
  var size = 21, dark = false;
  try {
    size = parseInt(localStorage.getItem('erSize'), 10) || 21;
    dark = localStorage.getItem('erDark') === '1';
  } catch (e) {}

  var css =
    'html,body{margin:0;padding:0;background:var(--bg);color:var(--fg);}' +
    'body{--bg:#fdfaf3;--fg:#1d1d1d;--muted:#666;--link:#0b4f9c;--bar:#efe9dc;' +
    'font-family:Georgia,"Times New Roman",serif;font-size:' + size + 'px;line-height:1.65;' +
    '-webkit-text-size-adjust:100%;}' +
    'body.dark{--bg:#161616;--fg:#e8e6e1;--muted:#a3a3a3;--link:#8ab8f0;--bar:#262626;}' +
    '#er-bar{position:sticky;top:0;display:flex;gap:8px;justify-content:flex-end;padding:8px 12px;' +
    'background:var(--bar);font-family:system-ui,sans-serif;font-size:16px;z-index:9;}' +
    '#er-bar button{font-size:16px;padding:8px 12px;border:1px solid var(--muted);border-radius:6px;' +
    'background:var(--bg);color:var(--fg);}' +
    'article{max-width:38em;margin:0 auto;padding:16px 18px 64px;box-sizing:border-box;}' +
    'h1{font-size:1.6em;line-height:1.25;margin:.6em 0 .4em;}' +
    'h2{font-size:1.3em;line-height:1.3;margin:1.4em 0 .4em;}' +
    'h3,h4,h5,h6{font-size:1.1em;margin:1.2em 0 .3em;}' +
    'p{margin:0 0 1em;}p.li{padding-left:1.2em;text-indent:-1em;}p.li:before{content:"\\2022  ";}' +
    'blockquote{margin:1em 0;padding-left:1em;border-left:4px solid var(--muted);font-style:italic;}' +
    'figcaption{font-size:.8em;color:var(--muted);margin:-.4em 0 1.2em;}' +
    'img{display:block;max-width:100%;height:auto;margin:1em auto;border-radius:4px;}' +
    'a{color:var(--link);}pre{white-space:pre-wrap;font-size:.85em;}';

  document.head.innerHTML =
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">';
  var title = document.createElement('title');
  title.textContent = document.title;
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(title);
  document.head.appendChild(style);

  var body = document.createElement('body');
  if (dark) body.className = 'dark';
  var bar = document.createElement('div');
  bar.id = 'er-bar';
  function btn(label, fn) {
    var b = document.createElement('button');
    b.textContent = label;
    b.onclick = fn;
    bar.appendChild(b);
  }
  function setSize(d) {
    size = Math.max(16, Math.min(32, size + d));
    body.style.fontSize = size + 'px';
    try { localStorage.setItem('erSize', size); } catch (e) {}
  }
  btn('A-', function () { setSize(-2); });
  btn('A+', function () { setSize(2); });
  btn('Dark / Light', function () {
    dark = !dark;
    body.className = dark ? 'dark' : '';
    try { localStorage.setItem('erDark', dark ? '1' : '0'); } catch (e) {}
  });
  btn('Original', function () { location.reload(); });

  body.appendChild(bar);
  body.appendChild(article);
  document.documentElement.replaceChild(body, document.body);
  window.scrollTo(0, 0);
})();
