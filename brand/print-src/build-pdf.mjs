#!/usr/bin/env node
// Builds docs/CIXP-Whitepaper-{EN,PT}.pdf from the manifesto and the whitepaper.
// Requires Node.js 22+ and Google Chrome. Usage: node brand/print-src/build-pdf.mjs [en|pt]
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync, rmdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const editions = {
  en: {
    lang: 'en', out: 'docs/CIXP-Whitepaper-EN.pdf', manifesto: 'MANIFESTO.en.md', whitepaper: 'docs/whitepaper.en.md',
    protocol: 'Collective Intelligence Exchange Protocol', kind: 'Technical whitepaper and manifesto',
    edition: 'Research edition 2 · CIXP 0.0.1', date: 'December 2026', credit: 'Created by Rovemark',
    tagline: 'The Internet of Intelligences', manifestoLabel: 'Manifesto', whitepaperLabel: 'Whitepaper',
  },
  pt: {
    lang: 'pt-BR', out: 'docs/CIXP-Whitepaper-PT.pdf', manifesto: 'MANIFESTO.md', whitepaper: 'docs/whitepaper.md',
    protocol: 'Collective Intelligence Exchange Protocol', kind: 'Whitepaper técnico e manifesto',
    edition: 'Edição de pesquisa 2 · CIXP 0.0.1', date: 'Dezembro de 2026', credit: 'Criado pela Rovemark',
    tagline: 'A Internet das Inteligências', manifestoLabel: 'Manifesto', whitepaperLabel: 'Whitepaper',
  },
};

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fileUrl = (p) => pathToFileURL(resolve(root, p)).href;

function inline(text, baseDir) {
  const codes = [];
  let s = escape(text).replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => `<img alt="${alt}" src="${asset(src, baseDir)}">`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, href) => `<a href="${link(href, baseDir)}">${t}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
}

function asset(src, baseDir) {
  return /^[a-z]+:/i.test(src) ? src : pathToFileURL(resolve(baseDir, src)).href;
}

function link(href, baseDir) {
  if (/^[a-z]+:/i.test(href) || href.startsWith('#')) return href;
  const repoPath = resolve(baseDir, href).slice(root.length + 1);
  return `https://github.com/Rovemark/cixp/blob/main/${repoPath}`;
}

function table(lines, baseDir) {
  const cells = (line) => line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const align = cells(lines[1]).map((c) => (c.endsWith(':') ? 'right' : 'left'));
  const row = (line, tag) =>
    `<tr>${cells(line).map((c, i) => `<${tag} class="${align[i]}">${inline(c, baseDir)}</${tag}>`).join('')}</tr>`;
  return `<table><thead>${row(lines[0], 'th')}</thead><tbody>${lines.slice(2).map((l) => row(l, 'td')).join('')}</tbody></table>`;
}

// Splits a markdown file into its H2 chapters. Anything before the first H2 is the document's own header and is left out.
function chapters(path) {
  const baseDir = dirname(resolve(root, path));
  const blocks = readFileSync(resolve(root, path), 'utf8').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const out = [];
  for (const block of blocks) {
    const lines = block.split('\n');
    const heading = /^(#{2,3}) (.+)$/.exec(lines[0]);
    if (heading && heading[1] === '##') { out.push({ title: inline(heading[2], baseDir), body: [] }); continue; }
    if (!out.length) continue;
    const body = out.at(-1).body;
    if (heading) body.push({ kind: 'h3', html: inline(heading[2], baseDir) });
    else if (lines[0].startsWith('|')) body.push({ kind: 'table', html: table(lines, baseDir) });
    else if (/^!\[[^\]]*\]\([^)]+\)$/.test(block)) body.push({ kind: 'figure', html: inline(block, baseDir) });
    else body.push({ kind: 'p', html: inline(lines.join(' '), baseDir), raw: block });
  }
  return out;
}

const render = (b, cls = '') => {
  if (b.kind === 'h3') return `<h3>${b.html}</h3>`;
  if (b.kind === 'table') return b.html;
  if (b.kind === 'figure') return `<figure>${b.html}</figure>`;
  return `<p${cls ? ` class="${cls}"` : ''}>${b.html}</p>`;
};

