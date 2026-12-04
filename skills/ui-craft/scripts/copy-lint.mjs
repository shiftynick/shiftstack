#!/usr/bin/env node
/*
  Adapted from taste-skill (Leonxlnx/taste-skill, MIT, commit f6b7657). Modified for ui-craft. Some phrase lists and
  the dead-link check come from anti-slop (miqdadbadjuber/anti-slop, MIT, commit 80ff9f6).

  copy-lint.mjs: counts the countable tells of model-written interface copy. Node 18+, no packages, no browser.
  The rules are in references/copy/tells.md and base-rules.md sections 2 (HON) and 11 (CPY). Ids are base-rule ids
  where a base rule covers the check (CPY-1, CPY-2, CPY-3, CPY-4, CPY-5, CPY-8, HON-1, INT-14), else a copy-* id.
  INT-14 reads the markup, not the copy: a link to "#", an empty href, javascript:, or (in .html only) an in-page
  anchor whose id is not in the same file.

  Usage:
    node <skill-dir>/scripts/copy-lint.mjs <file | folder> [more files] [--kind <kind>] [--json] [--year <yyyy>]

    <file>     .html/.htm, .tsx/.jsx, or a .md/.txt copy draft. A folder reads its index.html.
    --kind     software | gaming | tech | product | service | place. Only gaming (and tech, software for "beacon")
               changes anything: a game keeps its own nouns (realm, embark, beacon).
    --json     prints { findings, files, cross } and nothing else (shape below).
    --year     the year the copyright line should carry (default: this year).
    --help     prints this usage.

  Exit codes: 0 no FAIL in any file, 1 at least one FAIL, 2 usage error or an unreadable file.

  --json shape:
    {
      "findings": [ { "id": "CPY-1", "grade": "FAIL" | "WARN", "file": "page.html", "line": 12 | null,
                      "evidence": "\"seamless\" in: Seamless sync for every team.", "fix": "..." } ],
      "files":    [ { "file": "page.html", "kind": "software" | null, "words": 412, "fail": 1, "warn": 3 } ],
      "cross":    { "heroes": ["a.html: First heading", ...], "shared": ["\"plan the week\" in 2 files: ...", ...] }
    }
  INFO lines (device counts under budget, rhythm, lists of three) print in the text report only.
  "line" is found by searching the source for the evidence, so it can point at the first of two identical strings,
  and it is null for whole-page counts (rhythm, step numbers).

  Grades: FAIL is a Floor finding (fix it; only the user's explicit words waive it). WARN is a suspected or Reflex
  finding: fix it, or keep it and say why in the report.

  What it reads in HTML: the copy a visitor reads (headings, text, buttons, links, the footer, <title>, the meta
  description) plus the string attributes aria-label, title, placeholder, alt and a submit input's value. It skips
  script, style, svg, code, pre, template, noscript, hidden and aria-hidden parts, role="img", and product-UI slots
  ([data-ui], [data-fx], [data-diagram], [data-slot], class ui-*, app-frame, device). Words inside a skipped part are
  only checked for slop and stock phrases (a WARN), and placeholder names are checked everywhere.

  TSX/JSX: a regex-and-scanner pass turns JSX into rough HTML, then reads it as above. It extracts
    - JSX text between tags, and string literals directly inside {...} children ({open ? "Close" : "Open"});
    - static string props: aria-label, title, placeholder, alt, value on intrinsic elements; on components, string
      props with a copy-like name (title, heading, label, description, cta, buttonText, ...);
    - string values of object keys and variables with a copy-like name (title: "...", heroHeading = "...").
  Components map by name: *Button -> button, Link/NavLink/A -> a, *Heading/*Title -> h3, Text/Description -> p,
  Image -> img, *Mock/*Screenshot/*Preview/*Device/*Terminal/*CodeBlock -> a skipped product-UI slot.
  Known limits: text produced at runtime (i18n calls, props passed through variables, arrays of bare strings, template
  literals with ${}) is not seen; JSX inside an attribute expression (icon={<X/>}, render props) is not read; a TS
  generic arrow (<T,>) is recognised, other exotic generics may hide a span of text; heading levels on components are
  guessed. Treat a clean TSX run as "no countable tells found in the static strings", not as a full read.

  A .md or .txt draft: voice card lines (Voice:, Pairs:, Person:, Never: ...), fenced blocks and part labels
  (## Hero, ## Footer) are notes, not copy; the footer is what stands under a heading named Footer.
*/
import fs from 'node:fs';
import path from 'node:path';

const USAGE = 'usage: copy-lint.mjs <page.html | page.tsx | page.jsx | folder | draft.md | draft.txt> [more] [--kind software|gaming|tech|product|service|place] [--json] [--year 2026]';
const args = process.argv.slice(2);
const die = (m) => { console.error('copy-lint: ' + m); process.exit(2); };
const files = [];
let asJson = false, KIND = '', YEAR = new Date().getFullYear();
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--json') asJson = true;
  else if (a === '--help' || a === '-h') { console.log(USAGE); process.exit(0); }
  else if (a === '--kind') { KIND = String(args[++i] || '').toLowerCase(); if (!/^(tech|software|gaming|product|place|service)$/.test(KIND)) die('--kind takes software, gaming, tech, product, service or place'); }
  else if (a === '--year') { YEAR = parseInt(args[++i], 10); if (!(YEAR > 1990 && YEAR < 2200)) die('--year needs a year'); }
  else if (a.startsWith('--')) die('unknown option ' + a);
  else files.push(a);
}
if (!files.length) die(USAGE);

// ---------------------------------------------------------------- reading the copy
const ENT = { nbsp: ' ', amp: '&', mdash: '—', ndash: '–', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', bdquo: '"', middot: '·', hellip: '…', quot: '"', apos: "'", lt: '<', gt: '>', times: '×', deg: '°', euro: '€', pound: '£', copy: '©', shy: '', thinsp: ' ', ensp: ' ', emsp: ' ', bull: '•', rarr: '→', larr: '←', trade: '™', reg: '®', hairsp: '', zwj: '', zwnj: '' };
const decode = (s) => s
  .replace(/&#(\d+);/g, (_, n) => { try { return String.fromCodePoint(+n); } catch { return ' '; } })
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => { try { return String.fromCodePoint(parseInt(n, 16)); } catch { return ' '; } })
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? ' ');
// JS escapes in source (backslash-u 2014, backslash-u{2014}, backslash-x 97), for locating lines in .tsx/.jsx
const unJs = (s) => s.replace(/\\u\{([0-9a-f]{1,6})\}|\\u([0-9a-f]{4})|\\x([0-9a-f]{2})/gi, (m, a, b, c) => { try { return String.fromCodePoint(parseInt(a || b || c, 16)); } catch { return m; } });
// curly quotes and odd spaces read as their plain forms, so one rule matches both
const tidy = (s) => s.replace(/[‘’ʼ′]/g, "'").replace(/[“”„″]/g, '"').replace(/[     ]/g, ' ');
const squash = (s) => s.replace(/\s+/g, ' ').trim();

const BLOCK = new Set('address article aside blockquote body br dd details dialog div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr html li main nav ol p section summary table tbody td tfoot th thead tr ul option caption legend'.split(' '));
// a link or a button inside a sentence stays in its sentence, but is a line of its own (a label, a price)
const APART = new Set(['a', 'button', 'label']);
const LINE = new Set(['span', 'strong', 'small', 'b', 'em', 'i', 'mark', 'sup', 'sub', 'time', 'abbr', 'cite', 'q', 'data']);
const VOID = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
// the tags that shut an element whose end tag may be left out (the HTML rules for <p>, <li>, <dt>, <option>, table rows)
const SHUTS = { p: /^(address|article|aside|blockquote|details|dialog|div|dl|fieldset|figcaption|figure|footer|form|h[1-6]|header|hgroup|hr|main|menu|nav|ol|p|pre|search|section|table|ul)$/, li: /^li$/, dt: /^(dt|dd)$/, dd: /^(dt|dd)$/,
  option: /^(option|optgroup)$/, optgroup: /^optgroup$/, tr: /^tr$/, td: /^(td|th|tr)$/, th: /^(td|th|tr)$/, thead: /^(tbody|tfoot)$/, tbody: /^(tbody|tfoot)$/ };
