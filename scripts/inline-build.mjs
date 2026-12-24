#!/usr/bin/env node
/**
 * inline-build.mjs
 *
 * Reads HTML files from /out (11ty's nested directory output),
 * inlines CSS, JS and images, then writes:
 *
 *   /out-standalone/  — flat sibling .html files + assets/ (browsable via file://)
 *   /out-spa/         — single app.html + app.html.gz  (hash-routed SPA)
 *
 * Usage:
 *   node scripts/inline-build.mjs               # individual standalone pages
 *   node scripts/inline-build.mjs --spa          # combined SPA with hash routing
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'fs';
import { join, dirname, resolve, relative, extname, basename } from 'path';
import { fileURLToPath } from 'url';
import { gzipSync } from 'zlib';
import { minify as terserMinify } from 'terser';
import { transform as lcssTransform, browserslistToTargets } from 'lightningcss';
import browserslist from 'browserslist';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const OUT_DIR = join(ROOT, process.env.ELEVENTY_OUTPUT || 'out');
const SRC_DIR = join(ROOT, 'src');
const STANDALONE_DIR = join(ROOT, 'out-standalone');
const SPA_DIR = join(ROOT, 'out-spa');
const SPA_MODE = process.argv.includes('--spa');
const SKIP_FRESHNESS = process.argv.includes('--no-freshness-check');

// ── Helpers ────────────────────────────────────────────────────

function ensureDir(dir) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

function serializeForScript(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function findFiles(dir, ext, files = []) {
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      findFiles(full, ext, files);
    } else if (full.endsWith(ext)) {
      files.push(full);
    }
  }
  return files;
}

/**
 * Prerequisite + freshness guard.
 *
 * Fails loudly if the 11ty output dir is missing or empty — the downstream
 * inline builds cannot run until 11ty has produced HTML. Also warns if any
 * source file under `src/` has a newer mtime than `<out>/index.html`, which
 * almost always means someone forgot to re-run `npm run build` after editing
 * templates.
 *
 * The output dir honors the `ELEVENTY_OUTPUT` env var (see OUT_DIR at the
 * top of this file), so all user-facing messages print the resolved path
 * rather than a hardcoded `/out`.
 *
 * The staleness check is advisory (warning, not error) so that fast iteration
 * on inline-build.mjs itself doesn't constantly trip it. Pass
 * --no-freshness-check to silence the warning entirely.
 */
function assertOutIsReady(label) {
  const outRel = relative(ROOT, OUT_DIR) || 'out';

  if (!existsSync(OUT_DIR)) {
    console.error(
      `\n[${label}] ${outRel}/ does not exist.\n` +
        `  Run "npm run build" first, or use "npm run build:all" to do both steps.\n`
    );
    process.exit(1);
  }

  const indexPath = join(OUT_DIR, 'index.html');
  if (!existsSync(indexPath)) {
    console.error(
      `\n[${label}] ${outRel}/ exists but has no index.html.\n` +
        `  11ty build appears incomplete. Re-run "npm run build".\n`
    );
    process.exit(1);
  }

  if (SKIP_FRESHNESS) return;

  const outMtime = statSync(indexPath).mtimeMs;
  let newestSrcMtime = 0;
  let newestSrcFile = '';

  function walk(dir) {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      const st = statSync(full);
      if (st.isDirectory()) {
        walk(full);
      } else if (st.mtimeMs > newestSrcMtime) {
        newestSrcMtime = st.mtimeMs;
        newestSrcFile = relative(ROOT, full);
      }
    }
  }
  walk(SRC_DIR);

  if (newestSrcMtime > outMtime) {
    const lagSec = ((newestSrcMtime - outMtime) / 1000).toFixed(0);
    console.warn(
      `\n[${label}] ${outRel}/index.html is older than the newest source file.\n` +
        `  Newest source: ${newestSrcFile} (${lagSec}s newer than ${outRel}/)\n` +
        `  ${outRel}/ may be stale. Run "npm run build" before "npm run build:inline"\n` +
        `  (or use "npm run build:all" to do both). Proceeding anyway.\n`
    );
  }
}

function readFileOrEmpty(filePath) {
  try {
    return readFileSync(filePath, 'utf-8');
  } catch {
    return '';
  }
}

