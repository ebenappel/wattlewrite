#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outFile = path.join(rootDir, 'index.html');

const layout = fs.readFileSync(path.join(__dirname, 'layout.html'), 'utf8');
const style = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
const logo = fs.readFileSync(path.join(rootDir, 'wattle.svg'), 'utf8');
const iconB64 = fs.readFileSync(path.join(rootDir, 'icon.png')).toString('base64');
const still = 'data:image/png;base64,' + iconB64;

const editorSrc = fs.readFileSync(path.join(__dirname, 'editor.js'), 'utf8');
const featuresSrc = fs.readFileSync(path.join(__dirname, 'features.js'), 'utf8');
const appsSrc = fs.readFileSync(path.join(__dirname, 'apps.js'), 'utf8');
const templatesSrc = fs.readFileSync(path.join(__dirname, 'templates.js'), 'utf8');

// Strip ES import lines from editor.js and splice features.js + apps.js at // EXTENSIONS
const appBody = editorSrc
 .replace(/^import .*?;\r?\n/gm, '')
 .replace('// EXTENSIONS', () => featuresSrc + '\n' + appsSrc);

// Locate offline vendor bundle (nspell + fflate + dictionary-en-au)
function loadVendorBlock() {
 const html = fs.readFileSync(outFile, 'utf8');
 const mStart = html.indexOf('/*WATTLE_VENDOR_START*/');
 const mEnd = html.indexOf('/*WATTLE_VENDOR_END*/');
 if (mStart !== -1 && mEnd !== -1) {
  return html.slice(mStart + '/*WATTLE_VENDOR_START*/'.length, mEnd);
 }
 // Extract from v1.1.0 esbuild output
 const s1 = html.indexOf('<script>(()=>{');
 const s2 = html.indexOf('var nM=');
 if (s1 === -1 || s2 === -1) throw new Error('Could not locate vendor bundle in index.html');
 return html.slice(s1 + '<script>(()=>{'.length, s2);
}

const vendorBlock = loadVendorBlock();

// Prevent literal </script> inside embedded JS strings
const safeJson = v => JSON.stringify(v).replace(/<\//g, '<\\/');

const bundle = [
 '(()=>{/*WATTLE_VENDOR_START*/',
 vendorBlock,
 '/*WATTLE_VENDOR_END*/',
 'const spell=pM.default,zipSync=qa,unzipSync=iM,strToU8=ze,strFromU8=Sa,aff=MM,dic=rM;',
 'const layout=' + safeJson(layout) + ';',
 'const style=' + safeJson(style) + ';',
 'const logo=' + safeJson(logo) + ';',
 'const still=' + safeJson(still) + ';',
 templatesSrc.replace(/<\//g, '<\\/'),
 appBody.replace(/<\//g, '<\\/'),
 '})();'
].join('\n');

const finalHtml = [
 '<!doctype html><html lang="en-AU"><head><meta charset="utf-8">',
 '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
 '<meta name="theme-color" content="#ffffff">',
 '<meta name="wattle-studio" content="1">',
 '<title>WattleWrite 2.0.0 · Australian English editor</title>',
 '<link rel="icon" href="' + still + '">',
 '<link rel="apple-touch-icon" href="icon.png">',
 '<link rel="manifest" href="manifest.json">',
 '<style>html,body{margin:0;background:#ffffff;color:#111827}</style>',
 '</head><body><script>',
 bundle,
 '</script><script>if(location.protocol==="https:"&&location.host==="ebenappel.github.io"&&"serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});</script></body></html>'
].join('');

// Verify // EXTENSIONS splice did not corrupt calendar() ICS escaping
if (finalHtml.includes('\\// EXTENSIONS')) {
 throw new Error('Build verification failed: built output contains corrupted "\\\\// EXTENSIONS" replacement.');
}
if (!/\.replace\(\/\[;,\]\/g,\s*['"]\\\\\$&['"]\)/.test(finalHtml)) {
 throw new Error('Build verification failed: calendar() ICS escape sequence ".replace(/[;,]/g" is missing "\\$&".');
}

fs.writeFileSync(outFile, finalHtml, 'utf8');
console.log('Built', outFile, '(' + finalHtml.length + ' bytes)');