// text inside these is a label, a nav link, a cell or a caption: CPY-4 allows it before a heading
const SAFE = new Set(['a', 'button', 'label', 'th', 'td', 'figcaption', 'time', 'li', 'nav', 'option', 'summary', 'dt', 'dd', 'legend', 'caption', 'address']);
const ATTR_COPY = ['aria-label', 'title', 'placeholder', 'alt'];
const attrOf = (a, k) => { const m = a.match(new RegExp(`(?:^|\\s)${k}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')); return m ? (m[1] ?? m[2] ?? m[3]) : null; };
const hasAttr = (a, k) => new RegExp(`(?:^|\\s)${k}(?=[\\s=/>]|$)`, 'i').test(a);
// a product-UI slot, a drawn diagram or a part nobody sees: its words are not the page's copy
function hiddenOrMock(tag, a) {
  if (hasAttr(a, 'hidden') || /^true$/i.test(attrOf(a, 'aria-hidden') || '') || /^(img|presentation)$/i.test(attrOf(a, 'role') || '')) return true;
  if (hasAttr(a, 'data-ui') || hasAttr(a, 'data-fx') || hasAttr(a, 'data-diagram') || hasAttr(a, 'data-slot')) return true;
  const cls = (attrOf(a, 'class') || '').split(/\s+/);
  return cls.some((c) => /^ui(-|$)/.test(c) || c === 'app-frame' || c === 'device');
}
// CPY-4: an eyebrow or kicker by its class name (hero__eyebrow, section-kicker, overline)
const EYEBROW = /(^|__|-)(eyebrow|kicker|overline|pretitle|supertitle|preheading|pre-heading|section-label|section-kicker)(__|--|$)/i;

function readHtml(raw) {
  const title = tidy(decode(((raw.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/<[^>]+>/g, ' ')));
  const metaTag = [...raw.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]).find((t) => /name\s*=\s*["']?description/i.test(t));
  const meta = metaTag ? tidy(decode(attrOf(metaTag.slice(5), 'content') || '')) : '';
  // the full text, mocks included, for the names
  const strip = (h) => h
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<![^>]*>|<\?[^>]*>/g, ' ')
    .replace(/<head\b[\s\S]*?<\/head>/gi, ' ')
    .replace(/<(script|style|svg|template|noscript|code|pre|kbd|samp|textarea|select|canvas|math|iframe|object)\b[\s\S]*?<\/\1>/gi, ' ');
  const html = strip(raw);
  const all = tidy(decode(html.replace(/<[^>]+>/g, ' ')));
  const blocks = [], lines = [], headings = [], unread = [], actions = [], attrTexts = [], eyebrows = [], kickers = [];
  let block = '', line = '', head = null, foot = 0, skip = null, safe = 0, blockSafe = false, blockParent = null;
  // an element stack, loose, for the sibling test of CPY-4 (a short line right before a heading, in the same parent)
  const stack = []; let nextId = 1;
  // the parent of the element that holds a line: a block's own parent, or the block an inline element (a badge
  // <span>) sits in
  const parentOfBlock = () => {
    let k = stack.length - 1; while (k >= 0 && !BLOCK.has(stack[k].tag)) k--;
    if (k < 0) return 0;
    return k === stack.length - 1 ? (k > 0 ? stack[k - 1].id : 0) : stack[k].id;
  };
  // captures: an action's text (a, button) and an eyebrow's text
  const caps = [];
  const flushLine = () => { const t = squash(line); if (t) lines.push({ text: t, footer: foot > 0 }); line = ''; };
  const flushBlock = () => { flushLine(); const t = squash(block); if (t) blocks.push({ text: t, heading: head ? head.level : 0, footer: foot > 0, safe: blockSafe, parent: blockParent }); block = ''; blockSafe = false; blockParent = null; };
  const endSkip = () => { const t = squash(skip.text); if (t) unread.push(t); skip = null; };
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*)>|([^<]+)|</g)) {
    if (m[4] !== undefined || m[0] === '<') {
      const tm = tidy(decode(m[4] ?? '<')), t = tm.replace(/\u2063/g, ' ');
      if (skip) { skip.text += t; continue; }
      if (/\S/.test(t)) { if (!block.trim()) blockParent = parentOfBlock(); if (safe > 0) blockSafe = true; }
      block += t; line += t; if (head) { head.text += t; if (!head.grey) head.main += t; }
      for (const c of caps) c.text += tm;
      continue;
    }
    const close = m[1] === '/', tag = m[2].toLowerCase(), a = m[3] || '';
    const selfClose = VOID.has(tag) || /\/\s*$/.test(a);
    // a skipped part ends at its end tag, at an end tag of a part around it, or where the next tag shuts it (an <li>
    // or a <p> whose end tag is left out): a missing end tag never hides the rest of the page
    if (skip) {
      if (selfClose) { if (BLOCK.has(tag)) skip.text += ' '; continue; }
      if (!close) {
        if (!skip.stack.length && SHUTS[skip.tag] && SHUTS[skip.tag].test(tag)) endSkip();
        else { skip.stack.push(tag); if (BLOCK.has(tag)) skip.text += ' '; continue; }
      } else {
        const i = skip.stack.lastIndexOf(tag);
        if (i >= 0) { skip.stack.length = i; if (BLOCK.has(tag)) skip.text += ' '; continue; }
        const own = tag === skip.tag;
        endSkip();
        if (own) continue;
      }
    }
    if (!close && hiddenOrMock(tag, a)) { if (!selfClose) { flushBlock(); skip = { tag, stack: [], text: '' }; } continue; }
    // the loose element stack
    if (!close && !selfClose) {
      const top = stack[stack.length - 1];
      if (top && SHUTS[top.tag] && SHUTS[top.tag].test(tag)) stack.pop();
      stack.push({ tag, id: nextId++ });
    } else if (close) { const k = stack.map((s) => s.tag).lastIndexOf(tag); if (k >= 0) stack.length = k; }
    if (SAFE.has(tag) && !selfClose) safe = Math.max(0, safe + (close ? -1 : 1));
    // string attributes a visitor or a screen reader meets
    if (!close) {
      for (const k of ATTR_COPY) { const v = attrOf(a, k); if (v && /[a-z]/i.test(v)) attrTexts.push(squash(tidy(decode(v)))); }
      if (tag === 'input' && /^(submit|button|reset)$/i.test(attrOf(a, 'type') || '')) { const v = attrOf(a, 'value'); if (v) { const t = squash(tidy(decode(v))); actions.push(t); attrTexts.push(t); } }
    }
    // captures
    for (let k = caps.length - 1; k >= 0; k--) {
      const c = caps[k];
      if (tag !== c.tag || selfClose) continue;
      c.depth += close ? -1 : 1;
      if (c.depth <= 0) { for (const part of c.text.split('\u2063')) { const t = squash(part); if (t) (c.kind === 'action' ? actions : eyebrows).push(t); } caps.splice(k, 1); }
    }
    if (!close && !selfClose) {
      if (tag === 'a' || tag === 'button') caps.push({ kind: 'action', tag, depth: 1, text: '' });
      if ((attrOf(a, 'class') || '').split(/\s+/).some((c) => EYEBROW.test(c))) caps.push({ kind: 'eyebrow', tag, depth: 1, text: '' });
    }
    // a heading's grey second half (<span class="muted">) is the line under a name, not a second fragment
    if (head && !selfClose) {
      if (head.grey) { if (tag === head.grey.tag) head.grey.depth += close ? -1 : 1; if (head.grey.depth <= 0) head.grey = null; }
      else if (!close && (attrOf(a, 'class') || '').split(/\s+/).includes('muted')) head.grey = { tag, depth: 1 };
    }
    if (/^h[1-6]$/.test(tag)) {
      flushBlock();
      if (!close) {
        // CPY-4 suspected: a short inert line just before an h1 or h2, in the same parent, not a label, link or cell
        const prev = blocks[blocks.length - 1], level = +tag[1];
        const parent = stack.length > 1 ? stack[stack.length - 2].id : 0;
        if (level <= 2 && prev && !prev.heading && !prev.safe && !prev.footer && prev.parent === parent && wc(prev.text) <= 6 && !/[.!?]$/.test(prev.text)) kickers.push(prev.text);
        head = { level, text: '', main: '', grey: null };
      } else if (head) { const t = squash(head.text); if (t && head.level <= 4) headings.push({ level: head.level, text: t, main: squash(head.main), footer: foot > 0 }); head = null; }
      continue;
    }
    if (tag === 'footer') { flushBlock(); foot = Math.max(0, foot + (close ? -1 : 1)); continue; }
    if (BLOCK.has(tag)) { flushBlock(); if (head) { head.text += ' '; head.main += ' '; } continue; }
    if (APART.has(tag)) { flushLine(); block += ' '; if (head) { head.text += ' '; head.main += ' '; } continue; }
    if (LINE.has(tag)) { flushLine(); if (!/\s$/.test(block)) block += ' '; }
  }
  flushBlock();
  if (skip) endSkip();
  for (const t of attrTexts) blocks.push({ text: t, heading: 0, footer: false, attr: true });
  const brands = brandsOf(raw, squash(title));
  return { title: squash(title), meta: squash(meta), blocks, lines, headings, all: squash(all + ' ' + attrTexts.join(' ')), unread, actions, eyebrows, kickers: kickers.filter((k) => !brands.includes(k)), brands };
}
// the client's name as the page writes it: og:site_name or application-name, the logo's text (a class ending in logo,
// brand or wordmark) and the title before its first ":", "|" or dash; one to five words each
function brandsOf(raw, title) {
  const out = new Set();
  const keep = (s) => { s = squash(tidy(decode(String(s || '').replace(/<[^>]+>/g, ' ')))).replace(/^[\s"'.,:;|·–—-]+|[\s"'.,:;|·–—-]+$/g, ''); const n = wc(s); if (n >= 1 && n <= 5 && /[a-z]/i.test(s)) out.add(s); };
  for (const m of raw.matchAll(/<meta\b[^>]*>/gi)) if (/(property|name)\s*=\s*["']?(og:site_name|application-name)["'\s>]/i.test(m[0])) keep(attrOf(m[0].slice(5), 'content'));
  const body = raw.replace(/<head\b[\s\S]*?<\/head>/i, ' ').replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/gi, ' ');
  for (const m of body.matchAll(/<(a|div|span|p|strong|b|h1)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    if ((attrOf(m[2], 'class') || '').split(/\s+/).some((c) => /(^|[_-])(logo|brand|wordmark)$/i.test(c))) keep(m[3]);
  }
  const t = title.split(/\s*[:|]\s*|\s+[–—·-]\s+/)[0];
  if (t && t !== title) keep(t);
  return [...out];
}
// a draft in a .md or .txt file: the voice card (copy/voice.md section 2: Voice:, Pairs:, Person:, Never: ...) and
// fenced blocks are notes, not copy; the footer is what stands under a heading named Footer
const DRAFT_LABEL = /^((the )?(hero|footer|prices?|faq|about|story|close|closing|nav|header|buttons|microcopy|meta)|(copy )?draft\b.*)$/i;
const CARD = /^(voice|register|pairs|person|sentences|humou?r|house words|never|tone|reader|notes?)\s*:/i;
function readText(raw) {
  const ls = []; let fence = false;
  for (const l0 of tidy(raw).split(/\r?\n/)) {
    const l = l0.trim();
    if (/^(```|~~~)/.test(l)) { fence = !fence; continue; }
    if (fence || !l || CARD.test(l.replace(/^[-*]\s+/, ''))) continue;
    ls.push(l);
  }
  const blocks = []; let foot = false;
  for (const l of ls) {
    const lv = (l.match(/^#{1,6}(?=\s)/) || [''])[0].length;
    if (lv) foot = /^#+\s*(the\s+)?footer\b/i.test(l);
    blocks.push({ text: l.replace(/^#+\s*/, '').replace(/^[-*]\s+/, ''), heading: lv <= 4 ? lv : 0, footer: foot && !lv });
  }
  // a heading that only labels a part of the draft (## Hero, ## Footer, # Copy draft: ...) is not copy
  const copy = blocks.filter((b) => !(b.heading && DRAFT_LABEL.test(b.text)));
  const headings = copy.filter((b) => b.heading).map((b) => ({ level: b.heading, text: b.text, footer: false }));
  return { title: '', meta: '', blocks: copy, lines: copy.map((b) => ({ text: b.text, footer: b.footer })), headings, all: copy.map((b) => b.text).join(' '), unread: [], actions: [], eyebrows: [], kickers: [], brands: [] };
}

// ---------------------------------------------------------------- TSX / JSX to rough HTML
// A small scanner, not a parser: code, strings, comments, regex literals and JSX elements are told apart well enough
// to pull out the static copy. See the header for what it misses.
const COPY_KEY = /(^|[a-z_])(title|subtitle|heading|headline|subheading|subhead|label|description|desc|body|text|copy|cta|caption|summary|tagline|eyebrow|kicker|quote|message|placeholder|alt|tooltip|hint|lede|intro|answer|question|blurb|excerpt|note)s?$/i;
const HEAD_KEY = /(^|[a-z_])(title|heading|headline|subheading|subhead|question)$/i;
const ACT_KEY = /(^|[a-z_])(cta|ctaLabel|ctaText|buttonText|buttonLabel|linkText|label|action)$/i;
const KEEP_ATTR = /^(class|id|role|hidden|aria-hidden|aria-label|title|placeholder|alt|value|type|href|for|data-[\w-]+)$/;
const escHtml = (s) => String(s).replace(/&(?![a-z]+;|#\d+;|#x[0-9a-f]+;)/gi, '&amp;').replace(/</g, '&lt;');
const escAttr = (s) => escHtml(s).replace(/"/g, '&quot;');
function looksLikeCode(v) {
  const s = v.trim();
  if (!/[A-Za-z]/.test(s)) return true;
  if (/^(https?:|mailto:|tel:|\/|#|\.{1,2}\/|@)/.test(s)) return true;
  if (/^[\w-]+(\.[\w-]+)+$/.test(s)) return true; // an i18n key or a file name
  if (/^[a-z][\w-]*$/.test(s) && /[-_]/.test(s)) return true; // a slug or a class
  const toks = s.split(/\s+/);
  const tw = toks.filter((t) => /[-:[\]/]/.test(t) && /^[!a-z0-9:[\]/.#%_()&-]+$/.test(t)).length;
  return tw / toks.length >= 0.5; // a Tailwind class string
}
const prosey = (v) => /[A-Za-z]/.test(v) && (/\s/.test(v.trim()) || /^[A-Z]/.test(v.trim())) && !looksLikeCode(v);
function mapTag(name) {
  if (!name) return '';
  if (/^[a-z]/.test(name)) return name.toLowerCase();
  const n = name.split('.').pop();
  if (/^(Fragment|Trans|Suspense|StrictMode)$/.test(n)) return '';
  if (/Button$/.test(n)) return 'button';
  if (/^(Link|NavLink|Anchor|A|ExternalLink)$/.test(n)) return 'a';
  if (/^H[1-6]$/.test(n)) return n.toLowerCase();
  if (/(Heading|Title)$/.test(n)) return 'h3';
  if (/^(Text|Paragraph|P|Typography|Lead|Description)$/.test(n) || /Description$/.test(n)) return 'p';
  if (/^(Image|Img|Picture)$/.test(n)) return 'img';
  if (/^Label$/.test(n)) return 'label';
  return 'div';
}
const isMockComponent = (name) => /^[A-Z]/.test(name) && /(Mock|Mockup|Screenshot|Preview|AppFrame|Device|Terminal|CodeBlock|Code|Editor)$/.test(name.split('.').pop());

function jsxToHtml(src) {
  const n = src.length;
  let i = 0, out = '', last = '', lastTok = '';
  const extras = [];
  const stack = [{ t: 'code', depth: 0, child: false }];
  const ID = /[A-Za-z_$][\w$]*/y, NUMRE = /\d[\w.]*/y, TAGNAME = /[A-Za-z_$][\w$.:-]*/y, ATTRNAME = /[A-Za-z_$][\w$:.-]*/y;
  const at = (re, j) => { re.lastIndex = j; const m = re.exec(src); return m ? m[0] : ''; };
  const readStr = (j) => {
    const q = src[j]; let k = j + 1, v = '';
    while (k < n && src[k] !== q) {
      if (src[k] === '\\') { v += src.slice(k, k + 2); k += 2; continue; }
      if (src[k] === '\n') break;
      v += src[k++];
    }
    return [unJs(v.replace(/\\([nrt])/g, ' ').replace(/\\(['"`\\])/g, '$1')), k + 1];
  };
  const readTpl = (j) => {
    let k = j + 1, v = '', dyn = false;
    while (k < n && src[k] !== '`') {
      if (src[k] === '\\') { v += src[k + 1] || ''; k += 2; continue; }
      if (src[k] === '$' && src[k + 1] === '{') { dyn = true; let d = 1; k += 2; while (k < n && d) { if (src[k] === '{') d++; else if (src[k] === '}') d--; k++; } v += ' '; continue; }
      v += src[k++];
    }
    return [unJs(v), k + 1, dyn];
  };
  const skipBalanced = (j) => { // src[j] === '{'; returns the index after its '}'
    let d = 0, k = j;
    while (k < n) {
      const c = src[k];
      if (c === '"' || c === "'") { k = readStr(k)[1]; continue; }
      if (c === '`') { k = readTpl(k)[1]; continue; }
      if (c === '/' && src[k + 1] === '/') { const e = src.indexOf('\n', k); k = e < 0 ? n : e; continue; }
      if (c === '/' && src[k + 1] === '*') { const e = src.indexOf('*/', k + 2); k = e < 0 ? n : e + 2; continue; }
      if (c === '{') d++;
      else if (c === '}') { d--; if (d === 0) return k + 1; }
      k++;
    }
    return n;
  };
  const staticExpr = (e) => {
    const s = e.trim();
    let m = s.match(/^(["'])([\s\S]*)\1$/); if (m && !m[2].includes(m[1])) return { value: unJs(m[2]), lits: m[2] };
    m = s.match(/^`([^`$]*)`$/); if (m) return { value: m[1], lits: m[1] };
    if (/^(true|false|\d+)$/.test(s)) return { value: s, lits: '' };
    const lits = [...s.matchAll(/(["'`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)].map((x) => x[2]).join(' ');
    return { value: null, lits };
  };
  const parseTag = () => { // src[i] === '<', an opening tag
    let j = i + 1;
    const name = at(TAGNAME, j); j += name.length;
    if (name && /^\s*(,|extends\b)/.test(src.slice(j, j + 12))) return null; // a TS generic arrow, <T,> or <T extends X>
    const attrs = []; let self = false, ok = false;
    while (j < n) {
      while (j < n && /\s/.test(src[j])) j++;
      const c = src[j];
      if (c === '/' && src[j + 1] === '>') { self = true; ok = true; j += 2; break; }
      if (c === '>') { ok = true; j++; break; }
      if (c === '{') { j = skipBalanced(j); continue; } // {...spread}
      const k = at(ATTRNAME, j);
      if (!k) { j++; continue; }
      j += k.length;
      while (j < n && /\s/.test(src[j])) j++;
      if (src[j] !== '=') { attrs.push({ k, v: 'true' }); continue; }
      j++; while (j < n && /\s/.test(src[j])) j++;
      if (src[j] === '"' || src[j] === "'") { const q = src[j], e = src.indexOf(q, j + 1); attrs.push({ k, v: src.slice(j + 1, e < 0 ? n : e) }); j = e < 0 ? n : e + 1; }
      else if (src[j] === '{') { const e = skipBalanced(j); const x = staticExpr(src.slice(j + 1, e - 1)); attrs.push({ k, v: x.value, lits: x.lits }); j = e; }
      else { while (j < n && !/[\s>]/.test(src[j])) j++; }
    }
    return ok ? { name, attrs, self, end: j } : null;
  };
  const openTag = (tag) => {
    const comp = /^[A-Z]/.test(tag.name);
    const mapped = mapTag(tag.name);
    let attrs = '', inner = '';
    if (isMockComponent(tag.name)) attrs += ' data-ui';
    for (const { k, v, lits } of tag.attrs) {
      const key = k === 'className' || k === 'class' ? 'class' : k === 'htmlFor' ? 'for' : k;
      if (key === 'class') { const c = v ?? lits ?? ''; if (c) attrs += ` class="${escAttr(c)}"`; continue; }
      if (v == null) continue;
      if (comp && COPY_KEY.test(k) && prosey(v)) {
        const el = HEAD_KEY.test(k) ? 'h3' : ACT_KEY.test(k) ? 'a' : 'p';
        inner += `<${el}>${escHtml(v)}</${el}>`;
        continue;
      }
      if (KEEP_ATTR.test(key)) attrs += ` ${key}="${escAttr(v)}"`;
    }
    if (mapped) out += `<${mapped}${attrs}>` + inner; else out += inner;
    i = tag.end;
    if (tag.self) { if (mapped && !VOID.has(mapped)) out += `</${mapped}>`; return true; }
    stack.push({ t: 'children', tag: mapped });
    return false;
  };
  const keyBefore = (j) => { const m = src.slice(Math.max(0, j - 80), j).match(/(?:^|[{,(\s])["']?([A-Za-z_$][\w$-]*)["']?\s*[:=]\s*$/); return m ? m[1] : ''; };
  const onLiteral = (v, pos, ctx, dyn) => {
    if (ctx.child && ctx.depth === 0 && !dyn && v.trim() && (prosey(v) || !/[A-Za-z0-9]/.test(v))) { out += ' \u2063' + escHtml(v) + '\u2063 '; return; }
    const key = keyBefore(pos);
    if (key && COPY_KEY.test(key) && prosey(v)) extras.push({ key, v });
  };
  const regexAllowed = () => last === '' || '(,=:[!&|?{};+-*%<>~^'.includes(last) || /^(return|typeof|case|do|else|in|of|yield|await|void|delete|new)$/.test(lastTok);
  const jsxAllowed = () => last === '' || '([{,;=:?!&|>'.includes(last) || /^(return|yield|default|case|await|else|do)$/.test(lastTok);

  while (i < n) {
    const ctx = stack[stack.length - 1], c = src[i];
    if (ctx.t === 'children') {
      if (c === '<') {
        if (src[i + 1] === '/') {
          const e = src.indexOf('>', i);
          if (ctx.tag) out += `</${ctx.tag}>`;
          i = e < 0 ? n : e + 1; stack.pop();
          if (stack[stack.length - 1].t === 'code') { last = ')'; lastTok = ''; }
          continue;
        }
        const tag = parseTag();
        if (tag) { openTag(tag); continue; }
        out += '&lt;'; i++; continue;
      }
      if (c === '{') { stack.push({ t: 'code', depth: 0, child: true }); last = '{'; lastTok = ''; i++; continue; }
      let e = i; while (e < n && src[e] !== '<' && src[e] !== '{') e++;
      out += src.slice(i, e); i = e; continue;
    }
    // code
    if (c === '/' && src[i + 1] === '/') { const e = src.indexOf('\n', i); i = e < 0 ? n : e; continue; }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
    if (c === '"' || c === "'") { const [v, e] = readStr(i); onLiteral(v, i, ctx, false); i = e; last = '"'; lastTok = ''; continue; }
    if (c === '`') { const [v, e, dyn] = readTpl(i); onLiteral(v, i, ctx, dyn); i = e; last = '"'; lastTok = ''; continue; }
    if (c === '/') {
      if (regexAllowed()) {
        let k = i + 1, cls = false;
        while (k < n && src[k] !== '\n') { const d = src[k]; if (d === '\\') { k += 2; continue; } if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls) { k++; break; } k++; }
        while (k < n && /[a-z]/i.test(src[k])) k++;
        i = k; last = ')'; lastTok = ''; continue;
      }
      i++; last = '/'; lastTok = ''; continue;
    }
    if (c === '<' && /[A-Za-z>]/.test(src[i + 1] || '') && jsxAllowed()) {
      const tag = parseTag();
      if (tag) { if (openTag(tag)) { last = ')'; lastTok = ''; } continue; }
    }
    if (c === '{') { ctx.depth++; i++; last = '{'; lastTok = ''; continue; }
    if (c === '}') { if (ctx.child && ctx.depth === 0) { stack.pop(); i++; continue; } ctx.depth--; i++; last = '}'; lastTok = ''; continue; }
    if (/[A-Za-z_$]/.test(c)) { const w = at(ID, i); lastTok = w; last = 'a'; i += w.length; continue; }
    if (/\d/.test(c)) { const w = at(NUMRE, i) || c; last = '0'; lastTok = ''; i += w.length; continue; }
    if (/\s/.test(c)) { i++; continue; }
    last = c; lastTok = ''; i++;
  }
  const pre = extras.map(({ key, v }) => { const el = HEAD_KEY.test(key) ? 'h3' : ACT_KEY.test(key) ? 'a' : 'p'; return `<${el}>${escHtml(v)}</${el}>`; }).join('\n');
  return (pre ? `<div data-extracted>${pre}</div>\n` : '') + out;
}

// ---------------------------------------------------------------- the rules (references/copy/tells.md, base-rules.md)
// the first generation: one is a tell (CPY-1). A word that is literal for a trade keeps it (a climbing harness, bespoke
// tailoring, leverage up to 1:30, a powerful 2,000 W motor): a regex on the words after it, or a test of (after, before).
const SLOP = ['delve', 'delves', 'tapestry', 'testament to', 'realm', 'embark', 'beacon', 'multifaceted', 'paradigm', 'myriad', 'plethora', 'meticulous', 'meticulously', 'intricate', 'interplay', 'garner',
  'elevate', 'elevates', 'elevated', 'elevating', 'unlock', 'unlocks', 'unleash', 'unleashes', 'empower', 'empowers', 'empowering', 'harness', 'supercharge', 'supercharged', 'turbocharge', 'seamless', 'seamlessly', 'effortless', 'effortlessly',
  'cutting-edge', 'revolutionary', 'revolutionize', 'revolutionise', 'transformative', 'holistic', 'next-level', 'world-class', 'best-in-class', 'game-changer', 'game changer', 'game-changing', 'state-of-the-art', 'bespoke', 'synergy', 'leverage',
  'reimagine', 'reimagined', 'reimagining', 'next-generation', 'next-gen', 'powerful', 'robust', 'nestled', 'boasts', 'unparalleled', 'unrivaled', 'unrivalled',
  // base-rules CPY-1 adds these
  'industry-leading', 'mission-critical', 'future-proof', 'future-proofed'];
const SPEC = String.raw`\d[\d,.]*\s?(w|kw|hp|ps|v|nm|mah|wh|kwh|lumens?|lm|watts?|volts?|pa|bar|cc|l|litres?|liters?|kg|rpm)\b`;
const LITERAL = {
  harness: /^(?!(es|ed|ing)?\s+(the|your|our|its|their|this|that|every|all|ai|data|power)\b)/i,
  unlock: /^s?\s+(the |your |a )?(door|doors|bike|bikes|car|phone|scooter|scooters|locker|lockers|gate|box|room)\b/i,
  unlocks: /^\s+(the |your |a )?(door|doors|bike|car|phone|scooter|locker|gate|box|room)\b/i,
  elevated: /^\s+(train|track|tracks|walkway|platform|terrace|deck|heart rate|heart-rate|position|ground|site|plot|bed|beds|garden|view|views|railway|line)\b/i,
  seamless: /^\s+(knit|knitted|knitting|garments?|socks?|tights|leggings|bras?|tubes?|pipes?|steel|gutters?|flooring|floors?|stockings|underwear)\b/i,
  bespoke: /^\s+(tailoring|tailor|tailors|suits?|shirts?|shoes|boots|jackets?|trousers|joinery|kitchens?|furniture|cabinetry|wardrobes?)\b/i,
  // finance: the ratio a broker allows ("leverage up to 1:30", "with leverage")
  leverage: (a, b) => /^\s+(of\s+\d|up to|ratios?|limits?|\d)/i.test(a) || /^[^.]{0,24}\b\d+:\d+\b/.test(a) || /\b(with|max(imum)?|margin|financial|high|low|no)\s+$/i.test(b),
  tapestry: (a, b) => /^\s+(weaving|weavers?|workshops?|class(es)?|courses?|looms?|museum|studio|restoration|conservation|kits?|wool|yarn|frames?)\b/i.test(a) || /\b(woven|wool|silk|hand-woven|medieval|antique)\s+$/i.test(b),
  intricate: /^\s+(lace|beadwork|embroidery|carvings?|inlays?|marquetry|filigree|knotwork|cutwork|quilting|stitch(ing|es)?|engravings?|joints?|dovetails?|smocking|plasterwork|ironwork|woodwork|tracery)\b/i,
  // hardware: a figure with its unit right after the word ("a powerful 2,000 W motor")
  powerful: new RegExp(String.raw`^\s+(and\s+)?${SPEC}`, 'i'),
  robust: /^\s+(steel|stainless|aluminium|aluminum|alloy|oak|ash|beech|timber|cast[- ]iron|iron|carbon|frames?|chassis|casing|housing|hinges?|axles?|welds?|tyres?|tires?|zips?|stitching|canvas|leather)\b/i,
  realm: () => KIND === 'gaming', embark: () => KIND === 'gaming', beacon: () => /^(gaming|tech|software)$/.test(KIND),
};
const literal = (w, after, before) => { const l = LITERAL[w]; return !!l && (typeof l === 'function' ? l(after, before) : l.test(after)); };
const STOCK = [/in today'?s (fast-paced|digital|modern|ever-changing|busy|landscape|world)/i, /unlock the (power|potential)/i, /harness the power/i, /the future of [a-z]+ is (here|now)/i, /say goodbye to/i,
  /whether you'?re an? /i, /look no further/i, /join (thousands|millions|hundreds) of/i, /trusted by (teams|businesses|companies|brands|people) (worldwide|everywhere|around the world)/i, /imagine a world/i,
  /ready to (transform|take your|elevate|level up)/i, /ever-evolving/i, /one-stop shop/i, /take (it|your [a-z]+|things) to the next level/i,
  /\b(it'?s|this is|we'?re|we are) not just (a|an|another)\b/i, /\bnot only\b[^.!?]{1,60}\bbut also\b/i, /\bhere'?s the thing\b/i, /\blet that sink in\b/i, /\blet'?s dive in\b/i,
  /\bit'?s (important|worth) (to note|noting)\b/i, /\b(in|with) just a few clicks\b/i, /\bwe'?ve got you covered\b/i, /\bthe possibilities are endless\b/i, /\bat your fingertips\b/i, /\b[a-z]+ made (simple|easy)\b/i,
  // base-rules CPY-1 filler openers
  /\bbuilt for the modern\b/i, /\bfor the modern (team|workplace|business|era|web|world)\b/i,
  // from anti-slop (antislop-copywriting): reader address, escalation, summary and send-off lines, stage directions
  /\byou might be wondering\b/i, /\bwe'?ve all been there\b/i, /\bsound familiar\?/i, /\bif you'?re like most (people|teams|founders|businesses|of us)\b/i,
  /\bbut that'?s not all\b/i, /\band that'?s (just|only) the beginning\b/i, /\band it gets better\b/i,
  /\b(in summary|in conclusion|all in all|at the end of the day),/i, /\bthe future (looks|is looking) bright\b/i, /\bexciting times (lie |are )?ahead\b/i,
  /\bread that again\b/i, /\bthe (takeaway|message) is (simple|clear)\b/i, /\bhere'?s the bottom line\b/i, /\bpicture this\b/i,
  /\band everything in between\b/i, /\bno one-size-fits-all\b/i];
// CPY-1 placeholder names: a tell anywhere, product UI included
const PLACEHOLDER = [/\bJane Doe\b/, /\bJohn (Doe|Smith)\b/, /\bAcme\b/, /\bNexus\b/];
const RESIDUE = [/lorem ipsum/i, /\[(your |company |brand |business )?(company|brand|business|product) name\]/i, /\bcertainly!/i, /\bi hope this helps\b/i, /\bas an ai\b/i, /\[insert\b/i, /\[NEED\b[^\]]*\]?/i,
  /\{\{\s*[\w.]+\s*\}\}/, /\bgreat question!/i,
  // chatbot openers and closers, knowledge-cutoff caveats (anti-slop)
  /\bi'?d be happy to help\b/i, /\blet me know if you (have any questions|need anything|'?d like)\b/i, /\bwould you like me to\b/i,
  /\bas of my (last|latest) (update|training)\b/i, /\bmy knowledge cut-?off\b/i, /\bi (don'?t|do not) have access to real-time\b/i];
// markdown that leaked into a rendered page (a .md draft keeps its own); "** 4242" on a card mask is not bold
const MARKDOWN = [/\*\*(?=[^\s*])[^*\n]{1,60}(?<=[^\s*])\*\*/, /(^|\s)#{2,3} [A-Z]/];
const VIRTUE = ['honest', 'honestly', 'calm', 'calmly', 'quiet', 'quietly', 'actually', 'genuine', 'genuinely', 'truly', 'simply', 'thoughtful', 'thoughtfully', 'carefully', 'intentional', 'intentionally', 'steady', 'dependable'];
// a virtue word that is literal: a quiet room, calm water, genuine parts, a motor that runs quietly, a bay that stays calm
const VIRTUE_THING = /^\s+(rooms?|bedrooms?|hours?|streets?|lanes?|roads?|corners?|carriages?|coach|zones?|side|end|areas?|nights?|mornings?|evenings?|seasons?|months?|days?|weeks?|times?|tables?|spots?|places?|gardens?|courtyards?|villages?|valleys?|bays?|beach(es)?|coves?|waters?|seas?|lakes?|loch|rivers?|harbou?r|conditions|weather|winds?|mode|motors?|fans?|pumps?|engines?|compressors?|keyboards?|keys|switches|cabins?|wards?|floors?|carriage|neighbou?rhoods?|parts?|spares?|leather|wool|silk|antiques?|replacements?|oem|flow|current|supply|pace|state|climb|descent|rain|breeze)\b/i;
const VIRTUE_LIT_WORDS = new Set(['calm', 'quiet', 'steady', 'genuine']);
const VIRTUE_MACHINE = /\b(runs?|running|hums?|closes?|shuts?|opens?|spins?|turns?|rolls?|glides?|operates?|works?|starts?|drives?|flows?|sits?)\s+$/i;
const VIRTUE_SELF = /^(team|service|staff|approach|process|brand|company|studio|design|support|people|tone|voice|work|product|app|software|advice|prices?|pricing|way|style|we|i)$/i;
const VIRTUE_PLACE = /\b(the|a|this|that|its|their|each|every|our)\s+([a-z-]+)(\s+[a-z-]+)?\s+(is|are|stays?|gets?|was|were|feels?|remains?|keeps?|lies|lie|turns?|goes|go|falls?)\s+(\w+\s+)?$/i;
function virtueLiteral(w, after, before) {
  if (/ly$/.test(w)) return VIRTUE_MACHINE.test(before);
  if (!VIRTUE_LIT_WORDS.has(w)) return false;
  if (VIRTUE_THING.test(after)) return true;
  const p = before.match(VIRTUE_PLACE);
  return !!p && !VIRTUE_SELF.test(p[3] ? p[3].trim() : p[2]) && p[1].toLowerCase() !== 'our';
}
const CAST = ['Priya', 'Okafor', 'Raman', 'Natarajan', 'Sarah J', 'Elara', 'Aisha', 'Lena M', 'Marcus', 'Dana', 'Tomas', 'Nora', 'Mara', 'Isla', 'Maya', 'Ines', 'Jess'];
const CAST_CO = ['Fieldnote', 'Kestrel', 'Halcyon', 'Brightloop', 'Northwind', 'Lumen', 'Nimbus', 'Zenith', 'Apex', 'Vertex'];
// names models keep coining: as the page's own brand (its title or h1) they are CPY-1 placeholder names
const COINED = new Set(['Fieldnote', 'Kestrel', 'Halcyon', 'Lumen', 'Nimbus']);
// CPY-5 stock second actions and CPY-8 labels that don't name their action (FRM-5 for Submit and Send)
const STOCK_CTA = {
  'CPY-5': ['learn more', 'read more', 'see more', 'view more', 'find out more', 'discover', 'discover more', 'explore', 'explore more', 'more', 'get started', 'get started free', 'get started for free', 'get started today', 'get started now', 'start now', 'book a demo', 'request a demo', 'schedule a demo', 'get a demo', 'see it in action', 'try it now', 'learn how'],
  'CPY-8': ['click here', 'here', 'ok', 'okay', 'submit', 'send', 'go', 'continue', 'confirm', 'yes', 'no'],
};
const NUM = '(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\\d+)';
const PUFF = [/\bserves as\b/i, /\bstands as\b/i, /\bpivotal\b/i, /\bcrucial\b/i, /\bplays an? (key|vital|crucial|pivotal|central) role\b/i, /\bin the heart of\b/i, /\bwhere [a-z]+(?: [a-z]+)? meets [a-z]+/i, /\bas seen in\b/i, /\bthe world of\b/i];
const REVEAL = [/\b(the result|the best part|the catch|the secret|the difference|the twist|the answer)\?\s/i, /\bwhy does (this|it) matter\?/i, /\b(one|a single) (thing|change|idea|question|rule)[^.:!?\n]{0,30}: /i, /\b(this section|below,? (we|you'?ll)|here are \d+ reasons|we'?ve added)\b/i,
  /\b(spoiler|plot twist|the kicker):/i, /\bso what does (this|that) mean( for you)?\?/i, /\bhow does it work\? (simple|easy)\b/i, /\bthe silent killer of\b/i];
// unsourced authority and staged truths (anti-slop): a claim in a costume
const AUTHORITY = [/\b(experts|analysts|studies|research|industry (observers|leaders|insiders)) (say|says|show|shows|suggest|suggests|agree|believe|confirm)\b/i,
  /\bat its core\b/i, /\bwhat really matters\b/i, /\bthe real question is\b/i, /\bthe heart of the matter\b/i, /\bthe truth is\b/i, /\bcontrary to popular belief\b/i,
  /\b(most|many) (people|teams|companies|founders) (think|believe|assume)\b/i, /\bconventional wisdom (says|holds|tells)\b/i, /\ba new era of\b/i, /\bushering in\b/i];
// a size standing in for the list the writer doesn't have
const VAGUE_COUNT = /\b(countless|numerous|a (wide|broad|vast) (range|variety|array) of|a variety of)\b/i;
// a thing given a mind: the dashboard "understands"
const AGENCY = /\b(app|dashboard|platform|tool|software|system|product|data|design|algorithm|engine|assistant|inbox|editor)s? (understands|knows|decides|wants|cares|believes|thinks|loves|feels)\b/i;
// headings named after an essay's shape, not its content
const TEMPLATE_HEAD = /^(introduction|overview|key takeaways|takeaways|final thoughts|conclusion|wrapping up|in summary|summary|the bottom line)[.:]?$/i;
// an abbreviation's full stop does not end a sentence or a heading fragment ("Rooms in St. Ives", "Breakfast at No. 7")
const ABBR = /\b(St|Ste|Dr|Mt|Mr|Mrs|Ms|Co|No|Nos|Nr|Ave|Rd|Ln|Ltd|Inc|Jr|Sr|Ft|Pt|Prof|Rev|Capt|Sgt|Lt|vs|approx|est|incl|excl|dept|tel|fig|vol|ca|cf|e\.g|i\.e|a\.m|p\.m)\./gi;
const unabbr = (s) => s.replace(ABBR, (m) => m.replace(/\./g, '․'));

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordRe = (w) => new RegExp(`\\b${esc(w).replace(/ /g, '\\s')}\\b`, 'gi');
const sentencesOf = (text) => unabbr(text).split(/(?<=[.!?])\s+(?=[A-Z"'(])/).map((s) => s.trim().replace(/․/g, '.')).filter((s) => /[a-z]/i.test(s));
const clip = (s, n = 110) => (s.length > n ? s.slice(0, n - 3) + '...' : s);
const wc = (s) => s.split(/\s+/).filter(Boolean).length;
// the sentence of a block that holds the character at i
function sentenceAt(b, i) {
  const t = unabbr(b);
  let s = 0; for (const m of t.matchAll(/[.!?](?=\s+[A-Z"'(])/g)) { if (m.index >= i) break; s = m.index + 1; }
  const e = t.slice(i).search(/[.!?](\s+[A-Z"'(]|\s*$)/);
  return b.slice(s, e < 0 ? b.length : i + e + 1).trim();
}

// the source line of a hit: search the source, decoded line by line, for the match, then for its sentence's first
// words; successive hits of the same string take successive occurrences
function locator(raw) {
  const norm = raw.split('\n').map((l) => tidy(decode(unJs(l)))).join('\n');
  const cursors = new Map();
  const lineAt = (idx) => { let c = 1; for (let k = 0; k < idx; k++) if (norm.charCodeAt(k) === 10) c++; return c; };
  const find = (t0, from0 = null, limit = Infinity) => {
    const t = (t0 || '').trim(); if (!t) return null;
    const re = new RegExp(t.split(/\s+/).map(esc).join('\\s+'), 'gi');
    const key = t.toLowerCase(), from = from0 ?? (cursors.get(key) || 0);
    re.lastIndex = from; let x = re.exec(norm);
    if (!x && from && from0 == null) { re.lastIndex = 0; x = re.exec(norm); }
    if (!x || x.index - from > limit) return null;
    if (from0 == null) cursors.set(key, x.index + Math.max(1, x[0].length));
    return x.index;
  };
  return (hit) => {
    // a short match (a dash, a word) is found inside its sentence, so a comment or a class name above it is passed over
    if (hit.s && hit.s !== hit.m) {
      const sw = hit.s.split(/\s+/).filter(Boolean);
      for (const anchor of [hit.s, sw.slice(0, 4).join(' '), sw.slice(0, 2).join(' ')]) {
        if (!anchor || anchor === hit.m) continue;
        const p = find(anchor);
        if (p == null) continue;
        const q = find(hit.m, p, hit.s.length + 400);
        return lineAt(q ?? p);
      }
    }
    const tries = [hit.m];
    const words = (hit.s || hit.m).split(/\s+/).filter(Boolean);
    if (hit.s && hit.s !== hit.m) tries.push(hit.s);
    if (words.length > 4) tries.push(words.slice(0, 4).join(' '));
    const longw = (hit.m.match(/[A-Za-z][\w'-]{4,}/g) || [])[0]; if (longw) tries.push(longw);
    for (const t0 of tries) {
      const t = (t0 || '').trim(); if (!t) continue;
      const re = new RegExp(t.split(/\s+/).map(esc).join('\\s+'), 'gi');
      const key = t.toLowerCase(), from = cursors.get(key) || 0;
      re.lastIndex = from; let x = re.exec(norm);
      if (!x && from) { re.lastIndex = 0; x = re.exec(norm); }
      if (x) { cursors.set(key, x.index + Math.max(1, x[0].length)); return lineAt(x.index); }
    }
    return null;
  };
}

function lint(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const ext = path.extname(file).toLowerCase();
  const isHtml = /^\.(html?|tsx|jsx)$/.test(ext);
  const R = /^\.html?$/.test(ext) ? readHtml(raw) : /^\.(tsx|jsx)$/.test(ext) ? readHtml(jsxToHtml(raw)) : readText(raw);
  const res = lintRead(R, isHtml);
  const locate = locator(raw);
  for (const f of res.findings) for (const h of f.hits) h.line = locate({ m: h.match, s: h.sentence });
  if (isHtml) {
    const dead = deadLinks(raw, /^\.html?$/.test(ext));
    if (dead.length) {
      res.findings.push({ sev: 'FAIL', id: 'INT-14', count: dead.length, msg: `${dead.length} dead link${dead.length > 1 ? 's' : ''} (href "#", empty, javascript:, or an in-page anchor with no target)`,
        fix: 'point it at a page or section that exists, make an action a <button> with its handler (ACC-8), or remove it', hits: dead });
      res.findings.sort((a, b) => ({ FAIL: 0, WARN: 1, INFO: 2 }[a.sev] - { FAIL: 0, WARN: 1, INFO: 2 }[b.sev]));
    }
  }
  return { ...res, file, kind: KIND || null };
}
// INT-14: links that go nowhere. In .tsx/.jsx ids may be set at runtime, so only "#", empty and javascript: count there.
function deadLinks(raw, checkTargets) {
  const src = raw.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' ')).replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, (m) => m.replace(/[^\n]/g, ' '));
  const ids = new Set([...src.matchAll(/\s(?:id|name)\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]));
  const out = [];
  for (const m of src.matchAll(/<a\b([^>]*)>/gi)) {
    const href = attrOf(m[1], 'href');
    if (href == null) continue;
    const h = href.trim();
    let bad = h === '' || h === '#' || /^javascript:/i.test(h);
    if (!bad && checkTargets && /^#[^#]/.test(h) && h !== '#top') {
      let id = h.slice(1); try { id = decodeURIComponent(id); } catch { /* keep it raw */ }
      bad = !ids.has(id);
    }
    if (bad) { const tag = clip(squash(m[0]), 160); out.push({ match: tag, sentence: tag, line: src.slice(0, m.index).split('\n').length }); }
  }
  return out;
}
function lintRead(R, isHtml) {
  const body = R.blocks.map((b) => b.text);
  const visible = R.blocks.filter((b) => !b.attr).map((b) => b.text);
  const text = visible.join('\n');
  const proseBlocks = R.blocks.filter((b) => !b.attr && wc(b.text) >= 5).map((b) => b.text);
  const prose = proseBlocks.join(' ');
  const words = wc(text);
  const out = [];
  // hits are { m: what matched, s: the sentence it is in } (or plain strings)
  const hitOf = (h) => (typeof h === 'string' ? { m: h, s: h } : h);
  const add = (sev, id, hits, msg, fix) => out.push({ sev, id, count: Array.isArray(hits) ? hits.length : hits, msg, fix,
    hits: Array.isArray(hits) ? hits.map(hitOf).map((x) => (x.m === x.s ? { match: clip(x.s, 160), sentence: clip(x.s, 160) } : { match: clip(x.m, 80), sentence: clip(x.s, 160) })) : [] });
  // every match of a pattern, with its sentence
  const hitsIn = (re, src = body) => src.flatMap((b) => [...b.matchAll(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'))].map((m) => ({ m: m[0].trim(), s: sentenceAt(b, m.index) })));
  const withMeta = [...body, R.title, R.meta].filter(Boolean);

  // ---- residue, the old slop, stock phrases, placeholder names (CPY-1)
  const residue = [...RESIDUE, ...(isHtml ? MARKDOWN : [])].flatMap((re) => hitsIn(re, withMeta));
  if (residue.length) add('FAIL', 'copy-residue', residue, 'chatbot residue, a template token, markdown or a [NEED] left on the page', 'write the real words from the brief, or leave the element out and name the gap in the handoff (HON-1)');
  // a listed word inside the client's name (Elevate Pilates, Beacon Dental) is the name, not copy
  const brandRes = (R.brands || []).filter((n) => SLOP.some((w) => wordRe(w).test(n))).map((n) => new RegExp(`(?<![\\w-])${esc(n).replace(/ /g, '\\s+')}(?![\\w-])`, 'g'));
  const inBrand = (b, i, len) => brandRes.some((re) => [...b.matchAll(re)].some((x) => x.index <= i && i + len <= x.index + x[0].length));
  const branded = [];
  const slopIn = (src, mark) => {
    const found = [];
    for (const w of SLOP) for (const b of src) for (const m of b.matchAll(wordRe(w))) {
      const after = b.slice(m.index + m[0].length, m.index + m[0].length + 40), before = b.slice(Math.max(0, m.index - 40), m.index);
      if (literal(w, after, before)) continue;
      if (inBrand(b, m.index, m[0].length)) { if (mark) branded.push({ m: m[0].toLowerCase(), s: sentenceAt(b, m.index) }); continue; }
      found.push({ m: m[0].toLowerCase(), s: sentenceAt(b, m.index) });
    }
    return found;
  };
  const slop = slopIn(withMeta, true);
  if (slop.length) add('FAIL', 'CPY-1', slop, `buzzwords (${[...new Set(slop.map((s) => s.m))].slice(0, 6).join(', ')})`, 'replace each word with the fact it stands in for: the step count, the figure, the material, the place');
  if (branded.length) add('WARN', 'CPY-1', branded, `the brand name holds a listed word (${[...new Set(branded.map((s) => s.m))].join(', ')}): read as the name, not counted`, 'keep it when the brief gives this name and say so in the handoff; a name you coined gets another');
  const stock = STOCK.flatMap((re) => hitsIn(re, withMeta));
  if (stock.length) add('FAIL', 'CPY-1', stock, 'stock phrases and filler openers that fit any business', 'say what this business does, for whom, with one fact from the brief');
  const placeholders = PLACEHOLDER.flatMap((re) => hitsIn(re, [...body, ...(R.unread || []), R.title].filter(Boolean)));
  if (placeholders.length) add('FAIL', 'CPY-1', placeholders, 'placeholder names (Jane Doe, John Smith, Acme, Nexus)', 'names from the brief; sample data in product UI gets names that fit its locale and generation (HON-3)');
  // words in a part the lint skips (a product-UI slot, a hidden part): copy moved there to get past the lint is still copy
  const unread = R.unread || [];
  const hid = [...slopIn(unread), ...STOCK.flatMap((re) => hitsIn(re, unread))];
  if (hid.length) add('WARN', 'copy-unread', hid, `${hid.length} buzzword${hid.length > 1 ? 's or phrases' : ' or phrase'} inside a product-UI slot or a hidden part`, 'if a visitor reads it as the page\'s copy, it is copy: fix it there; a real product screen\'s own strings may stay, say so in the handoff');

  // ---- budgeted devices: WARN over the budget; at twice the budget plus one or more, a tic. The rebuttal-cadence
  // family (two-fragment headings, contrast frames) is CPY-1 at that point and FAILs; the others stay WARN.
  const budget = (id, hits, max, msg, fix, tic = null) => {
    const failAt = max * 2 + 1;
    if (tic && hits.length >= failAt) add('FAIL', tic, hits, `${msg}: ${hits.length}, budget ${max} (the rebuttal cadence, a tic)`, `budget ${max} a page: ${fix}`);
    else if (hits.length >= failAt && id !== 'copy-ing-rider') add('WARN', id, hits, `${msg}: ${hits.length}, budget ${max} (a tic, not a device)`, `budget ${max} a page: ${fix}`);
    else if (hits.length > max) add('WARN', id, hits, `${msg}: ${hits.length}, budget ${max}`, `budget ${max} a page: ${fix}`);
    else if (hits.length) add('INFO', id, hits, `${msg}: ${hits.length} of ${max}`, '');
  };
  const hText = R.headings.filter((h) => !h.footer).map((h) => h.text);
  const hMain = R.headings.filter((h) => !h.footer).map((h) => h.main ?? h.text);
  budget('copy-two-fragment', hMain.filter((h) => /^[^.?!]{2,48}[.!] [^.?!]{2,55}[.!]?$/.test(unabbr(h)) && wc(h) <= 14), 1, 'two-fragment headings "X. Y."', 'spend it once where it lands hardest; give the other headings a plain label, a claim or the thing they name', 'CPY-1');
  budget('copy-number-pair', hMain.filter((h) => new RegExp(`^${NUM}\\b[^.]*?[,.]\\s+${NUM}\\b`, 'i').test(unabbr(h))), 1, 'number-pair headings "Four X, one Y"', 'say what the section holds ("Recent buildings") and let the first line carry the claim');
  // a question in the buyer's words (an FAQ entry) is not the device
  const contrast = hitsIn(/, not (?!only|just)[a-z]|\bisn't\b|\bnot just\b|\brather than\b|\binstead of\b|\bwithout the\b|\bnot by\b/i, visible.filter((b) => !/\?\s*$/.test(b)));
  budget('copy-contrast', contrast, 2, 'contrast frames ("X, not Y", isn\'t, rather than, instead of, without the)', 'state the positive fact on its own; count all the forms together', 'CPY-1');
  // CPY-1 rebuttal cadence: "Not a feature. A platform."
  const rebuttal = hitsIn(/\bNot (?:a |an |just |another |only )?[^.!?\n]{1,40}[.!?]\s+(?:A|An|It'?s|The|Just|This is|We'?re)\s[^.!?\n]{1,40}[.!?]?/, visible);
  if (rebuttal.length >= 3) add('FAIL', 'CPY-1', rebuttal, `the rebuttal cadence ("Not a feature. A platform."): ${rebuttal.length}`, 'say what it is once, plainly; cut the "not" half');
  else if (rebuttal.length) add('INFO', 'CPY-1', rebuttal, `the rebuttal cadence: ${rebuttal.length} (FAIL at 3)`, '');
  budget('copy-negation', hitsIn(/\bNo [^.,\n]{1,30}(, no |\. No )[^.\n]{0,40}/, visible), 1, 'negation runs "No X, no Y"', 'keep one, and only if each item is a refusal a buyer can check');
  const virtue = [];
  for (const b of proseBlocks) for (const w of VIRTUE) for (const m of b.matchAll(wordRe(w))) {
    const word = m[0].toLowerCase(), after = b.slice(m.index + m[0].length, m.index + m[0].length + 30), before = b.slice(Math.max(0, m.index - 50), m.index);
    if (virtueLiteral(word, after, before)) continue;
    virtue.push({ m: word, s: sentenceAt(b, m.index) });
  }
  budget('copy-virtue', virtue, 2, 'virtue words about the business (honest, calm, quiet, actually, simply...; a quiet room or calm water is literal and not counted)', 'show it with a fact or a limit from the brief instead of saying it');
  const riders = hitsIn(/, (ensuring|enabling|allowing|empowering|helping|letting|giving|making it|creating|delivering|fostering)\b[^\n]*/i, visible);
  budget('copy-ing-rider', riders, 1, '-ing riders (", ensuring...", ", allowing...")', 'end the sentence at its claim, or make the rider its own sentence with a subject');
  // one fact repeated word for word where it belongs is one use
  const phrases = (re) => [...new Set(visible.flatMap((b) => [...b.matchAll(new RegExp(re.source, 'gi'))].map((m) => m[0].toLowerCase())))];
  budget('copy-since', phrases(/\bsince (19|20)\d\d\b/), 1, '"since [year]"', 'say it once, where it matters');
  budget('copy-response-time', phrases(/\b(within|in under) (one|two|three|24|48|\d+) (working |business )?(days?|hours?)\b/), 1, 'response-time promises', 'keep one, only if the brief gives it');
  budget('copy-puffery', PUFF.flatMap((re) => hitsIn(re, visible)), 0, 'puffery and dead metaphors (serves as, pivotal, in the heart of, where X meets Y, as seen in)', 'name the street, the figure or the outlet; plain "is" and "has" read as a person');
  budget('copy-reveal', REVEAL.flatMap((re) => hitsIn(re, visible)), 0, 'staged reveals and process talk ("The result?", "One thing changed: X", "this section")', 'make the point directly; the page never talks about itself');
  budget('copy-authority', AUTHORITY.flatMap((re) => hitsIn(re, visible)), 0, 'unsourced authority and staged truths (experts say, at its core, the truth is, most people think, a new era of)', 'name the source and the figure, or state the claim plainly as your own');
  budget('copy-vague-count', hitsIn(VAGUE_COUNT, visible), 1, 'vague quantities (countless, numerous, a wide range of)', 'name the things, or give the count from the brief');
  budget('copy-agency', hitsIn(AGENCY, visible), 0, 'a product given a mind ("the dashboard understands")', 'say what it does: "opens on the three numbers you check each morning"');
  budget('copy-template-heading', hText.filter((h) => TEMPLATE_HEAD.test(h.trim())), 0, 'headings named after an essay\'s shape (Overview, Key takeaways, Final thoughts)', 'name what the section holds');
  // Title Case On Every Word of a heading or card title: three or more words of four letters or more, all capitalised
  const titleCase = R.headings.filter((h) => !h.footer && h.level >= 2).map((h) => h.text).filter((h) => {
    const long = h.split(/\s+/).map((w) => w.replace(/[^\p{L}]/gu, '')).filter((w) => w.length >= 4);
    return long.length >= 3 && long.every((w) => /^\p{Lu}\p{Ll}/u.test(w));
  });
  budget('copy-title-case', titleCase, 1, 'headings in Title Case', 'sentence case, unless title case is the client\'s house style (say so in the handoff)');
  budget('copy-caps', hitsIn(/\b[A-Z]{2,}(?: [A-Z]{2,}){2,}\b/, proseBlocks), 0, 'a run of capitals shouting inside a sentence', 'write the emphasis into the sentence; caps stay for acronyms and the one shouted line a loud voice allows');
  const proofy = hitsIn(/\b\d+(\.\d+)?\s?x (faster|more|better|cheaper|quicker)\b|\b\d[\d,.]*\s?(k|m)?\+ (teams|customers|users|companies|businesses|clients|people|members|creators|developers|happy)\b|\b(9\d|100)% (of )?(customers|clients|users|satisfaction|satisfied)\b/i, visible);
  if (proofy.length) add('WARN', 'HON-1', proofy, `${proofy.length} proof figure${proofy.length > 1 ? 's' : ''} ("3x faster", "10,000+ teams", "98% satisfied")`, 'keep a figure only when the brief gives it, with its unit and source, in a sentence; otherwise an empty slot named in the handoff');

  // ---- punctuation (CPY-2, CPY-3)
  const dashSrc = [...body, R.title].filter(Boolean);
  const emd = dashSrc.flatMap((b) => [...b.matchAll(/—/g)].map((m) => ({ m: '—', s: sentenceAt(b, m.index) })));
  if (emd.length) add('FAIL', 'CPY-2', emd, `${emd.length} em dash${emd.length > 1 ? 'es' : ''} in visible copy`, 'a comma, a colon, brackets, a full stop, or a rewrite');
  const isRange = (b, k) => /(\d|\d\s?(%|k|m|h|am|pm|a\.m\.|p\.m\.))\s?$/i.test(b.slice(Math.max(0, k - 8), k)) && /^\s?[$€£]?\d/.test(b.slice(k + 1, k + 6))
    || (/\p{L}$/u.test(b.slice(Math.max(0, k - 1), k)) && /^\p{L}/u.test(b.slice(k + 1, k + 2))); // an unspaced word range: Monday–Friday, Lisbon–Porto
  const end = dashSrc.flatMap((b) => [...b.matchAll(/–/g)].filter((m) => !isRange(b, m.index)).map((m) => ({ m: '–', s: sentenceAt(b, m.index) })));
  if (end.length) add('FAIL', 'CPY-2', end, `${end.length} en dash${end.length > 1 ? 'es' : ''} outside a range`, 'en dashes only in unspaced ranges (9–5, 10–20 €, Monday–Friday); elsewhere a comma, a colon or a rewrite');
  const spaced = proseBlocks.flatMap((b) => [...b.matchAll(/[A-Za-z,)] -{1,2} [A-Za-z(]|[A-Za-z]--[A-Za-z]/g)].map((m) => ({ m: m[0], s: sentenceAt(b, m.index) })));
  if (spaced.length) add('WARN', 'CPY-2', spaced, `${spaced.length} spaced hyphen${spaced.length > 1 ? 's' : ''} used as a dash`, 'the em dash ban is not a hyphen budget: a comma, a colon or a full stop');
  const dots = visible.filter((b) => /\S\s*[·•]\s*[^·•]+[·•]\s*\S/.test(b));
  if (dots.length) add('FAIL', 'CPY-3', dots, 'meta strings joined by middle dots or bullets ("A · B · C")', 'line breaks, columns or hairlines; one dot in a byline is fine');
  const arrows = R.actions.filter((a) => /(^\s*(←|<-|‹|«)|(→|↗|↘|->|›|»)\s*$)/.test(a));
  if (arrows.length) add('FAIL', 'CPY-3', arrows, 'an arrow glued to link or button text ("Learn more →")', 'a verb as the label; an icon, if any, is an icon from the library with aria-hidden');
  const bang = visible.filter((b) => b.includes('!') && /[a-z]/i.test(b));
  if (bang.length) add('WARN', 'copy-exclaim', bang, `${bang.length} line${bang.length > 1 ? 's' : ''} with an exclamation mark`, 'end on a full stop');

  // ---- actions (CPY-5, CPY-8)
  const label = (a) => a.toLowerCase().replace(/[→↗↘›»←‹«]|->|<-/g, '').replace(/[.!?,:]+$/, '').trim();
  for (const [id, list] of Object.entries(STOCK_CTA)) {
    const hits = R.actions.filter((a) => list.includes(label(a)));
    if (hits.length) add('WARN', id, hits, id === 'CPY-5' ? 'stock action labels ("Learn more", "Get started", "Book a demo")' : 'labels that don\'t name their action ("Submit", "OK", "Click here")', id === 'CPY-5' ? 'one action named for what the visitor gets (Book a room, Start a free trial), or a second that does something different' : 'a verb and its object ("Request a table", "Archive 3 invoices"); the success line uses the same words');
  }

  // ---- eyebrows and kickers (CPY-4)
  if (R.eyebrows.length) add('FAIL', 'CPY-4', R.eyebrows, `${R.eyebrows.length} eyebrow or kicker label${R.eyebrows.length > 1 ? 's' : ''} (class eyebrow, kicker, overline...)`, 'delete it and let the heading speak; if the heading was figurative, the plain label becomes the heading');
  const kick = R.kickers.filter((k) => !R.eyebrows.includes(k));
  if (kick.length) add('WARN', 'CPY-4', kick, `${kick.length} short line${kick.length > 1 ? 's' : ''} just before an h1 or h2 (a suspected eyebrow)`, 'delete it unless it is a label, a byline, a <time> or a live status chip');

  // ---- numbers in strips, markers
  // a run of short number lines with no sentence between: a stat strip. Prices and times are a menu or a timetable,
  // and step numbers set apart (01, 02) are counted as step numbers (copy-numbered), not as figures.
  const PRICE = /^([$€£]\s?)?(\d{1,6}|\d{1,3}([.,' ]\d{3})+)([.,]\d{1,2})?\s?(€|£|\$|eur|kr|chf|zł|,-)?$/i;
  const TIME = /^\d{1,2}[:.]\d\d\s?(am|pm|a\.m\.|p\.m\.)?(\s?[–-]\s?\d{1,2}[:.]\d\d\s?(am|pm)?)?$/i;
  const STAT = /^[~<>≈+−-]?\s?[$€£]?\d[\d,.]*\s?(%|\+|k|kg|m|ms|min|x|×|★|\/5|\/10| ?of \d+| ?days?| ?hrs?| ?hours?| ?years?| ?weeks?)?$|^\d+(\.\d)?\s?\/\s?5$/i;
  let run = { s: 0, t: 0, l: [] }; const strips = [];
  // one unit down a column (75 min, 60 min, 45 min) is a timetable or a spec list, not a strip of claims
  const unit = (l) => (l.match(/[^\d\s.,]+\s*$/) || [''])[0].trim().toLowerCase();
  const endRun = () => {
    const units = new Set(run.l.filter((l) => !TIME.test(l)).map(unit));
    if ((run.s >= 3 || (run.s >= 2 && run.s + run.t >= 3)) && !(units.size === 1 && !units.has(''))) strips.push(run.l.join(' / '));
    run = { s: 0, t: 0, l: [] };
  };
  for (const { text: l } of R.lines) {
    if (/^0\d\.?$/.test(l)) continue;
    if (PRICE.test(l) && /[.,]\d{2}\b|[$€£]|eur|kr|chf/i.test(l)) continue;
    if (TIME.test(l)) { run.t++; run.l.push(l); } else if (STAT.test(l)) { run.s++; run.l.push(l); } else if (wc(l) > 9) endRun();
  }
  endRun();
  if (strips.length) add('WARN', 'HON-1', strips, `stat strip x${strips.length}`, 'a strip only of figures the brief gives (a price, hours, a count); otherwise each number in the sentence it proves, or a slot named in the handoff');
  const numbered = R.lines.filter((l) => /^0\d\.?$/.test(l.text)).length;
  if (numbered >= 6) add('WARN', 'copy-numbered', numbered, `${numbered} step numbers`, 'number only steps that happen in order (CPY-6)');

  // ---- people and names, product UI included
  const people = CAST.filter((n) => new RegExp(`\\b${esc(n)}\\b`).test(R.all));
  if (people.length) add('WARN', 'copy-cast', people, `default-cast names: ${people.join(', ')}`, 'person names come only from the brief; sample names in product UI fit its locale and generation, not the names every model picks');
  const brandText = [R.title, ...R.headings.filter((h) => h.level === 1).map((h) => h.text)].join(' ');
  const cos = CAST_CO.filter((n) => new RegExp(`\\b${esc(n)}\\b`).test(R.all));
  const brandCos = cos.filter((n) => COINED.has(n) && new RegExp(`\\b${esc(n)}\\b`).test(brandText));
  if (brandCos.length) add('FAIL', 'CPY-1', brandCos, `the brand is a name every model coins: ${brandCos.join(', ')}`, 'coin another name; if the brief gives this name, the user can waive it with the brief as the reason');
  const otherCos = cos.filter((n) => !brandCos.includes(n));
  if (otherCos.length) add('WARN', 'copy-cast-company', otherCos, `default fictional company names: ${otherCos.join(', ')}`, 'coin another name');
  const quotes = visible.filter((b) => /^["“][^\n]{20,}["”]$/.test(b)).length;
  if (quotes >= 3) add('INFO', 'HON-1', quotes, `${quotes} quoted testimonials`, 'only quotes the brief gives, with name and role or town; none is fine');

  // ---- the footer: facts, not a sign-off
  const footLines = R.lines.filter((l) => l.footer).map((l) => l.text);
  const tailLines = footLines.length || !isHtml ? footLines : R.lines.slice(-10).map((l) => l.text);
  const signoff = tailLines.filter((l) => /^(made|designed|built|crafted|roasted|grown|brewed|baked|written|fired|poured|stitched|shot|printed|sewn|cooked)\b[^.]{0,40}\b(in|by|on|with|at|since)\b/i.test(l) || /^(every|since) [^.]{3,30}\.$/i.test(l));
  if (signoff.length) add('WARN', 'copy-footer-signoff', signoff, 'a sign-off line in the footer', 'the footer holds facts: the brand, the year, Privacy, Terms, the credits line');
  const cy = [...(R.all + ' ' + R.title).matchAll(/©\s*(?:[^\d\n]{0,30}?)((?:19|20)\d\d)(?:\s*[–-]\s*((?:19|20)\d\d))?/g)].map((m) => +(m[2] || m[1]));
  if (cy.length && Math.max(...cy) < YEAR) add('WARN', 'copy-stale-year', cy.map((y) => `© ${y}`), `the copyright line says ${Math.max(...cy)}`, `write the current year (${YEAR})`);

  // ---- lists of three and rhythm: information only, unless the rhythm is a drumbeat
  const triads = [...prose.matchAll(/(?:^|[.:;!?] |, )([a-z][\w'-]*(?: [\w'-]+){0,2}), ([a-z][\w'-]*(?: [\w'-]+){0,2}),? (?:and|or) ([\w'-]+)/gi)].map((m) => m[0].replace(/^[.:;!?,] /, ''));
  if (triads.length) add('INFO', 'copy-triads', triads, `${triads.length} list${triads.length > 1 ? 's' : ''} of three (about one in ${Math.round(words / triads.length)} words)`, '');
  const sents = sentencesOf(prose);
  if (sents.length >= 15) {
    const lens = sents.map(wc), mean = lens.reduce((a, b) => a + b, 0) / lens.length;
    const sd = Math.sqrt(lens.reduce((a, b) => a + (b - mean) ** 2, 0) / lens.length), frag = lens.filter((n) => n <= 4).length / lens.length;
    add('INFO', 'copy-rhythm', 0, `${sents.length} sentences, mean ${mean.toFixed(1)} words, spread ${sd.toFixed(1)}, ${(frag * 100).toFixed(0)}% of 4 words or fewer`, '');
    if (sd < 4) add('WARN', 'copy-rhythm', 0, `every sentence about ${mean.toFixed(0)} words long (spread ${sd.toFixed(1)})`, 'let length follow meaning: one sentence a section may run long');
    if (frag > 0.3) add('WARN', 'copy-rhythm', 0, `${(frag * 100).toFixed(0)}% of sentences are 4 words or fewer`, 'join the fragments that carry one thought');
  }
  const order = { FAIL: 0, WARN: 1, INFO: 2 };
  out.sort((a, b) => order[a.sev] - order[b.sev]);
  const first = R.headings.find((h) => h.level === 1 && !h.footer) || R.headings[0];
  return { words, headings: hText, hero: first ? first.text : '', findings: out };
}

// ---------------------------------------------------------------- across files
function crossFile(results) {
  if (results.length < 2) return { heroes: [], shared: [] };
  const shape = (h) => h.toLowerCase().replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+)\b/g, '#').replace(/[^a-z# ]/g, '').trim();
  // each file by its path below the folder all of them share
  const dirs = results.map((r) => path.resolve(path.dirname(r.file)).split(path.sep));
  let k = 0; while (dirs.every((d) => k < d.length && d[k] === dirs[0][k])) k++;
  const name = (f) => path.relative(dirs[0].slice(0, k).join(path.sep) || path.sep, path.resolve(f)).split(path.sep).join('/');
  const grams = new Map();
  for (const r of results) {
    const seen = new Set();
    for (const h of r.headings) {
      const toks = shape(h).split(/\s+/);
      for (let i = 0; i + 3 <= toks.length; i++) {
        const g = toks.slice(i, i + 3).join(' ');
        if (/^(the|a|of|and|to|in|for|your|our|we|you)( |$)/.test(g) && /( the| a| of| and| to)$/.test(g)) continue;
        if (!seen.has(g)) { seen.add(g); grams.set(g, (grams.get(g) || []).concat(name(r.file))); }
      }
    }
  }
  const shared = [...grams].filter(([, fs_]) => fs_.length >= 2).map(([g, fs_]) => `"${g}" in ${fs_.length} files: ${fs_.join(', ')}`).slice(0, 25);
  return { heroes: results.map((r) => `${name(r.file)}: ${r.hero || '(no heading)'}`), shared };
}

// ---------------------------------------------------------------- run
const paths = files.map((f) => { try { return fs.statSync(f).isDirectory() ? path.join(f, 'index.html') : f; } catch { return f; } });
const results = [];
for (const f of paths) { try { results.push(lint(f)); } catch (e) { die(`cannot read ${f}: ${e.message}`); } }
const cross = crossFile(results);
const failed = results.some((r) => r.findings.some((f) => f.sev === 'FAIL'));
const evidenceOf = (h) => (h.match === h.sentence ? h.sentence : `"${h.match}" in: ${h.sentence}`);
if (asJson) {
  const findings = [];
  for (const r of results) for (const f of r.findings) {
    if (f.sev === 'INFO') continue;
    const base = { id: f.id, grade: f.sev, file: r.file };
    if (f.hits.length) for (const h of f.hits) findings.push({ ...base, line: h.line ?? null, evidence: evidenceOf(h), fix: f.fix });
    else findings.push({ ...base, line: null, evidence: f.msg, fix: f.fix });
  }
  const filesOut = results.map((r) => ({ file: r.file, kind: r.kind, words: r.words, fail: r.findings.filter((f) => f.sev === 'FAIL').reduce((a, f) => a + Math.max(1, f.hits.length), 0), warn: r.findings.filter((f) => f.sev === 'WARN').reduce((a, f) => a + Math.max(1, f.hits.length), 0) }));
  console.log(JSON.stringify({ findings, files: filesOut, cross }, null, 1));
} else {
  for (const r of results) {
    const n = (s) => r.findings.filter((f) => f.sev === s).length;
    console.log(`\n== ${r.file}  (${r.words} words)  ${n('FAIL')} FAIL, ${n('WARN')} WARN`);
    for (const f of r.findings) {
      console.log(`  ${f.sev.padEnd(4)} ${f.id.padEnd(20)} ${f.msg}`);
      for (const h of f.hits.slice(0, 6)) console.log(`       ${h.line ? ('L' + h.line).padEnd(6) : '      '}${clip(evidenceOf(h), 130)}`);
      if (f.hits.length > 6) console.log(`       ... and ${f.hits.length - 6} more`);
      if (f.fix && f.sev !== 'INFO') console.log(`       fix: ${f.fix}`);
    }
  }
  if (cross.heroes.length) {
    console.log('\n== across files: the first headings side by side');
    for (const h of cross.heroes) console.log('  ' + h);
    if (cross.shared.length) { console.log('== heading phrases shared across files'); for (const s of cross.shared) console.log('  ' + s); }
  }
}
process.exit(failed ? 1 : 0);
