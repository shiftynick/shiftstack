#!/usr/bin/env node
// Zero-dependency headless Chrome UI & accessibility checker (Node 22+ CDP).
// Writes screenshots only to /tmp (or --shots <dir>); never touches the target project.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
};

function parseArgs(argv) {
  const opts = { target: null, widths: [390, 768, 1280], shotsDir: null, fullPage: true, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--widths' && argv[i + 1]) opts.widths = argv[++i].split(',').map(Number).filter(n => n > 0);
    else if (a === '--shots' && argv[i + 1]) opts.shotsDir = resolve(argv[++i]);
    else if (a === '--viewport-only') opts.fullPage = false;
    else if (a === '--json') opts.json = true;
    else if (!a.startsWith('-')) opts.target = a;
  }
  if (!opts.target) {
    console.error('Usage: node check.mjs <index.html | http://url> [--widths 390,768,1280] [--shots /tmp/dir] [--json]');
    process.exit(2);
  }
  return opts;
}

function findChrome() {
  const env = process.env.CHROME_PATH || process.env.CHROME;
  if (env && existsSync(env)) return env;
  const cands = [
    '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome',
    '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  const hit = cands.find(p => existsSync(p));
  if (!hit) throw new Error('Chrome/Chromium not found; set CHROME_PATH');
  return hit;
}

async function startStaticServer(filePath) {
  const abs = resolve(filePath);
  const st = statSync(abs);
  const root = st.isDirectory() ? abs : dirname(abs);
  const entry = st.isDirectory() ? 'index.html' : abs.slice(root.length + 1);
  const srv = createServer((req, res) => {
    const raw = (req.url || '/').split('?')[0];
    const rel = decodeURIComponent(raw).replace(/^\/+/, '') || 'index.html';
    const full = resolve(root, rel);
    if (!full.startsWith(root + '/') && full !== root) { res.writeHead(403); res.end(); return; }
    let fp = full;
    if (existsSync(fp) && statSync(fp).isDirectory()) fp = join(fp, 'index.html');
    if (!existsSync(fp)) {
      if (rel === 'favicon.ico') { res.writeHead(204); res.end(); return; }
      res.writeHead(404); res.end('Not found'); return;
    }
    res.writeHead(200, { 'Content-Type': MIME[extname(fp).toLowerCase()] || 'application/octet-stream' });
    res.end(readFileSync(fp));
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const { port } = srv.address();
  return { url: `http://127.0.0.1:${port}/${entry}`, close: () => new Promise(r => srv.close(r)) };
}

async function launchChrome() {
  const userDir = mkdtempSync(join(tmpdir(), 'ui-craft-chrome-'));
  const proc = spawn(findChrome(), [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${userDir}`,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => {
    let buf = '';
    const timer = setTimeout(() => rej(new Error('Chrome startup timed out')), 20000);
    proc.stderr.on('data', d => {
      buf += d;
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(timer); res(m[1]); }
    });
    proc.on('exit', c => { clearTimeout(timer); rej(new Error(`Chrome exited ${c}`)); });
  });
  const port = new URL(wsUrl).port;
  let targets = [];
  for (let i = 0; i < 50 && !targets.length; i++) {
    targets = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter(t => t.type === 'page');
    if (!targets.length) await new Promise(r => setTimeout(r, 80));
  }
  const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let nextId = 0;
  const pending = new Map(), listeners = [], consoleErrors = [], exceptions = [], failedReqs = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? rej(new Error(m.error.message)) : res(m.result);
    } else if (m.method) {
      if (m.method === 'Runtime.exceptionThrown') {
        exceptions.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
        consoleErrors.push(m.params.args.map(a => a.value ?? a.description ?? '').join(' '));
      } else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) {
        failedReqs.push(`${m.params.response.status} ${m.params.response.url}`);
      } else if (m.method === 'Page.javascriptDialogOpening') {
        send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
      }
      listeners.slice().forEach(fn => fn(m));
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const id = ++nextId;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const once = (method, ms = 15000) => new Promise((res, rej) => {
    const timer = setTimeout(() => { const idx = listeners.indexOf(fn); if (idx >= 0) listeners.splice(idx, 1); rej(new Error('timeout ' + method)); }, ms);
    const fn = m => { if (m.method === method) { clearTimeout(timer); const idx = listeners.indexOf(fn); if (idx >= 0) listeners.splice(idx, 1); res(m.params); } };
    listeners.push(fn);
  });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  return {
    send, sleep, consoleErrors, exceptions, failedReqs,
    async viewport(width, height = 900) {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
      await sleep(120);
    },
    async goto(url) {
      const loaded = once('Page.loadEventFired');
      await send('Page.navigate', { url });
      await loaded;
      await sleep(250);
    },
    async eval(expression) {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async screenshot(outFile, fullPage = true) {
      const params = { format: 'png', captureBeyondViewport: fullPage };
      if (fullPage) {
        const m = await send('Page.getLayoutMetrics');
        const cs = m.cssContentSize || m.contentSize;
        params.clip = { x: 0, y: 0, width: cs.width, height: Math.min(cs.height, 8000), scale: 1 };
      }
      const { data } = await send('Page.captureScreenshot', params);
      writeFileSync(outFile, Buffer.from(data, 'base64'));
    },
    async pressTab() {
      await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await sleep(60);
    },
    async close() {
      try { ws.close(); } catch {}
      proc.kill('SIGKILL');
      await sleep(150);
      try { rmSync(userDir, { recursive: true, force: true }); } catch {}
    },
  };
}

const AUDIT_EXPR = `(() => {
  const sel = el => {
    if (!el || el.nodeType !== 1) return '';
    if (el.id) return '#' + el.id;
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\\s+/).filter(Boolean).slice(0, 2).join('.') : '';
    return el.tagName.toLowerCase() + (cls ? '.' + cls : '');
  };
  const parse = c => {
    const m = c && c.match(/rgba?\\(([^)]+)\\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const over = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
  const lum = ({ r, g, b }) => {
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const bgOf = el => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
      const c = parse(cs.backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    let base = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
    return base;
  };
  const vis = el => {
    if (!el || !el.checkVisibility || !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) return false;
    return !el.closest('[aria-hidden="true"]');
  };
  const accName = el => {
    if (el.getAttribute('aria-label')?.trim()) return el.getAttribute('aria-label').trim();
    const lb = el.getAttribute('aria-labelledby');
    if (lb) { const t = lb.split(/\\s+/).map(id => document.getElementById(id)?.textContent || '').join(' ').trim(); if (t) return t; }
    if (el.labels?.length) { const t = [...el.labels].map(l => l.textContent).join(' ').trim(); if (t) return t; }
    if (el.getAttribute('title')?.trim()) return el.getAttribute('title').trim();
    if (['BUTTON', 'A', 'SUMMARY'].includes(el.tagName) || el.getAttribute('role')) {
      const t = (el.innerText || el.textContent || '').trim(); if (t) return t;
      const img = el.querySelector('img[alt]'); if (img?.alt?.trim()) return img.alt.trim();
    }
    if (el.tagName === 'INPUT' && ['submit', 'button', 'reset'].includes(el.type) && el.value) return el.value;
    return '';
  };

  // Overflow & culprits
  const scrollW = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  const overflowPx = Math.max(0, scrollW - window.innerWidth);
  const overflowCulprits = [];
  if (overflowPx > 0) {
    for (const el of document.querySelectorAll('body *')) {
      if (!vis(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.right > window.innerWidth + 1) {
        const cs = getComputedStyle(el);
        overflowCulprits.push({ sel: sel(el), right: Math.round(r.right), width: Math.round(r.width), minWidth: cs.minWidth });
      }
    }
  }

  // Contrast
  const contrastFails = [];
  const seen = new Set();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement;
    if (!el || seen.has(el) || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION'].includes(el.tagName) || !vis(el)) continue;
    seen.add(el);
    if (el.closest(':disabled, [aria-disabled="true"]')) continue;
    const cs = getComputedStyle(el);
    const fg = parse(cs.color), bg = bgOf(el);
    if (!fg || !bg) continue;
    const r = ratio(over(fg, bg), bg);
    const sz = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700;
    const need = (sz >= 24 || (sz >= 18.66 && bold)) ? 3.0 : 4.5;
    if (r < need) {
      contrastFails.push({ sel: sel(el), text: n.nodeValue.trim().slice(0, 45), ratio: +r.toFixed(2), need, color: cs.color });
    }
  }

  // Semantics, unnamed controls, fake interactive elements, broken images, touch targets
  const unnamed = [], fakeInteractive = [], smallTargets = [], badImages = [];
  for (const el of document.querySelectorAll('a, button, input, select, textarea, summary, [role="button"], [role="link"]')) {
    if (!vis(el) || el.type === 'hidden') continue;
    if (!accName(el)) unnamed.push({ sel: sel(el), tag: el.tagName.toLowerCase(), type: el.type || '' });
    const r = el.getBoundingClientRect();
    if (r.width < 44 || r.height < 44) {
      smallTargets.push({ sel: sel(el), w: Math.round(r.width), h: Math.round(r.height), text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30) });
    }
  }
  for (const el of document.querySelectorAll('div, span, li, tr, td, p, img')) {
    if (!vis(el)) continue;
    const hasClick = el.hasAttribute('onclick') || getComputedStyle(el).cursor === 'pointer';
    const focusable = el.tabIndex >= 0 || !!el.closest('a, button, label, summary');
    if (hasClick && !focusable) {
      fakeInteractive.push({ sel: sel(el), onclick: el.hasAttribute('onclick'), text: (el.innerText || '').trim().slice(0, 35) });
    }
  }
  for (const img of document.querySelectorAll('img')) {
    if (!img.hasAttribute('alt')) badImages.push({ sel: sel(img), issue: 'missing alt', src: img.getAttribute('src') });
    if (vis(img) && img.naturalWidth === 0) badImages.push({ sel: sel(img), issue: 'broken image', src: img.getAttribute('src') });
  }
  const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(vis).map(h => h.tagName + ':' + h.innerText.trim().slice(0, 35));
  const trHeights = [...document.querySelectorAll('tbody tr')].slice(0, 3).map(tr => Math.round(tr.getBoundingClientRect().height));

  return {
    innerWidth: window.innerWidth, scrollWidth: scrollW, overflowPx,
    overflowCulprits: overflowCulprits.slice(0, 8),
    lang: document.documentElement.getAttribute('lang') || '',
    title: document.title || '',
    h1Count: document.querySelectorAll('h1').length,
    headings: headings.slice(0, 12),
    contrastFails,
    unnamed: unnamed.slice(0, 15),
    fakeInteractive: fakeInteractive.slice(0, 15),
    smallTargetsCount: smallTargets.length,
    smallTargetsSample: smallTargets.slice(0, 10),
    badImages,
    tableRowHeightsPx: trHeights,
  };
})()`;

async function runTabSweep(page, maxTabs = 45) {
  await page.eval(`document.body.focus && document.activeElement?.blur()`);
  const seen = new Set(), stops = [], invisibleFocus = [];
  for (let i = 0; i < maxTabs; i++) {
    await page.pressTab();
    const info = await page.eval(`(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el === document.documentElement) return null;
      const cs = getComputedStyle(el);
      const outline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
      const shadow = cs.boxShadow && cs.boxShadow !== 'none';
      const cls = typeof el.className === 'string' ? el.className.trim().split(/\\s+/).filter(Boolean).slice(0, 2).join('.') : '';
      const sel = el.id ? '#' + el.id : el.tagName.toLowerCase() + (cls ? '.' + cls : '');
      const key = sel + '|' + (el.innerText || el.getAttribute('aria-label') || el.name || '').trim().slice(0, 25);
      return { key, sel, tag: el.tagName.toLowerCase(), text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30), hasFocusRing: outline || shadow, outline: cs.outline };
    })()`);
    if (!info) continue;
    if (seen.has(info.key)) break;
    seen.add(info.key);
    stops.push(info);
    if (!info.hasFocusRing) invisibleFocus.push(info);
  }
  return { totalStops: stops.length, invisibleFocusCount: invisibleFocus.length, invisibleFocusSample: invisibleFocus.slice(0, 10) };
}

const opts = parseArgs(process.argv.slice(2));
const shotsDir = opts.shotsDir || mkdtempSync(join(tmpdir(), 'ui-craft-shots-'));
mkdirSync(shotsDir, { recursive: true });

let srv = null;
let targetUrl = opts.target;
if (!/^https?:\/\//i.test(targetUrl)) {
  srv = await startStaticServer(targetUrl);
  targetUrl = srv.url;
}

const page = await launchChrome();
try {
  const viewports = {};
  const shots = [];
  for (const w of opts.widths) {
    await page.viewport(w, 900);
    await page.goto(targetUrl);
    const audit = await page.eval(AUDIT_EXPR);
    const shotPath = join(shotsDir, `w${w}.png`);
    await page.screenshot(shotPath, opts.fullPage);
    shots.push(shotPath);
    viewports[w] = { overflowPx: audit.overflowPx, scrollWidth: audit.scrollWidth, overflowCulprits: audit.overflowCulprits, smallTargetsCount: audit.smallTargetsCount, smallTargetsSample: audit.smallTargetsSample, screenshot: shotPath };
    if (w === opts.widths[opts.widths.length - 1]) {
      viewports._desktopAudit = audit;
      viewports._tabSweep = await runTabSweep(page);
    }
  }
  const desktop = viewports._desktopAudit;
  const tab = viewports._tabSweep;
  const result = {
    url: targetUrl,
    shotsDir,
    lang: desktop.lang,
    title: desktop.title,
    h1Count: desktop.h1Count,
    headings: desktop.headings,
    tableRowHeightsPx: desktop.tableRowHeightsPx,
    viewports: Object.fromEntries(opts.widths.map(w => [w, viewports[w]])),
    contrastFails: desktop.contrastFails,
    unnamedControls: desktop.unnamed,
    fakeInteractive: desktop.fakeInteractive,
    badImages: desktop.badImages,
    tabSweep: tab,
    consoleErrors: page.consoleErrors,
    exceptions: page.exceptions,
    failedRequests: page.failedReqs,
  };
  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`Checked: ${opts.target}`);
    console.log(`Screenshots (open to visually inspect): ${shots.join(', ')}`);
    console.log(`Document: lang="${result.lang}" title="${result.title}" h1Count=${result.h1Count}` + (result.tableRowHeightsPx.length ? ` tbodyRowPx=${result.tableRowHeightsPx.join(',')}` : ''));
    for (const w of opts.widths) {
      const v = viewports[w];
      console.log(`Viewport ${w}px: scrollWidth=${v.scrollWidth}px overflow=${v.overflowPx}px smallTargets(<44px)=${v.smallTargetsCount}` + (v.overflowCulprits.length ? ` culprits=${v.overflowCulprits.slice(0, 3).map(c => `${c.sel}(r=${c.right})`).join(', ')}` : ''));
    }
    console.log(`Contrast failures (AA): ${result.contrastFails.length}`);
    const seenC = new Set();
    for (const c of result.contrastFails) {
      const k = `${c.sel}|${c.ratio}`;
      if (seenC.has(k)) continue;
      seenC.add(k);
      console.log(`  - ${c.sel} (${c.ratio}:1 < ${c.need}:1) "${c.text}"`);
    }
    const narrowW = opts.widths[0];
    const narrowV = viewports[narrowW];
    if (narrowV.smallTargetsSample.length) {
      console.log(`Small touch targets (<44px at ${narrowW}px, ${narrowV.smallTargetsCount} total, sample): ` +
        narrowV.smallTargetsSample.slice(0, 6).map(s => `${s.sel}(${s.w}x${s.h})`).join(', '));
    }
    console.log(`Tab sweep: ${tab.totalStops} focusable stops, ${tab.invisibleFocusCount} without visible focus ring`);
    for (const f of tab.invisibleFocusSample.slice(0, 8)) console.log(`  - no focus ring: ${f.sel} "${f.text}"`);
    if (result.unnamedControls.length) console.log(`Unnamed controls (${result.unnamedControls.length}): ` + result.unnamedControls.map(u => `${u.sel}(${u.tag}${u.type ? ':' + u.type : ''})`).join(', '));
    if (result.fakeInteractive.length) console.log(`Unfocusable clickable elements (${result.fakeInteractive.length}): ` + result.fakeInteractive.map(f => `${f.sel} "${f.text}"`).join(', '));
    if (result.badImages.length) console.log(`Image issues (${result.badImages.length}): ` + result.badImages.map(b => `${b.sel}:${b.issue}`).join(', '));
    if (result.exceptions.length || result.consoleErrors.length || result.failedRequests.length) {
      console.log(`Runtime errors: exceptions=${result.exceptions.length} consoleErrors=${result.consoleErrors.length} failedReqs=${result.failedRequests.length}`);
      for (const e of [...result.exceptions, ...result.consoleErrors, ...result.failedRequests].slice(0, 10)) console.log(`  - ${e}`);
    }
  }
} finally {
  await page.close();
  if (srv) await srv.close();
}