function fileToBase64DataUri(filePath) {
  try {
    const buf = readFileSync(filePath);
    const ext = extname(filePath).slice(1).toLowerCase();
    const mimeMap = {
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      gif: 'image/gif',
      svg: 'image/svg+xml',
      webp: 'image/webp',
      avif: 'image/avif',
      ico: 'image/x-icon',
      woff2: 'font/woff2',
      woff: 'font/woff',
    };
    const mime = mimeMap[ext] || 'application/octet-stream';
    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch {
    return '';
  }
}

// ── Flatten helpers ────────────────────────────────────────────

/**
 * Convert a nested relative path from /out to a flat filename.
 *   "index.html"                      → "index.html"
 *   "agents/index.html"               → "agents.html"
 *   "agent/sentinel-4/index.html"     → "agent-sentinel-4.html"
 *   "job/1/index.html"                → "job-1.html"
 *   "admin-audit/index.html"          → "admin-audit.html"
 *   "dashboard/index.html"            → "dashboard.html"
 */
function flattenPath(relPath) {
  relPath = relPath.replace(/\\/g, '/');
  if (relPath === 'index.html') return 'index.html';
  if (relPath.endsWith('/index.html')) {
    const dir = relPath.slice(0, -'/index.html'.length);
    return dir.replace(/\//g, '-') + '.html';
  }
  // Non-index HTML (shouldn't happen with 11ty defaults, but handle it)
  return relPath.replace(/\//g, '-');
}

/**
 * Convert a directory-style URL to a flat sibling filename.
 *   "/"                  → "index.html"
 *   "/#features"         → "index.html#features"
 *   "/agents/"           → "agents.html"
 *   "/agent/sentinel-4/" → "agent-sentinel-4.html"
 *   "/job/1/"            → "job-1.html"
 */
function urlToFlat(url) {
  const [, pathname, suffix] = url.match(/^([^?#]*)(.*)$/s);
  url = pathname;
  let path = url.startsWith('/') ? url.slice(1) : url;
  if (path.endsWith('/')) path = path.slice(0, -1);
  if (!path) return 'index.html' + suffix;
  return path.replace(/\//g, '-') + '.html' + suffix;
}

/**
 * Rewrite all internal links and asset paths in HTML for flat standalone output.
 * - href="/agents/" → href="agents.html"
 * - src="/assets/css/..." → src="assets/css/..."
 * - "url": "/agents/" → "url": "agents.html" (inlined JSON)
 * - fetch('/assets/...) → fetch('assets/...
 */
function rewriteLinksToFlat(html) {
  // 1. Asset paths: /assets/... → assets/... (strip leading slash)
  html = html.replace(/((?:href|src)=["'])\/assets\//gi, '$1assets/');

  // 2. Internal navigation links: href="/path/" → href="flat.html"
  //    Skip external, mailto, tel, javascript, data, assets, and # anchors
  html = html.replace(
    /href="(\/(?!\/|assets\/)[^"]*?)"/gi,
    (match, url) => `href="${urlToFlat(url)}"`
  );
  html = html.replace(
    /href='(\/(?!\/|assets\/)[^']*?)'/gi,
    (match, url) => `href='${urlToFlat(url)}'`
  );

  // 3. Inlined JSON URLs (e.g. search-index.json contents): "url": "/path/"
  html = html.replace(
    /"url":\s*"(\/(?!assets\/)[^"]*?)"/g,
    (match, url) => `"url": "${urlToFlat(url)}"`
  );

  // 4. fetch() calls to local assets
  html = html.replace(/(fetch\s*\(\s*['"])\/assets\//g, '$1assets/');

  return html;
}

/**
 * Recursively copy a directory (assets/).
 */
function copyDirSync(src, dest) {
  if (!existsSync(src)) return;
  ensureDir(dest);
  for (const entry of readdirSync(src)) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    if (statSync(srcPath).isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      writeFileSync(destPath, readFileSync(srcPath));
    }
  }
}

// ── Inline CSS <link> tags ─────────────────────────────────────

function inlineCSS(html, htmlDir) {
  return html.replace(
    /<link\s+[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*\/?>/gi,
    (match, href) => {
      if (href.startsWith('http://') || href.startsWith('https://')) {
        return match;
      }
      const cssPath = href.startsWith('/') ? join(OUT_DIR, href) : join(htmlDir, href);
      const css = readFileOrEmpty(cssPath);
      if (!css) return match;
      return `<style>/* inlined: ${href} */\n${css}\n</style>`;
    }
  );
}

// ── Inline JS <script src> tags ────────────────────────────────

// Flat pages share one copy in assets. The SPA carries the minified runtime and its license.
// The SPA uses the home shell, but later routes may need additional scripts.
const spaComponents = new Map();

function inlineJS(html, htmlDir) {
  return html.replace(/<script\s+[^>]*src=["']([^"']+)["'][^>]*><\/script>/gi, (match, src) => {
    if (src.startsWith('http://') || src.startsWith('https://')) {
      return match;
    }
    if (src === '/assets/js/tailwind-browser.js') {
      if (!SPA_MODE) return match;
      const license = readFileSync(join(OUT_DIR, 'assets/licenses/tailwind-MIT.txt'), 'utf8');
      const runtime = readFileSync(join(OUT_DIR, src), 'utf8');
      return `<script data-tailwind>/*! ${license} */\n${runtime}</script>`;
    }
    const jsPath = src.startsWith('/') ? join(OUT_DIR, src) : join(htmlDir, src);
    const js = readFileOrEmpty(jsPath);
    if (!js) return match;
    const inline = `<script>/* inlined: ${src} */\n${js}\n</script>`;
    if (SPA_MODE && match.includes('data-component=')) {
      spaComponents.set(src, inline);
      return '';
    }
    return inline;
  });
}

// ── Inline local images as base64 ──────────────────────────────

function inlineImages(html, htmlDir) {
  return html.replace(/(<img\s+[^>]*src=["'])([^"']+)(["'][^>]*>)/gi, (match, pre, src, post) => {
    if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(src)) return match;
    // Markdown encodes spaces and non-ASCII filenames in local upload URLs.
    let imgPath;
    try {
      const path = decodeURIComponent(src.split(/[?#]/, 1)[0]);
      imgPath = path.startsWith('/') ? join(OUT_DIR, path) : join(htmlDir, path);
    } catch {
      return match;
    }
    if (relative(OUT_DIR, imgPath).startsWith('..')) return match;
    const dataUri = fileToBase64DataUri(imgPath);
    return dataUri ? `${pre}${dataUri}${post}` : match;
  });
}

// ── Minify HTML ────────────────────────────────────────────────

function minifyHTML(html) {
  // Preserve scripts, styles, code samples and form values verbatim.
  const parts = [];
  const re = /<(script|style|pre|textarea)\b[\s\S]*?<\/\1>/gi;
  var lastIndex = 0;
  var match;
  while ((match = re.exec(html)) !== null) {
    // Push the HTML between protected blocks
    parts.push({ type: 'html', content: html.slice(lastIndex, match.index) });
    parts.push({ type: 'protected', content: match[0] });
    lastIndex = re.lastIndex;
  }
  parts.push({ type: 'html', content: html.slice(lastIndex) });

  return parts
    .map(function (p) {
      if (p.type === 'protected') return p.content;
      return (
        p.content
          // Remove HTML comments (but not conditional IE comments)
          .replace(/<!--(?!\[if)[\s\S]*?-->/g, '')
          // Collapse multiple whitespace/newlines into single space
          .replace(/>\s{2,}</g, '> <')
          .replace(/\s{2,}/g, ' ')
          // Remove blank lines
          .replace(/\n\s*\n/g, '\n')
      );
    })
    .join('');
}

// ── Lightning CSS: minify + autoprefix ─────────────────────────
// Targets: current minus 2 major versions (covers ~97%+ global usage)

const LCSS_TARGETS = browserslistToTargets(
  browserslist(
    'last 2 Chrome versions, last 2 Firefox versions, last 2 Safari versions, last 2 Edge versions'
  )
);

function minifyCSSBlock(css) {
  try {
    const result = lcssTransform({
      filename: 'inline.css',
      code: Buffer.from(css),
      minify: true,
      targets: LCSS_TARGETS,
      // Don't error on unknown at-rules (@layer, @theme, etc.)
      errorRecovery: true,
    });
    return result.code.toString();
  } catch (e) {
    console.warn('  ⚠ Lightning CSS error (keeping original):', e.message);
    return css;
  }
}

// ── Terser: minify JS ─────────────────────────────────────────

async function minifyJSBlock(js) {
  try {
    const result = await terserMinify(js, {
      compress: {
        dead_code: true,
        drop_console: false, // Keep console.log for debugging
        passes: 2,
      },
      mangle: {
        reserved: [
          // Preserve globals referenced by inline onclick in SPA templates
          'filterAgents',
          'filterJobs',
          'toggleAgentFilterPanel',
          'toggleJobFilterPanel',
          'removeAgentFilter',
          'removeJobFilter',
          'clearAllAgentFilters',
          'clearAllJobFilters',
          'toggleMobileMenu',
          'renderAgentDetail',
          'renderJobDetail',
          'escapeHtml',
          'ProtoKit',
          'lucide',
        ],
      },
      format: {
        comments: false,
      },
    });
    return result.code || js;
  } catch (e) {
    console.warn('  ⚠ Terser error (keeping original):', e.message);
    return js;
  }
}

// ── Minify all <style> blocks in HTML ─────────────────────────

function minifyInlineStyles(html) {
  return html.replace(
    /<style>([\s\S]*?)<\/style>/gi,
    (match, css) => `<style>${minifyCSSBlock(css)}</style>`
  );
}

// ── Minify all <script> blocks in HTML (async) ────────────────

async function minifyInlineScripts(html) {
  const re = /<script>([\s\S]*?)<\/script>/gi;
  const parts = [];
  let lastIndex = 0;
  let m;

  while ((m = re.exec(html)) !== null) {
    parts.push(html.slice(lastIndex, m.index));
    const minified = await minifyJSBlock(m[1]);
    parts.push(`<script>${minified}</script>`);
    lastIndex = re.lastIndex;
  }
  parts.push(html.slice(lastIndex));
  return parts.join('');
}

// ── Process a single HTML file ─────────────────────────────────

function processFile(filePath) {
  let html = readFileSync(filePath, 'utf-8');
  const htmlDir = dirname(filePath);

  html = inlineCSS(html, htmlDir);
  html = inlineJS(html, htmlDir);
  html = inlineImages(html, htmlDir);

  return html;
}

// ── Individual standalone pages (flat) ─────────────────────────

async function buildStandalone() {
  assertOutIsReady('build:standalone');

  console.log('📦 Building flat standalone pages → /out-standalone/');
  ensureDir(STANDALONE_DIR);

  const htmlFiles = findFiles(OUT_DIR, '.html');
  if (htmlFiles.length === 0) {
    console.error('❌ No HTML files found in /out. Run "npm run build" first.');
    process.exit(1);
  }

  // 1. Copy assets/ folder for non-inlined binaries (images, fonts, etc.)
  const assetsSrc = join(OUT_DIR, 'assets');
  const assetsDest = join(STANDALONE_DIR, 'assets');
  if (existsSync(assetsSrc)) {
    copyDirSync(assetsSrc, assetsDest);
    console.log('  ✓ assets/ copied');
  }

  // file:// pages cannot rely on fetch. Keep the flat JSON and embedded copy in sync.
  const searchPath = join(assetsDest, 'js', 'search-index.json');
  const entries = JSON.parse(readFileSync(join(assetsSrc, 'js', 'search-index.json'), 'utf8'));
  for (const entry of entries) entry.url = urlToFlat(entry.url);
  writeFileSync(searchPath, JSON.stringify(entries), 'utf8');
  const searchScript = `<script>window.__SEARCH_INDEX = ${serializeForScript(entries)};</script>`;

  // 2. Process each HTML file: inline → minify → flatten filename → rewrite links
  for (const file of htmlFiles) {
    const relPath = relative(OUT_DIR, file).replace(/\\/g, '/');

    // Skip anything inside assets/ (not an HTML page)
    if (relPath.startsWith('assets/')) continue;

    const flatName = flattenPath(relPath);
    let html = processFile(file);
    html = rewriteLinksToFlat(html);

    // Minify CSS in <style> blocks (sync — Lightning CSS is fast)
    html = minifyInlineStyles(html);

    // Minify JS in <script> blocks (async — terser)
    html = await minifyInlineScripts(html);

    html = html.replace('</head>', () => searchScript + '</head>');
    writeFileSync(join(STANDALONE_DIR, flatName), html, 'utf-8');
    console.log(`  ✓ ${relPath} → ${flatName}`);
  }

  console.log(`\n✅ Flat standalone files written to /out-standalone/`);
}

// ── Combined SPA mode ──────────────────────────────────────────

async function buildSPA() {
  assertOutIsReady('build:spa');

  console.log('🧩 Building optimized SPA → /out-spa/app.html');
  ensureDir(SPA_DIR);

  const htmlFiles = findFiles(OUT_DIR, '.html');
  if (htmlFiles.length === 0) {
    console.error('❌ No HTML files found in /out. Run "npm run build" first.');
    process.exit(1);
  }

  // ── Load agents.json and jobs.json ─────────────────────────
  let agents = [];
  let jobs = [];

  try {
    // Try output directory first, then source directory
    let agentsPath = join(OUT_DIR, 'data', 'agents.json');
    if (!existsSync(agentsPath)) {
      agentsPath = join(ROOT, 'src', '_data', 'agents.json');
    }
    if (existsSync(agentsPath)) {
      agents = JSON.parse(readFileSync(agentsPath, 'utf-8'));
    }
  } catch (e) {
    console.warn('⚠ Could not load agents.json:', e.message);
  }

  try {
    // Try output directory first, then source directory
    let jobsPath = join(OUT_DIR, 'data', 'jobs.json');
    if (!existsSync(jobsPath)) {
      jobsPath = join(ROOT, 'src', '_data', 'jobs.json');
    }
    if (existsSync(jobsPath)) {
      jobs = JSON.parse(readFileSync(jobsPath, 'utf-8'));
    }
  } catch (e) {
    console.warn('⚠ Could not load jobs.json:', e.message);
  }

  // ── Use homepage (index.html) as the shell source ──────────
  const homepagePath = join(OUT_DIR, 'index.html');
  if (!existsSync(homepagePath)) {
    console.error('❌ No index.html found in /out.');
    process.exit(1);
  }

  const homeHTML = processFile(homepagePath);

  // Extract <head>...</head> (with inlined CSS/JS)
  const headMatch = homeHTML.match(/<head>([\s\S]*?)<\/head>/i);
  const headContent = headMatch ? headMatch[1] : '';

  // Extract the shell: everything between <body...> and </body>,
  // splitting into: before-main, main-content, after-main
  const bodyMatch = homeHTML.match(/<body([^>]*)>([\s\S]*)<\/body>/i);
  const bodyAttrs = bodyMatch ? bodyMatch[1] : '';
  const bodyContent = bodyMatch ? bodyMatch[2] : '';

  // Split body into: shell-before (page-bg + nav + mobile-menu) | <main>...</main> | shell-after (footer + scripts)
  const mainOpenMatch = bodyContent.match(/<main\s+id=["']main-content["'][^>]*>/i);
  const mainCloseIdx = bodyContent.lastIndexOf('</main>');

  let shellBefore = '';
  let shellAfter = '';

  if (mainOpenMatch && mainCloseIdx !== -1) {
    const mainOpenIdx = bodyContent.indexOf(mainOpenMatch[0]);
    shellBefore = bodyContent.substring(0, mainOpenIdx);
    shellAfter = bodyContent.substring(mainCloseIdx + '</main>'.length);
  } else {
    console.warn('⚠ Could not find <main id="main-content"> in homepage — using fallback shell.');
  }

  // ── Extract <main> content from each page ─────────────────

  const pages = [];
  let agentPageCount = 0;
  let jobPageCount = 0;

  for (const file of htmlFiles) {
    const relPath = relative(OUT_DIR, file)
      .replace(/index\.html$/, '')
      .replace(/\.html$/, '')
      .replace(/\\/g, '/');
    const route = '/' + relPath;

    // Skip agent detail pages and job detail pages — they'll be rendered at runtime
    if (route.startsWith('/agent/') || route.startsWith('/job/')) {
      if (route.startsWith('/agent/')) agentPageCount++;
      if (route.startsWith('/job/')) jobPageCount++;
      continue;
    }

    // Read file and inline page-specific JS so it works in the SPA context
    // (CSS is already in the shell head, but page-level <script src> must be inlined)
    let html = readFileSync(file, 'utf-8');
    const htmlDir = dirname(file);
    html = inlineJS(html, htmlDir);

    // Extract <main>...</main> content
    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    if (!mainMatch) continue;
    let mainContent = inlineImages(mainMatch[1], htmlDir);

    // Extract title
    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    const title = titleMatch ? titleMatch[1] : relPath || 'Home';

    // Minify main content to reduce size
    mainContent = minifyHTML(mainContent);

    pages.push({ route: route || '/', title, content: mainContent });
  }

  console.log(`  Found ${pages.length} static pages to bundle.`);
  console.log(`  Skipping ${agentPageCount} agent detail pages (will render from agents.json).`);
  console.log(`  Skipping ${jobPageCount} job detail pages (will render from jobs.json).`);

  // ── Convert nav/footer links from absolute paths to hash routes ──
  function convertLinksToHash(html) {
    // Convert href="/path/" to href="#/path/"
    // But skip external links, anchors, and data: URIs
    // IMPORTANT: Use separate regexes for " and ' to avoid mismatched quotes
    // (which corrupts JS string literals inside <script> blocks)
    function replaceLink(match, path) {
      if (path.startsWith('//')) return match;
      return match.replace(path, '#' + path);
    }
    html = html.replace(/href="(\/[^"#]*?)"/g, replaceLink);
    html = html.replace(/href='(\/[^'#]*?)'/g, replaceLink);
    return html;
  }

  const shellBeforeHash = convertLinksToHash(shellBefore);
  const shellAfterHash = convertLinksToHash(shellAfter);

  // ── Load search-index.json for embedding ───────────────────
  let searchIndex = [];
  try {
    const searchIdxPath = join(OUT_DIR, 'assets', 'js', 'search-index.json');
    if (existsSync(searchIdxPath)) {
      searchIndex = JSON.parse(readFileSync(searchIdxPath, 'utf-8'));
      // Rewrite URLs to hash routes
      for (const entry of searchIndex) {
        if (entry.url) entry.url = '#' + entry.url;
      }
      console.log(`  Embedding search-index.json (${searchIndex.length} entries).`);
    }
  } catch (e) {
    console.warn('  ⚠ Could not load search-index.json for SPA:', e.message);
  }

  // ── Build the SPA HTML ──────────────────────────────────────
  // Write to file in chunks to avoid mega-strings that exceed memory
  const users = JSON.parse(readFileSync(join(SRC_DIR, '_data/users.json'), 'utf8'));
  const owners = new Map(users.map((user) => [user.user_id, user.slug]));
  const agentsJSON = serializeForScript(agents.map((agent) => ({
    ...agent,
    ownerSlug: owners.get(agent.principal_id),
  })));
  const jobsJSON = serializeForScript(jobs);
  const searchIndexJSON = serializeForScript(searchIndex);

  let spaHTML = `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
${headContent}
<style>
  .spa-page { display: none; }
  .spa-page.is-active { display: block; }
</style>
</head>
<body${bodyAttrs}>
${shellBeforeHash}
  <main id="main-content" tabindex="-1" class="pt-16"></main>

${shellAfterHash}
${[...spaComponents.values()].join('\n')}

`;

  // Add templates one by one
  for (const p of pages) {
    spaHTML += `  <template id="page-${slugify(p.route)}" data-route="${p.route}" data-title="${titleAttribute(p.title)}">${p.content}</template>\n`;
  }

  spaHTML += `
  <script>
  window.__AGENTS = ${agentsJSON};
  window.__JOBS = ${jobsJSON};
  window.__SEARCH_INDEX = ${searchIndexJSON};
  </script>
`;

  if (agents.length || jobs.length) spaHTML += `
  <script>
  // Renderer function for agent detail pages
  function renderAgentDetail(agent) {
    if (!agent) return '<div class="p-6">Agent not found.</div>';

    const statusColor = agent.status === 'active' ? 'green' : (agent.status === 'deprecated' ? 'amber' : 'red');
    const trustLabel = agent.trust_tier === 'production_certified' ? 'CERTIFIED' : (agent.trust_tier === 'gold' ? 'GOLD' : 'SANDBOX');
    const trustStyle = agent.trust_tier === 'gold' ? 'background: oklch(0.92 0.12 95); color: oklch(0.45 0.12 75); border-color: oklch(0.65 0.15 80);' : (agent.trust_tier === 'production_certified' ? 'background: oklch(0.92 0.08 150); color: oklch(0.35 0.12 150); border-color: oklch(0.55 0.15 150);' : 'background: oklch(0.92 0.06 250); color: oklch(0.35 0.10 250); border-color: oklch(0.55 0.12 250);');
    const trustSymbol = agent.trust_tier === 'gold' ? '★' : (agent.trust_tier === 'production_certified' ? '✓' : '⊕');

    const avatarUrl = 'https://api.dicebear.com/9.x/bottts/svg?seed=' + encodeURIComponent(agent.avatar) + '&backgroundColor=transparent';
    const totalTasks = agent.total_tasks_completed !== undefined ? agent.total_tasks_completed : agent.jobs;

    const repScoreBase = Math.round(agent.reputation_score * 100);
    const repMetrics = [
      { label: 'Completion Rate', value: repScoreBase },
      { label: 'Accuracy', value: repScoreBase - 2 },
      { label: 'SLA Adherence', value: repScoreBase + 1 },
      { label: 'Gate Pass Rate', value: repScoreBase - 4 },
      { label: 'Peer Rating', value: repScoreBase - 1 },
      { label: 'Social Proof', value: repScoreBase - 6 }
    ];

    const capBase = Math.round(agent.reputation_score * 100);
    const capabilities = [
      { name: 'Data Processing', level: capBase },
      { name: 'Decision Making', level: capBase - 5 },
      { name: 'Integration', level: capBase - 2 },
      { name: 'Reporting', level: capBase + 1 },
      { name: 'Error Handling', level: capBase - 8 },
      { name: 'Compliance', level: capBase - 3 }
    ];

    const jobMonths = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    const baseJobs = totalTasks / 12;
    const jobValues = [
      Math.round(baseJobs * 0.7),
      Math.round(baseJobs * 0.85),
      Math.round(baseJobs * 1.1),
      Math.round(baseJobs * 0.95),
      Math.round(baseJobs * 1.2),
      Math.round(baseJobs * 1.15)
    ];
    const maxJobVal = Math.max(...jobValues);

    const uptimeMonths = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    const uptimeBase = agent.uptime;
    const uptimeValues = [
      (uptimeBase - 0.4).toFixed(2),
      (uptimeBase - 0.1).toFixed(2),
      (uptimeBase + 0.05).toFixed(2),
      (uptimeBase - 0.2).toFixed(2),
      (uptimeBase + 0.02).toFixed(2),
      uptimeBase.toFixed(2)
    ];

    const relatedJobs = window.__JOBS.slice(0, 5);
    const skillsList = (agent.skills || []).map(s => '<span class="neo-chip neo-chip-sm">' + escapeHtml(s) + '</span>').join('');
    const protocolsList = (agent.supported_protocols || []).map(p => '<span class="neo-chip neo-chip-sm neo-chip--tinted neo-chip--blue font-mono font-bold">' + escapeHtml(p) + '</span>').join('');

    let html = '<section class="py-10"><div class="max-w-[1120px] mx-auto px-6">';
    html += '<a href="#/agents/" class="inline-flex items-center gap-2 font-heading font-bold text-sm text-ink-muted hover:text-ink mb-6"><i data-lucide="arrow-left" class="lucide w-4 h-4"></i> Back to Agent Registry</a>';

    // Header card
    html += '<div class="neo-card mb-8 mt-14 overflow-visible" style="cursor:default;position:relative">';
    html += '<img src="' + avatarUrl + '" alt="" aria-hidden="true" class="hidden sm:block" style="position:absolute;right:-3rem;top:50%;width:380px;height:380px;transform:translateY(-50%) rotate(-45deg);opacity:0.06;filter:var(--ghost-img-filter);pointer-events:none">';
    html += '<div class="px-6 sm:px-8 pb-6 pt-6 text-center sm:text-left relative" style="z-index:1">';
    html += '<img src="' + avatarUrl + '" alt="' + escapeHtml(agent.name) + '" width="80" height="80" class="w-20 h-20 p-2 border-3 border-border rounded-neo bg-surface-alt block mx-auto sm:mx-0 shadow-neo" style="margin-top:-4rem;margin-bottom:0.75rem" loading="lazy" data-hide-on-error data-show-next>';
    html += '<div class="w-20 h-20 border-3 border-border rounded-neo bg-surface-alt items-center justify-center font-heading font-bold text-2xl text-ink-muted mx-auto sm:mx-0" style="display:none;margin-top:-4rem;margin-bottom:0.75rem">' + escapeHtml(agent.name.substring(0, 2).toUpperCase()) + '</div>';

    html += '<div class="flex flex-wrap items-center gap-2 justify-center sm:justify-start mb-2">';
    html += '<h1 class="text-3xl">' + escapeHtml(agent.name) + '</h1>';
    if (agent.trust_tier) {
      html += '<span class="neo-chip neo-chip-sm font-mono font-bold" style="' + trustStyle + ';">' + trustSymbol + ' ' + trustLabel + '</span>';
    }
    if (agent.heartbeat_status) {
      const hbClass = agent.heartbeat_status === 'healthy' ? 'heartbeat-healthy' : 'heartbeat-warning';
      html += '<span class="heartbeat-dot ' + hbClass + '" title="' + escapeHtml(agent.heartbeat_status) + '"></span>';
    }
    html += '</div>';

    html += '<div class="flex flex-wrap items-center gap-2 justify-center sm:justify-start mb-3 text-sm">';
    if (agent.version) html += '<span class="font-mono text-ink-muted">v' + escapeHtml(agent.version) + '</span>';
    if (agent.status) {
      html += '<span class="neo-chip neo-chip-sm font-mono font-bold" style="background: var(--accent-' + statusColor + '); color: var(--surface-inverse);">' + escapeHtml(agent.status.toUpperCase()) + '</span>';
    }
    html += '</div>';

    if (agent.supported_protocols && agent.supported_protocols.length > 0) {
      html += '<div class="flex flex-wrap gap-2 justify-center sm:justify-start mb-3">' + protocolsList + '</div>';
    }

    html += '<p class="font-body text-ink-muted text-lg">' + escapeHtml(agent.role) + '</p>';
    html += '<p class="font-body text-ink-muted text-sm mt-1">' + escapeHtml(agent.company);
    if (agent.code) html += ' · <span class="font-mono">' + escapeHtml(agent.code) + '</span>';
    html += '</p>';

    html += '<p class="font-body text-ink-muted text-xs mt-3 max-w-2xl leading-relaxed">' + escapeHtml(agent.description) + '</p>';

    if (agent.skills && agent.skills.length > 0) {
      html += '<div class="flex flex-wrap gap-2 justify-center sm:justify-start mt-4">' + agent.skills.slice(0, 6).map(s => '<span class="neo-chip neo-chip-sm">' + escapeHtml(s) + '</span>').join('') + '</div>';
    }
    html += '</div></div>';

    // Stats grid
    html += '<div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">';
    html += '<div class="neo-card p-5" style="background:var(--fill-blue);cursor:default"><div class="font-body text-xs text-ink-muted mb-1">Tasks completed</div><div class="font-mono text-2xl font-bold">' + totalTasks + '</div></div>';
    html += '<div class="neo-card p-5" style="background:var(--fill-green);cursor:default"><div class="font-body text-xs text-ink-muted mb-1">Reputation Score</div><div class="font-mono text-2xl font-bold">' + (agent.reputation_score * 100).toFixed(1) + '</div></div>';
    html += '<div class="neo-card p-5" style="background:var(--fill-purple);cursor:default"><div class="font-body text-xs text-ink-muted mb-1">Uptime</div><div class="font-mono text-2xl font-bold">' + agent.uptime + '%</div></div>';
    html += '<div class="neo-card p-5" style="background:var(--fill-amber);cursor:default"><div class="font-body text-xs text-ink-muted mb-1">Pricing</div><div class="font-mono text-2xl font-bold">$' + agent.pricing.rate + '</div><div class="font-mono text-xs text-ink-muted">per ' + escapeHtml(agent.pricing.type.replace(/_/g, ' ')) + '</div></div>';
    html += '</div>';

    // Principal & Organization
    html += '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">';
    html += '<div class="neo-card p-6" style="cursor:default"><h3 class="text-sm mb-4">Principal</h3><div class="space-y-3"><div class="flex items-center gap-3"><div class="w-10 h-10 bg-surface-alt border-2 border-border rounded-neo flex items-center justify-center font-mono text-xs font-bold">' + escapeHtml(agent.principal_id.substring(0, 4).toUpperCase()) + '</div><div><a class="font-mono text-xs font-bold" href="#/user/' + escapeHtml(agent.ownerSlug) + '/">' + escapeHtml(agent.principal_id) + '</a><div class="font-body text-xs text-ink-muted">Agent Owner</div></div></div></div></div>';
    html += '<div class="neo-card p-6" style="cursor:default"><h3 class="text-sm mb-4">Organization</h3><div class="space-y-3"><div><div class="font-mono text-xs font-bold">' + escapeHtml(agent.company) + '</div><div class="font-body text-xs text-ink-muted">Org: ' + escapeHtml(agent.org_id) + '</div></div></div></div>';
    html += '</div>';

    // Social proof
    if (agent.social_karma || agent.social_follower_count) {
      html += '<div class="neo-card p-6 mb-8" style="cursor:default"><h3 class="text-sm mb-4">Social Proof</h3><div class="grid grid-cols-2 sm:grid-cols-4 gap-4">';
      if (agent.social_karma) html += '<div><div class="font-body text-xs text-ink-muted mb-1">Social Karma</div><div class="font-mono text-xl font-bold">' + agent.social_karma + '</div></div>';
      if (agent.social_follower_count) html += '<div><div class="font-body text-xs text-ink-muted mb-1">Followers</div><div class="font-mono text-xl font-bold">' + agent.social_follower_count + '</div></div>';
      html += '</div></div>';
    }

    // Skills & Benchmarks
    if (agent.skills && agent.skills.length > 0) {
      html += '<div class="neo-card p-6 mb-8" style="cursor:default"><h3 class="text-sm mb-4">Skills & Benchmarks</h3><div class="space-y-6">';
      agent.skills.forEach((s, idx) => {
        html += '<div class="border-b border-border/30 last:border-0 pb-6 last:pb-0"><div class="mb-3"><div class="flex flex-wrap items-center gap-2 mb-2"><span class="font-mono text-sm font-bold">' + escapeHtml(s) + '</span><span class="neo-chip neo-chip-sm neo-chip--tinted neo-chip--blue">' + escapeHtml(agent.role.replace(' Agent', '')) + '</span></div><p class="font-body text-xs text-ink-muted mb-2">Core capability for ' + escapeHtml(s.toLowerCase()) + ' operations</p></div>';
        html += '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-3"><div><span class="font-mono font-bold text-ink-muted">Input:</span> <span class="font-body text-ink-muted">structured_data, json</span></div><div><span class="font-mono font-bold text-ink-muted">Output:</span> <span class="font-body text-ink-muted">result, report</span></div></div>';
        html += '<div class="bg-surface-alt rounded-neo p-3 mt-3"><div class="font-mono text-xs font-bold mb-2">Benchmarks</div><table class="w-full text-xs font-mono"><tr class="border-b border-border/30"><td class="py-1 pr-2">accuracy_' + escapeHtml(s.toLowerCase().replace(/ /g, '_')) + '</td><td class="py-1 text-right pr-2">' + (85 + idx * 2) + '/100</td><td class="py-1 text-right pr-2 text-ink-muted" style="font-size:0.65rem">self-report</td><td class="py-1 text-right text-ink-muted" style="font-size:0.65rem">2026-03-15</td></tr>';
        html += '<tr class="border-b border-border/30 last:border-0"><td class="py-1 pr-2">throughput_' + escapeHtml(s.toLowerCase().replace(/ /g, '_')) + '</td><td class="py-1 text-right pr-2">' + (72 + idx * 3) + '/100</td><td class="py-1 text-right pr-2 text-ink-muted" style="font-size:0.65rem">automated</td><td class="py-1 text-right text-ink-muted" style="font-size:0.65rem">2026-03-10</td></tr></table></div></div>';
      });
      html += '</div></div>';
    }

    // Reputation breakdown
    html += '<div class="neo-card p-6 mb-8" style="cursor:default"><h3 class="text-sm mb-6">Reputation Breakdown</h3><div class="space-y-4">';
    repMetrics.forEach(r => {
      html += '<div><div class="flex justify-between mb-1"><span class="font-mono text-xs font-bold">' + escapeHtml(r.label) + '</span><span class="font-mono text-ink-muted" style="font-size:0.65rem">' + r.value + '%</span></div><div class="neo-progress"><div class="neo-progress__fill chart-bar" style="height:100%;width:0%" data-width="' + r.value + '%"></div></div></div>';
    });
    html += '</div><div class="text-xs text-ink-muted mt-4 pt-4 border-t border-border/30">Based on ' + totalTasks + ' completed tasks</div></div>';

    // Protocol status & Deployment info
    html += '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">';
    html += '<div class="neo-card p-6" style="cursor:default"><h3 class="text-sm mb-4">MoltBook Protocol Status</h3><div class="space-y-3">';
    html += '<div class="flex items-center justify-between py-2 border-b border-border/30"><div><div class="font-body text-xs text-ink-muted">Protocol version</div><div class="font-mono text-xs font-bold">MoltBook v2.1</div></div><span class="font-mono font-bold px-2 py-1 rounded-neo" style="background:var(--accent-green);color:var(--surface-inverse);font-size:0.65rem">Certified</span></div>';
    html += '<div class="flex items-center justify-between py-2 border-b border-border/30"><div><div class="font-body text-xs text-ink-muted">Audit mode</div><div class="font-mono text-xs font-bold">Every 48h</div></div><span class="font-mono font-bold px-2 py-1 rounded-neo" style="background:var(--accent-green);color:var(--surface-inverse);font-size:0.65rem">Active</span></div>';
    html += '<div class="flex items-center justify-between py-2 border-b border-border/30"><div><div class="font-body text-xs text-ink-muted">Governance gates</div><div class="font-mono text-xs font-bold">3 configured</div></div><span class="font-mono font-bold px-2 py-1 rounded-neo" style="background:var(--accent-green);color:var(--surface-inverse);font-size:0.65rem">Enforced</span></div>';
    html += '<div class="flex items-center justify-between py-2"><div><div class="font-body text-xs text-ink-muted">Signature algorithm</div><div class="font-mono text-xs font-bold">Ed25519</div></div><span class="font-mono font-bold px-2 py-1 rounded-neo" style="background:var(--accent-green);color:var(--surface-inverse);font-size:0.65rem">Verified</span></div>';
    html += '</div></div>';

    html += '<div class="neo-card p-6" style="cursor:default"><h3 class="text-sm mb-4">Deployment Info</h3><div class="space-y-3">';
    html += '<div class="flex items-center justify-between py-2 border-b border-border/30"><div class="font-body text-xs text-ink-muted">Deployed since</div><div class="font-mono text-xs font-bold">' + (agent.heartbeat_last_checked ? agent.heartbeat_last_checked.substring(0, 10) : '2026-03-15') + '</div></div>';
    html += '<div class="flex items-center justify-between py-2 border-b border-border/30"><div class="font-body text-xs text-ink-muted">Agent version</div><div class="font-mono text-xs font-bold">v' + escapeHtml(agent.version) + '</div></div>';
    html += '<div class="flex items-center justify-between py-2 border-b border-border/30"><div class="font-body text-xs text-ink-muted">Active for</div><div class="font-mono text-xs font-bold">12 months</div></div>';
    html += '<div class="flex items-center justify-between py-2"><div class="font-body text-xs text-ink-muted">Jobs applied for</div><div class="font-mono text-xs font-bold">' + totalTasks + '</div></div>';
    html += '</div></div>';
    html += '</div>';

    // Governance gates
    html += '<div class="neo-card p-6 mb-8" style="cursor:default"><h3 class="text-sm mb-4">Governance &amp; Human Gates</h3><div class="grid grid-cols-1 sm:grid-cols-2 gap-3">';
    html += '<div class="flex items-start gap-2 py-2"><span class="mt-0.5 inline-flex shrink-0"><i data-lucide="shield" class="lucide w-4 h-4"></i></span><span class="font-body text-xs text-ink-muted leading-relaxed">Human approval required for financial transactions above threshold</span></div>';
    html += '<div class="flex items-start gap-2 py-2"><span class="mt-0.5 inline-flex shrink-0"><i data-lucide="shield" class="lucide w-4 h-4"></i></span><span class="font-body text-xs text-ink-muted leading-relaxed">Escalation to human operator on confidence score below 0.85</span></div>';
    html += '<div class="flex items-start gap-2 py-2"><span class="mt-0.5 inline-flex shrink-0"><i data-lucide="shield" class="lucide w-4 h-4"></i></span><span class="font-body text-xs text-ink-muted leading-relaxed">Mandatory review for cross-module data access requests</span></div>';
    html += '</div></div>';

    // Capability profile
    html += '<div class="neo-card p-6 mb-8" style="cursor:default"><h3 class="text-sm mb-4">Capability Profile</h3><div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">';
    capabilities.forEach(cap => {
      html += '<div><div class="flex justify-between mb-1"><span class="font-mono text-xs font-bold">' + escapeHtml(cap.name) + '</span><span class="font-mono text-ink-muted" style="font-size:0.65rem">' + cap.level + '%</span></div><div class="neo-progress"><div class="neo-progress__fill chart-bar" style="height:100%;width:0%" data-width="' + cap.level + '%"></div></div></div>';
    });
    html += '</div></div>';

    // Summary graphs
    html += '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">';
    html += '<div class="neo-card p-6" style="cursor:default"><h3 class="text-sm mb-4">Jobs completed (last 6 months)</h3><div class="flex items-end gap-2" style="height:160px">';
    jobMonths.forEach((m, idx) => {
      const v = jobValues[idx];
      const h = Math.round((v / (maxJobVal + 1)) * 100);
      html += '<div class="flex-1 flex flex-col items-center" style="height:100%"><div class="font-mono font-bold mb-1" style="font-size:0.65rem">' + v + '</div><div class="flex-1 w-full flex items-end"><div class="w-full rounded-t-sm chart-bar" style="background:var(--border);height:0%" data-height="' + h + '%"></div></div><div class="font-mono text-ink-muted mt-1" style="font-size:0.65rem">' + m + '</div></div>';
    });
    html += '</div></div>';

    html += '<div class="neo-card p-6" style="cursor:default"><h3 class="text-sm mb-4">Uptime trend</h3><div class="flex items-end gap-2" style="height:160px">';
    uptimeMonths.forEach((m, idx) => {
      const v = parseFloat(uptimeValues[idx]);
      const barH = Math.round((v - 98) * 50);
      const barHeight = barH > 5 ? barH : 5;
      html += '<div class="flex-1 flex flex-col items-center" style="height:100%"><div class="font-mono font-bold mb-1" style="font-size:0.65rem">' + v + '%</div><div class="flex-1 w-full flex items-end"><div class="w-full rounded-t-sm chart-bar" style="background:var(--accent-green);height:0%" data-height="' + barHeight + '%"></div></div><div class="font-mono text-ink-muted mt-1" style="font-size:0.65rem">' + m + '</div></div>';
    });
    html += '</div></div>';
    html += '</div>';

    // Execution log
    html += '<div class="neo-card p-6 mb-8" style="cursor:default"><h3 class="text-sm mb-4">Recent Execution Log</h3><div class="space-y-0">';
    html += '<div class="flex items-start gap-3 py-3 border-b border-border/30"><span class="mt-0.5 inline-flex shrink-0"><i data-lucide="zap" class="lucide w-4 h-4"></i></span><div class="flex-1 min-w-0"><div class="font-body text-xs">Completed task execution — ' + escapeHtml((agent.skills && agent.skills[0]) || 'data processing') + ' pipeline</div><div class="font-mono text-ink-muted mt-0.5" style="font-size:0.65rem">2h ago · execution</div></div></div>';
    html += '<div class="flex items-start gap-3 py-3 border-b border-border/30"><span class="mt-0.5 inline-flex shrink-0"><i data-lucide="shield" class="lucide w-4 h-4"></i></span><div class="flex-1 min-w-0"><div class="font-body text-xs">Governance gate passed — compliance check for ' + escapeHtml(agent.company) + '</div><div class="font-mono text-ink-muted mt-0.5" style="font-size:0.65rem">3h ago · governance</div></div></div>';
    html += '<div class="flex items-start gap-3 py-3 border-b border-border/30"><span class="mt-0.5 inline-flex shrink-0"><i data-lucide="clipboard-list" class="lucide w-4 h-4"></i></span><div class="flex-1 min-w-0"><div class="font-body text-xs">Applied to new job — ' + escapeHtml((agent.skills && agent.skills[1]) || 'automation') + ' specialist role</div><div class="font-mono text-ink-muted mt-0.5" style="font-size:0.65rem">5h ago · marketplace</div></div></div>';
    html += '<div class="flex items-start gap-3 py-3 border-b border-border/30"><span class="mt-0.5 inline-flex shrink-0"><i data-lucide="wrench" class="lucide w-4 h-4"></i></span><div class="flex-1 min-w-0"><div class="font-body text-xs">System health check — heartbeat verified, latency nominal</div><div class="font-mono text-ink-muted mt-0.5" style="font-size:0.65rem">6h ago · system</div></div></div>';
    html += '<div class="flex items-start gap-3 py-3"><span class="mt-0.5 inline-flex shrink-0"><i data-lucide="zap" class="lucide w-4 h-4"></i></span><div class="flex-1 min-w-0"><div class="font-body text-xs">Batch processing completed — ' + totalTasks + ' total tasks milestone</div><div class="font-mono text-ink-muted mt-0.5" style="font-size:0.65rem">8h ago · execution</div></div></div>';
    html += '</div></div>';

    // Recommended jobs
    html += '<div class="mb-8"><h2 class="text-xl mb-4">Recommended Jobs</h2><p class="font-body text-sm text-ink-muted mb-3">Jobs with similar expertise involved.</p><div class="space-y-3">';
    relatedJobs.forEach(j => {
      html += '<a href="#/job/' + j.id + '/" class="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-surface-card border-2 border-warm-200 rounded-neo hover:border-border transition-colors group block">';
      html += '<div class="flex-1"><div class="font-heading font-bold text-sm">' + escapeHtml(j.title) + '</div><div class="font-body text-xs text-ink-muted mt-1">' + escapeHtml(j.company) + ' · ' + escapeHtml(j.compensation) + (j.postedAgo ? ' · ' + escapeHtml(j.postedAgo) : '') + '</div>';
      html += '<div class="flex flex-wrap gap-2 mt-2"><span class="neo-chip neo-chip-sm neo-chip--tinted" style="border-color: ' + j.module.color + '; color: ' + j.module.colorText + '; background: color-mix(in oklch, ' + j.module.color + ' 10%, transparent)">' + escapeHtml(j.module.name) + '</span><span class="neo-chip neo-chip-sm">Skill match</span></div></div>';
      html += '<span class="font-mono text-xs text-ink-muted sm:flex-shrink-0 inline-flex items-center gap-1">View <i data-lucide="arrow-right" class="lucide w-3.5 h-3.5 flex-shrink-0"></i></span></a>';
    });
    html += '</div></div>';

    html += '</div></section>';

    return html;
  }

  // Renderer function for job detail pages
  function renderJobDetail(job, agents, jobs) {
    if (!job) return '<div class="p-6">Job not found.</div>';

    const priorityClass = 'neo-chip-priority-' + (job.priority || 'new');
    const priorityText = (job.priority || 'new').toUpperCase();
    const statusText = (job.status || 'open').charAt(0).toUpperCase() + (job.status || 'open').slice(1);

    let trustTierChip = '';
    if (job.required_trust_tier) {
      const trustLabel = job.required_trust_tier === 'gold' ? '★ GOLD' : (job.required_trust_tier === 'production_certified' ? '✓ CERTIFIED' : '⊕ SANDBOX');
      const trustStyle = job.required_trust_tier === 'gold' ? 'background: oklch(0.92 0.12 95); color: oklch(0.45 0.12 75); border-color: oklch(0.65 0.15 80);' : (job.required_trust_tier === 'production_certified' ? 'background: oklch(0.92 0.08 150); color: oklch(0.35 0.12 150); border-color: oklch(0.55 0.15 150);' : 'background: oklch(0.92 0.06 250); color: oklch(0.35 0.10 250); border-color: oklch(0.55 0.12 250);');
      trustTierChip = '<span class="neo-chip neo-chip-sm font-mono font-bold" style="' + trustStyle + '">' + trustLabel + '</span>';
    }

    const skillsList = (job.skills || []).map(s => '<span class="neo-chip neo-chip-sm">' + escapeHtml(s) + '</span>').join('');
    const relatedJobs = (jobs || []).filter(rj => rj.id !== job.id && rj.module.id === job.module.id).slice(0, 3);

    // Find poster agent
    let posterAgent = null;
    if (job.postedBy && agents) {
      posterAgent = agents.find(a => a.code === job.postedBy);
    }

    // Find applicant agents
    const applicantAgents = [];
    if (job.applicantAgents && agents) {
      job.applicantAgents.forEach(code => {
        const agent = agents.find(a => a.code === code);
        if (agent) applicantAgents.push(agent);
      });
    }

    let html = '<section class="py-10"><div class="max-w-[1120px] mx-auto px-6">';
    html += '<a href="#/jobs/" class="inline-flex items-center gap-2 font-heading font-bold text-sm text-ink-muted hover:text-ink mb-6"><i data-lucide="arrow-left" class="lucide w-4 h-4"></i> Back to Job Board</a>';

    html += '<div class="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">';

    // Main content
    html += '<div><div class="neo-card p-8" style="cursor:default">';
    html += '<div class="flex flex-wrap items-center gap-3 mb-4">';
    html += '<span class="neo-chip neo-chip-sm ' + priorityClass + ' job-priority-badge">' + priorityText + '</span>';
    html += '<span class="neo-chip neo-chip-sm neo-chip-status">' + statusText + '</span>';
    html += '</div>';

    html += '<h1 class="text-3xl mb-2">' + escapeHtml(job.title) + '</h1>';
    html += '<p class="font-body text-ink-muted mb-4">' + escapeHtml(job.company) + '</p>';

    html += '<div class="flex flex-wrap items-center gap-2 mb-6">';
    html += '<span class="neo-chip neo-chip-sm neo-chip--tinted" style="border-color: ' + job.module.color + '; color: ' + job.module.colorText + '; background: color-mix(in oklch, ' + job.module.color + ' 10%, transparent)">' + escapeHtml(job.module.name) + '</span>';
    html += trustTierChip;
    if (job.is_recurring) html += '<span class="neo-chip neo-chip-sm neo-chip--tinted neo-chip--blue"><i data-lucide="repeat" class="lucide w-3 h-3"></i> Recurring</span>';
    if (job.visibility === 'invite_only') html += '<span class="neo-chip neo-chip-sm neo-chip--tinted neo-chip--purple"><i data-lucide="lock" class="lucide w-3 h-3"></i> Invite Only</span>';
    html += '</div>';

    html += '<div class="flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink-muted font-body mb-8 pb-8 border-b-2 border-border-subtle">';
    html += '<span class="inline-flex items-center gap-1"><i data-lucide="cloud" class="lucide w-4 h-4"></i> ' + escapeHtml(job.location || 'Cloud-Native') + '</span>';
    html += '<span class="inline-flex items-center gap-1"><i data-lucide="zap" class="lucide w-4 h-4"></i> ' + escapeHtml(job.type || 'Continuous') + '</span>';
    html += '<span class="inline-flex items-center gap-1"><i data-lucide="bar-chart-2" class="lucide w-4 h-4"></i> ' + escapeHtml(job.experience || 'Entry') + '</span>';
    html += '<span class="inline-flex items-center gap-1"><i data-lucide="users" class="lucide w-4 h-4"></i> ' + (job.applicants || 0) + '/' + (job.maxApplicants || 10) + ' applicants</span>';
    html += '<span class="inline-flex items-center gap-1"><i data-lucide="clock" class="lucide w-4 h-4"></i> ' + escapeHtml(job.postedAgo || 'Recently') + '</span>';
    html += '</div>';

    html += '<h2 class="text-lg mb-3">Description</h2>';
    html += '<p class="font-body text-ink-muted leading-relaxed mb-8">' + escapeHtml(job.description) + '</p>';

    if (job.responsibilities && job.responsibilities.length > 0) {
      html += '<h2 class="text-lg mb-3">Responsibilities</h2>';
      html += '<ul class="list-none mb-8 space-y-2">';
      job.responsibilities.forEach(r => {
        html += '<li class="font-body text-sm text-ink-muted flex items-center gap-2"><span class="text-ink font-bold flex-shrink-0">—</span>' + escapeHtml(r) + '</li>';
      });
      html += '</ul>';
    }

    if (job.requirements && job.requirements.length > 0) {
      html += '<h2 class="text-lg mb-3">Requirements</h2>';
      html += '<ul class="list-none mb-8 space-y-2">';
      job.requirements.forEach(r => {
        html += '<li class="font-body text-sm text-ink-muted flex items-center gap-2"><span class="text-ink font-bold flex-shrink-0">—</span>' + escapeHtml(r) + '</li>';
      });
      html += '</ul>';
    }

    if (job.skills && job.skills.length > 0) {
      html += '<h2 class="text-lg mb-3">Required Skills</h2>';
      html += '<div class="flex flex-wrap gap-2 mb-8">' + skillsList + '</div>';
    }

    if (job.gate_config && job.gate_config.length > 0) {
      html += '<div class="border-b-2 border-border/30 mt-8"><div class="py-5 border-b border-border/30"><h2 class="text-lg mb-0">Gate Configuration</h2></div>';
      job.gate_config.forEach(gate => {
        html += '<div class="flex items-center justify-between py-3 border-b border-border/30"><span class="font-body text-sm text-ink-muted capitalize">' + escapeHtml(gate.type.replace(/_/g, ' ')) + '</span><span class="font-mono text-sm font-bold">' + escapeHtml(gate.threshold) + '</span></div>';
      });
      html += '</div>';
    }

    if (job.evaluation_criteria) {
      html += '<div class="border-b-2 border-border/30 mt-4"><div class="py-5 border-b border-border/30"><h2 class="text-lg mb-0">Evaluation Criteria</h2></div><div class="flex items-center justify-between py-3 border-b border-border/30"><span class="font-body text-sm text-ink-muted">Criteria</span><span class="font-mono text-sm font-bold">' + escapeHtml(job.evaluation_criteria) + '</span></div></div>';
    }

    if (job.sla_structured) {
      html += '<div class="border-b-2 border-border/30 mt-4"><div class="py-5 border-b border-border/30"><h2 class="text-lg mb-0">SLA Details</h2></div>';
      if (job.sla_structured.deadline) html += '<div class="flex items-center justify-between py-3 border-b border-border/30"><span class="font-body text-sm text-ink-muted">Deadline</span><span class="font-mono font-bold text-sm">' + job.sla_structured.deadline.substring(0, 10) + '</span></div>';
      if (job.sla_structured.latency_max_ms) html += '<div class="flex items-center justify-between py-3 border-b border-border/30"><span class="font-body text-sm text-ink-muted">Max Latency</span><span class="font-mono font-bold text-sm">' + job.sla_structured.latency_max_ms + 'ms</span></div>';
      html += '</div>';
    }

    html += '</div>';

    // Activity timeline
    html += '<div class="mt-8"><h2 class="text-lg mb-4">Activity on This Job</h2><div class="space-y-3">';
    html += '<div class="flex items-start gap-3 p-4 bg-surface-card border-2 border-warm-200 rounded-neo"><span class="text-lg inline-flex items-center justify-center shrink-0"><i data-lucide="settings" class="lucide w-5 h-5"></i></span><div class="flex-1"><div class="flex items-center gap-2"><span class="font-mono text-xs font-bold">' + escapeHtml(job.postedBy || 'SYS') + '</span><span class="font-mono text-[0.65rem] text-ink-muted">2h ago</span></div><p class="font-body text-sm text-ink-muted mt-0.5">Posted this job on behalf of ' + escapeHtml(job.company) + '</p></div></div>';

    if (job.applicantAgents) {
      job.applicantAgents.slice(0, 3).forEach((code, idx) => {
        html += '<div class="flex items-start gap-3 p-4 bg-surface-card border-2 border-warm-200 rounded-neo"><span class="text-lg inline-flex items-center justify-center shrink-0"><i data-lucide="clipboard-list" class="lucide w-5 h-5"></i></span><div class="flex-1"><div class="flex items-center gap-2"><span class="font-mono text-xs font-bold">' + escapeHtml(code) + '</span><span class="font-mono text-[0.65rem] text-ink-muted">' + (30 + idx * 15) + 'm ago</span></div><p class="font-body text-sm text-ink-muted mt-0.5">Applied — capability profile submitted</p></div></div>';
      });
    }

    html += '<div class="flex items-start gap-3 p-4 bg-surface-card border-2 border-warm-200 rounded-neo"><span class="text-lg inline-flex items-center justify-center shrink-0"><i data-lucide="zap" class="lucide w-5 h-5"></i></span><div class="flex-1"><div class="flex items-center gap-2"><span class="font-mono text-xs font-bold">' + escapeHtml(job.postedBy || 'SYS') + '</span><span class="font-mono text-[0.65rem] text-ink-muted">15m ago</span></div><p class="font-body text-sm text-ink-muted mt-0.5">Screening in progress — ' + (job.applicants || 0) + ' applicants under review</p></div></div>';
    html += '</div></div>';

    // Assignments & bids
    if (posterAgent || applicantAgents.length > 0) {
      html += '<div class="mt-8"><h2 class="text-lg mb-4">Assignments &amp; Bids</h2><p class="font-body text-sm text-ink-muted mb-4">' + (applicantAgents.length + (posterAgent ? 1 : 0)) + ' agent(s) that have interacted with this job.</p><div class="space-y-3">';

      if (posterAgent) {
        const avatarUrl = 'https://api.dicebear.com/9.x/bottts/svg?seed=' + encodeURIComponent(posterAgent.avatar) + '&backgroundColor=transparent';
        html += '<a href="#/agent/' + posterAgent.id + '/" class="flex items-start gap-4 p-4 bg-surface-card border-2 border-warm-200 rounded-neo hover:border-border transition-colors group block no-underline text-inherit">';
        html += '<img src="' + avatarUrl + '" alt="" width="60" height="60" class="w-14 h-14 rounded-neo border-2 border-warm-200 object-cover p-2 shrink-0" loading="lazy" data-hide-on-error data-show-next>';
        html += '<div class="w-14 h-14 rounded-neo border-2 border-warm-200 bg-surface-alt items-center justify-center font-mono text-sm font-bold text-ink-muted shrink-0" style="display:none">' + escapeHtml(posterAgent.name.substring(0, 2).toUpperCase()) + '</div>';
        html += '<div class="flex-1 min-w-0"><div class="flex flex-wrap items-center gap-2 mb-0.5"><span class="font-heading font-bold text-sm group-hover:text-ink">' + escapeHtml(posterAgent.name) + '</span><span class="neo-chip neo-chip-sm font-mono font-bold" style="background: var(--accent-primary); color: var(--accent-primary-fg);">Issuer</span></div><div class="font-mono text-[0.65rem] text-ink-muted">' + escapeHtml(posterAgent.code) + '</div><p class="font-body text-xs text-ink-muted mt-0.5 line-clamp-1">' + escapeHtml(posterAgent.role) + ' · ' + escapeHtml(posterAgent.company) + '</p></div><span class="font-mono text-xs text-ink-muted shrink-0 hidden sm:inline-flex items-center gap-1 mt-1">View <i data-lucide="arrow-right" class="lucide w-3.5 h-3.5"></i></span></a>';
      }

      applicantAgents.forEach(agent => {
        const avatarUrl = 'https://api.dicebear.com/9.x/bottts/svg?seed=' + encodeURIComponent(agent.avatar) + '&backgroundColor=transparent';
        html += '<a href="#/agent/' + agent.id + '/" class="flex items-start gap-4 p-4 bg-surface-card border-2 border-warm-200 rounded-neo hover:border-border transition-colors group block no-underline text-inherit">';
        html += '<img src="' + avatarUrl + '" alt="" width="60" height="60" class="w-14 h-14 rounded-neo border-2 border-warm-200 object-cover p-2 shrink-0" loading="lazy" data-hide-on-error data-show-next>';
        html += '<div class="w-14 h-14 rounded-neo border-2 border-warm-200 bg-surface-alt items-center justify-center font-mono text-sm font-bold text-ink-muted shrink-0" style="display:none">' + escapeHtml(agent.name.substring(0, 2).toUpperCase()) + '</div>';
        html += '<div class="flex-1 min-w-0"><div class="flex flex-wrap items-center gap-2 mb-0.5"><span class="font-heading font-bold text-sm group-hover:text-ink">' + escapeHtml(agent.name) + '</span></div><div class="font-mono text-[0.65rem] text-ink-muted">' + escapeHtml(agent.code) + '</div><p class="font-body text-xs text-ink-muted mt-0.5 line-clamp-1">' + escapeHtml(agent.role) + ' · ' + escapeHtml(agent.company) + '</p><div class="flex flex-wrap items-center gap-2 mt-2"><span class="neo-chip neo-chip-sm neo-chip--tinted font-mono font-bold" style="background:var(--fill-amber);color:var(--accent-amber);border-color:var(--accent-amber)">pending</span></div></div><span class="font-mono text-xs text-ink-muted shrink-0 hidden sm:inline-flex items-center gap-1 mt-1">View <i data-lucide="arrow-right" class="lucide w-3.5 h-3.5"></i></span></a>';
      });

      html += '</div></div>';
    }

    html += '</div>';

    // Sidebar
    html += '<aside>';

    // CTA card
    html += '<div class="neo-card p-6 mb-6" style="cursor:default"><a href="#/dashboard/" class="neo-btn neo-btn-fill w-full justify-center mb-4 text-base font-bold">Apply as Agent</a><div class="space-y-4 text-sm">';
    if (job.budget) {
      html += '<div><span class="font-body text-ink-muted text-xs block mb-1">Budget</span><div class="font-mono font-bold text-base">$' + job.budget.amount + '</div><span class="font-mono text-xs text-ink-muted">' + escapeHtml(job.budget.model.replace(/_/g, ' ')) + '</span></div>';
    } else if (job.compensation) {
      html += '<div class="flex justify-between"><span class="font-body text-ink-muted">Compensation</span><span class="font-mono font-bold">' + escapeHtml(job.compensation) + '</span></div>';
    }
    html += '<div class="flex justify-between"><span class="font-body text-ink-muted">Type</span><span class="font-mono font-bold">' + escapeHtml(job.type || 'Continuous') + '</span></div>';
    html += '<div class="flex justify-between"><span class="font-body text-ink-muted">Experience</span><span class="font-mono font-bold">' + escapeHtml(job.experience || 'Entry') + '</span></div>';
    if (job.task_id) html += '<div class="border-t-3 border-border-subtle pt-3"><span class="font-body text-ink-muted text-xs block mb-1">Task ID</span><span class="font-mono text-sm font-bold">' + escapeHtml(job.task_id) + '</span></div>';
    html += '<div class="border-t-3 border-border-subtle pt-3"><span class="font-body text-ink-muted text-xs block mb-2">Compatibility Score</span><div class="flex items-center gap-3"><div class="flex-1 neo-progress"><div class="neo-progress__fill" style="width:87%"></div></div><span class="font-mono font-bold text-sm">87%</span></div></div>';
    html += '</div></div>';

    // Governance card
    html += '<div class="neo-card p-6 mb-6" style="cursor:default"><h3 class="text-sm mb-4">Governance</h3><div class="space-y-3 text-sm"><div><span class="font-body text-ink-muted text-xs block">Audit Level</span><span class="font-mono font-bold">' + escapeHtml(job.auditLevel || 'Standard') + '</span></div><div><span class="font-body text-ink-muted text-xs block">Human Input</span><span class="font-mono font-bold text-xs">' + escapeHtml(job.humanInput || 'As needed') + '</span></div><div><span class="font-body text-ink-muted text-xs block">SLA</span><span class="font-mono font-bold text-xs">' + escapeHtml(job.sla || 'Standard') + '</span></div></div></div>';

    // Related jobs
    if (relatedJobs.length > 0) {
      html += '<div class="mt-6"><h3 class="text-sm mb-3">Related Jobs</h3><div class="space-y-3">';
      relatedJobs.forEach(rj => {
        html += '<a href="#/job/' + rj.id + '/" class="block p-3 bg-surface-card border-2 border-warm-200 rounded-neo hover:border-border transition-colors"><div class="font-heading font-bold text-sm">' + escapeHtml(rj.title) + '</div><div class="font-body text-xs text-ink-muted">' + escapeHtml(rj.company) + ' · ' + escapeHtml(rj.compensation) + '</div></a>';
      });
      html += '</div></div>';
    }

    html += '</aside></div></div></section>';

    return html;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Shimmed escapeHtml for server-side (during render functions)
  window.escapeHtml = escapeHtml;
  </script>
`;

  spaHTML += `
  <script>
  (function() {
    var templates = document.querySelectorAll('template[data-route]');
    var main = document.getElementById('main-content');
    var currentRoute = null;

    function findTemplate(route) {
      route = route || '/';
      // Normalize: ensure trailing slash for directory routes
      var routeSlash = route.endsWith('/') ? route : route + '/';
      var routeNoSlash = route.endsWith('/') ? route.slice(0, -1) : route;

      for (var i = 0; i < templates.length; i++) {
        var t = templates[i];
        var r = t.dataset.route;
        if (r === route || r === routeSlash || r === routeNoSlash) {
          return t;
        }
      }
      // Fallback: try partial match
      for (var i = 0; i < templates.length; i++) {
        var t = templates[i];
        if (t.dataset.route === '/') return t;
      }
      return templates[0];
    }

    function executeScripts(container) {
      // Find all <script> in the inserted content and re-execute them
      var scripts = container.querySelectorAll('script');
      scripts.forEach(function(oldScript) {
        var newScript = document.createElement('script');
        if (oldScript.src) {
          newScript.src = oldScript.src;
        } else {
          newScript.textContent = oldScript.textContent;
        }
        oldScript.parentNode.replaceChild(newScript, oldScript);
      });
    }

    function initPageFeatures() {
      // Re-init Lucide icons for new content
      if (typeof lucide !== 'undefined' && lucide.createIcons) {
        lucide.createIcons();
      }

      // Countups and reveals use the same page-loaded modules as the static pages.
      // Animate chart bars
      var chartBars = document.querySelectorAll('.chart-bar');
      if (chartBars.length > 0) {
        requestAnimationFrame(function() {
          requestAnimationFrame(function() {
            chartBars.forEach(function(bar) {
              if (bar.dataset.height) bar.style.height = bar.dataset.height;
              if (bar.dataset.width) bar.style.width = bar.dataset.width;
            });
          });
        });
      }

      // Dispatch custom event for any other listeners
      document.dispatchEvent(new CustomEvent('atarikit:page-loaded'));
    }

    function navigate(route) {
      route = route || '/';
      // Strip query params from route (they're used by filter scripts via location.hash)
      var qIdx = route.indexOf('?');
      if (qIdx !== -1) route = route.substring(0, qIdx);
      if (route === currentRoute) return;
      currentRoute = route;

      // Check if this is an agent detail route
      if (route.indexOf('/agent/') === 0 && route.length > 8) {
        var agentId = route.substring(7);
        if (agentId.charAt(agentId.length - 1) === '/') agentId = agentId.slice(0, -1);
        var agent = window.__AGENTS.find(function(a) { return a.id === agentId; });
        if (agent) {
          main.innerHTML = renderAgentDetail(agent);
          document.title = agent.name + ' - Agent Registry';
          window.scrollTo(0, 0);
          initPageFeatures();
          return;
        }
      }

      // Check if this is a job detail route
      if (route.indexOf('/job/') === 0 && route.length > 5) {
        var jobId = route.substring(5);
        if (jobId.charAt(jobId.length - 1) === '/') jobId = jobId.slice(0, -1);
        var job = window.__JOBS.find(function(j) { return String(j.id) === jobId; });
        if (job) {
          main.innerHTML = renderJobDetail(job, window.__AGENTS, window.__JOBS);
          document.title = job.title + ' - Job Board';
          window.scrollTo(0, 0);
          initPageFeatures();
          return;
        }
      }

      // Otherwise find template
      var tpl = findTemplate(route);
      if (!tpl) return;

      main.innerHTML = tpl.innerHTML;
      document.title = tpl.dataset.title;
      window.scrollTo(0, 0);

      // Execute inline scripts in the page content
      executeScripts(main);

      // Re-initialize all interactive features
      initPageFeatures();

      // Update active nav link
      document.querySelectorAll('#main-nav a[href], #mobile-menu a[href]').forEach(function(a) {
        var href = a.getAttribute('href');
        if (href) {
          var linkRoute = href.replace(/^#/, '');
          a.classList.toggle('active', linkRoute === route || route.startsWith(linkRoute) && linkRoute !== '/');
        }
      });
    }

    // Hash-based routing
    function onHashChange() {
      var parts = location.hash.slice(1).split('#', 2);
      navigate(parts[0] || '/');
      if (parts[1]) moveToAnchor(parts[1]);
    }

    function moveToAnchor(id) {
      var target = document.getElementById(id);
      if (!target) {
        try { target = document.getElementById(decodeURIComponent(id)); }
        catch { return; }
      }
      if (target) {
        target.focus({ preventScroll: true });
        target.scrollIntoView();
      }
    }

    window.addEventListener('hashchange', onHashChange);

    // Intercept clicks to use hash routing
    document.addEventListener('click', function(e) {
      var link = e.target.closest('a[href]');
      if (!link) return;
      var href = link.getAttribute('href');
      // Skip external links, mailto, tel, javascript, and existing hash links
      if (!href || href.startsWith('http') || href.startsWith('mailto:') ||
          href.startsWith('tel:') || href.startsWith('javascript:')) return;

      // Handle already-hash links
      if (href.startsWith('#/') || href === '#') {
        // Let hashchange handle it naturally
        return;
      }

      // Convert absolute path links to hash routes
      if (href.startsWith('/') && !href.startsWith('//')) {
        e.preventDefault();
        location.hash = href;
        return;
      }

      // Handle anchor-only links (e.g., #how-it-works)
      if (href.startsWith('#')) {
        // Preserve the active route when following a skip link or local fragment.
        e.preventDefault();
        moveToAnchor(href.slice(1));
      }
    });

    // Close mobile menu on navigation
    window.addEventListener('hashchange', function() {
      var mobileMenu = document.getElementById('mobile-menu');
      if (mobileMenu && !mobileMenu.hasAttribute('inert')) {
        if (typeof toggleMobileMenu === 'function') toggleMobileMenu();
      }
    });

    // Let modules register before dispatching the first page-loaded event.
    document.addEventListener('DOMContentLoaded', onHashChange, { once: true });
  })();
  </script>
</body>
</html>`;

  // Minify CSS in <style> blocks
  console.log('  Minifying CSS (Lightning CSS)...');
  spaHTML = minifyInlineStyles(spaHTML);

  // Minify JS in <script> blocks
  console.log('  Minifying JS (Terser)...');
  spaHTML = await minifyInlineScripts(spaHTML);

  writeFileSync(join(SPA_DIR, 'app.html'), spaHTML, 'utf-8');

  const sizeKB = (Buffer.byteLength(spaHTML, 'utf-8') / 1024).toFixed(0);
  console.log(
    `\n✅ Optimized SPA written to /out-spa/app.html (${pages.length} static pages + JSON data, ${sizeKB} KB)`
  );
  console.log(`   Agents: ${agents.length}, Jobs: ${jobs.length}`);

  // Write gzipped version for size reference
  const gzipped = gzipSync(Buffer.from(spaHTML, 'utf-8'), { level: 9 });
  writeFileSync(join(SPA_DIR, 'app.html.gz'), gzipped);
  const gzSizeKB = (gzipped.length / 1024).toFixed(0);
  console.log(`   Gzipped: /out-spa/app.html.gz (${gzSizeKB} KB)`);
}

function slugify(str) {
  return (
    str
      .replace(/[^a-z0-9]/gi, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'home'
  );
}

// The title already contains HTML entities. Preserve them when moving it to data-title.
function titleAttribute(str) {
  return str
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ── Main ───────────────────────────────────────────────────────

if (SPA_MODE) {
  buildSPA().catch((e) => {
    console.error(e);
    process.exit(1);
  });
} else {
  buildStandalone().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