function buildHtml(ed) {
  const manifesto = chapters(ed.manifesto);
  // The manifesto closes with a signature line; the cover already carries the credit.
  const last = manifesto.at(-1).body;
  if (/^\*(Projeto )?CIXP ·/.test(last.at(-1)?.raw || '')) last.pop();
  const whitepaper = chapters(ed.whitepaper);
  const title = /^# (?:CIXP · )?(.+)$/m.exec(readFileSync(resolve(root, ed.whitepaper), 'utf8'))[1];
  const n = (i) => String(i + 1).padStart(2, '0');

  const manifestoHtml = manifesto.map((c, i) => {
    const body = c.body.map((b, j) => render(b, j === c.body.length - 1 && b.kind === 'p' ? 'pull' : ''));
    if (i === 0) body.unshift(`<figure class="wide"><img alt="" src="${fileUrl('assets/roots.jpg')}"></figure>`);
    return `<section class="chapter manifesto"><p class="eyebrow">${ed.manifestoLabel} · ${n(i)}</p><h2>${c.title}</h2>${body.join('')}</section>`;
  }).join('');

  const whitepaperHtml = whitepaper.map((c, i) => {
    const body = c.body.map((b, j) => render(b, i === 0 && j === 0 ? 'lead' : ''));
    return `<section class="chapter whitepaper"><p class="eyebrow">${ed.whitepaperLabel} · ${n(i)}</p><h2>${c.title}</h2>${body.join('')}</section>`;
  }).join('');

  const pageCss = `
@page{@bottom-left{content:"${ed.tagline}"}@bottom-right{content:"0.0.1 / " counter(page)}}
@page manifesto{@top-left{content:"CIXP / ${ed.manifestoLabel}"}@top-right{content:"Rovemark"}}
@page whitepaper{@top-left{content:"CIXP / ${ed.whitepaperLabel}"}@top-right{content:"Rovemark"}}`;

  return `<!doctype html>
<html lang="${ed.lang}"><head><meta charset="utf-8">
<title>CIXP · ${escape(title)}</title>
<link rel="stylesheet" href="${fileUrl('site/brand.css')}">
<link rel="stylesheet" href="${fileUrl('brand/print-src/whitepaper.css')}">
<style>${pageCss}</style>
</head><body>
<section class="cover">
  <img class="art" alt="" src="${fileUrl('brand/art/hero-ring.jpg')}">
  <header><img class="logo" alt="CIXP" src="${fileUrl('site/img/cixp-logo-white.svg')}"><span>${ed.date}</span></header>
  <div class="title">
    <p class="eyebrow">${ed.protocol}</p>
    <h1>${escape(title)}</h1>
    <p class="kind">${ed.kind}</p>
  </div>
  <footer><span>${ed.edition}</span><span>${ed.credit}</span></footer>
</section>
${manifestoHtml}
${whitepaperHtml}
</body></html>`;
}

async function cdp(url) {
  const ws = new WebSocket(url);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let id = 0;
  const pending = new Map();
  const waiters = [];
  ws.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) {
      const { ok, fail } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? fail(new Error(msg.error.message)) : ok(msg.result);
    } else if (msg.method) {
      for (const w of waiters.filter((w) => w.method === msg.method)) { waiters.splice(waiters.indexOf(w), 1); w.ok(msg.params); }
    }
  };
  return {
    send: (method, params = {}) => new Promise((ok, fail) => { pending.set(++id, { ok, fail }); ws.send(JSON.stringify({ id, method, params })); }),
    once: (method) => new Promise((ok) => waiters.push({ method, ok })),
    close: () => ws.close(),
  };
}

async function printPdf(htmlPath, outPath, work) {
  const profile = mkdtempSync(join(work, 'profile.'));
  const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--disable-sync', '--disable-background-networking', '--allow-file-access-from-files', 'about:blank'],
  { stdio: 'ignore' });
  try {
    const portFile = join(profile, 'DevToolsActivePort');
    for (let i = 0; i < 200 && !existsSync(portFile); i++) await new Promise((r) => setTimeout(r, 50));
    const port = readFileSync(portFile, 'utf8').split('\n')[0];
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const page = await cdp(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await page.send('Page.enable');
    const loaded = page.once('Page.loadEventFired');
    await page.send('Page.navigate', { url: pathToFileURL(htmlPath).href });
    await loaded;
    await page.send('Runtime.evaluate', {
      expression: 'Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]).then(() => document.fonts.size)',
      awaitPromise: true,
    });
    const { data } = await page.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    writeFileSync(outPath, Buffer.from(data, 'base64'));
    page.close();
  } finally {
    const exited = new Promise((r) => proc.once('exit', r));
    proc.kill();
    await exited;
  }
}

const args = process.argv.slice(2);
const langs = args.filter((a) => editions[a]);
mkdirSync(join(root, 'brand/.chrome-tmp'), { recursive: true });
const work = mkdtempSync(join(root, 'brand/.chrome-tmp/pdf.'));
try {
  for (const lang of langs.length ? langs : Object.keys(editions)) {
    const ed = editions[lang];
    const htmlPath = join(work, `whitepaper-${lang}.html`);
    writeFileSync(htmlPath, buildHtml(ed));
    await printPdf(htmlPath, join(root, ed.out), work);
    console.log(ed.out);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
  try { rmdirSync(join(root, 'brand/.chrome-tmp')); } catch {}
}
