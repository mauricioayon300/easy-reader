# Easy Reader

A small personal tool for reading archive.is (archive.today) pages comfortably on an Android phone.

Site: https://mauricioayon300.github.io/easy-reader/

## What it does

1. **Open an article.** Paste an article link and the site sends you to the newest archive.is copy, or starts a new save. An archive.is link you already have opens directly.
2. **Make it readable.** A bookmark called "Easy Reader" turns an open archive.is page into a clean, single-column article with larger text, A+ and A- size buttons, and a dark mode. Your size and dark mode choices are remembered on your phone.

Setup steps for Android Chrome are on the site.

## Files

- `index.html` is the site. It is built automatically, so edit the files in `src/` instead.
- `src/reader.js` is the readable source of the bookmark.
- `src/index.template.html` is the page layout.
- `build.js` compresses the bookmark code and places it in `index.html`. Run `npm install` and then `node build.js` after any change.

After changing the reader, copy the new bookmark code from the site and paste it into your existing bookmark.
