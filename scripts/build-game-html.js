#!/usr/bin/env node
/*
 * assets/game.html is the source you edit and open in a browser.
 * assets/gameHtml.js is what the app actually bundles: the same document as a
 * JS string so React Native can hand it to the WebView.
 *
 * That second file used to be kept in step by hand, and a missed escape is
 * invisible - the browser copy stays fine while the shipped build breaks. So it
 * is generated, and the escaping is left to JSON.stringify rather than a
 * hand-rolled set of replacements, which is exactly where hand-syncing failed.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const srcFile = path.join(root, 'assets', 'game.html');
const outFile = path.join(root, 'assets', 'gameHtml.js');

const html = fs.readFileSync(srcFile, 'utf8');
const PREFIX = 'export default ';
fs.writeFileSync(outFile, PREFIX + JSON.stringify(html) + ';' + String.fromCharCode(10), 'utf8');

// Prove the emitted literal parses back to exactly the source before trusting it.
const emitted = fs.readFileSync(outFile, 'utf8');
const literal = emitted.slice(PREFIX.length, emitted.lastIndexOf(';'));
if (JSON.parse(literal) !== html) {
  console.error('build-game-html: round-trip mismatch - refusing to ship this output');
  process.exit(1);
}

console.log('build-game-html: gameHtml.js written from game.html (' +
  html.length + ' chars, round-trip verified)');
