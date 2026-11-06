#!/usr/bin/env node
/**
 * generate-favicons.mjs
 *
 * Builds every favicon asset from src/assets/images/placeholder/logo-symbol.svg.
 * Requires ImageMagick (`magick`) on the PATH. The output is committed, so this
 * only needs to run when the symbol or the colors change.
 *
 *   Browser tabs       Adaptive and fixed light/dark SVGs, plus transparent PNGs
 *   Search and legacy  Opaque tile PNGs and favicon.ico, readable on any background
 *   Apple              Opaque tile PNGs, because iOS fills transparency with black
 *   Safari pinned tab  Single-color mask SVG
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'src/assets/images/placeholder/logo-symbol.svg');
const output = join(root, 'src/assets/images/favicon');

// Hex forms of the --foreground and dark --background tokens in tokens.css.
const INK_LIGHT = '#121212';
const INK_DARK = '#f6f5f4';
const TILE = '#31231c';

// The symbol is a 32-unit circle centered here in its 44x45 viewBox.
const CENTER = { x: 22, y: 22.36 };
const SYMBOL_SIZE = 32;

// Share of the canvas the symbol fills.
const FILL_TAB = 0.94; // Rectangular tab slots can use nearly the whole square.
const FILL_RASTER = 0.86; // Leaves margin for consumers that crop to a circle.
const FILL_TILE = 0.66; // Keeps the symbol clear of rounded and circular masks.

const BROWSER_SIZES = [16, 32, 48, 64];
const SEARCH_SIZES = [16, 24, 32, 48, 64, 96, 128, 144, 180, 192, 256, 512];
const APPLE_SIZES = [152, 167, 180, 192, 512];
const ICO_SIZES = [16, 24, 32, 48, 64, 128, 256];

const SUPERSAMPLE = 8;

const paths = readFileSync(source, 'utf8').match(/<path\b[^>]*\/>/g);
if (!paths?.length) throw new Error(`No paths found in ${source}`);
const symbol = paths.join('');

function viewBox(fill) {
  const side = SYMBOL_SIZE / fill;
  return { x: CENTER.x - side / 2, y: CENTER.y - side / 2, side };
}

function svg({ fill, color, tile, size, style = '' }) {
  const box = viewBox(fill);
  const dimensions = size ? ` width="${size}" height="${size}"` : '';
  const background = tile
    ? `<rect x="${box.x}" y="${box.y}" width="${box.side}" height="${box.side}" fill="${tile}"/>`
    : '';
  const colorAttribute = color ? ` color="${color}"` : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" fill="none"${dimensions}${colorAttribute} ` +
    `viewBox="${box.x} ${box.y} ${box.side} ${box.side}">${style}${background}${symbol}</svg>\n`
  );
}

function maskIcon() {
  const box = viewBox(FILL_TAB);
  const scale = 16 / box.side;
  const black = symbol.replaceAll('currentColor', '#000000');
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">' +
    `<g transform="scale(${scale}) translate(${-box.x} ${-box.y})">${black}</g></svg>\n`
  );
}

function rasterize(markup, size, file, { opaque = false } = {}) {
  const scratch = mkdtempSync(join(tmpdir(), 'favicon-'));
  const input = join(scratch, 'icon.svg');
  // ImageMagick's SVG reader does not resolve currentColor from the root attribute.
  const color = markup.match(/ color="([^"]+)"/)?.[1];
  writeFileSync(input, color ? markup.replaceAll('currentColor', color) : markup);
  execFileSync('magick', [
    '-background',
    'none',
    '-density',
    '96',
    input,
    '-resize',
    `${size}x${size}!`,
    ...(opaque ? ['-background', TILE, '-alpha', 'remove', '-alpha', 'off'] : []),
    '-strip',
    join(output, file),
  ]);
  rmSync(scratch, { recursive: true });
}

mkdirSync(output, { recursive: true });

const adaptiveStyle = `<style>svg{color:${INK_LIGHT}}@media(prefers-color-scheme:dark){svg{color:${INK_DARK}}}</style>`;
writeFileSync(join(output, 'favicon.svg'), svg({ fill: FILL_TAB, style: adaptiveStyle }));
writeFileSync(join(output, 'browser-light.svg'), svg({ fill: FILL_TAB, color: INK_LIGHT }));
writeFileSync(join(output, 'browser-dark.svg'), svg({ fill: FILL_TAB, color: INK_DARK }));
writeFileSync(join(output, 'mask-icon.svg'), maskIcon());

for (const size of BROWSER_SIZES) {
  const render = size * SUPERSAMPLE;
  rasterize(svg({ fill: FILL_RASTER, color: INK_LIGHT, size: render }), size, `browser-light-${size}.png`);
  rasterize(svg({ fill: FILL_RASTER, color: INK_DARK, size: render }), size, `browser-dark-${size}.png`);
}

const tileSizes = [...new Set([...SEARCH_SIZES, ...APPLE_SIZES])];
for (const size of tileSizes) {
  const markup = svg({ fill: FILL_TILE, color: INK_DARK, tile: TILE, size: size * SUPERSAMPLE });
  if (SEARCH_SIZES.includes(size)) rasterize(markup, size, `search-${size}.png`, { opaque: true });
  if (APPLE_SIZES.includes(size)) rasterize(markup, size, `apple-${size}.png`, { opaque: true });
}

// Older readers need bitmap frames below 256px. The 256px frame stays PNG, which
// keeps the file small and is the form Windows expects at that size.
function writeIco() {
  const file = join(output, 'favicon.ico');
  const bitmapSizes = ICO_SIZES.filter((size) => size < 256);
  execFileSync('magick', [...bitmapSizes.map((size) => join(output, `search-${size}.png`)), file]);

  const bitmaps = readFileSync(file);
  const png = readFileSync(join(output, 'search-256.png'));
  const entries = bitmaps.readUInt16LE(4);
  const shift = 16;
  const directory = Buffer.alloc(6 + 16 * (entries + 1));
  bitmaps.copy(directory, 0, 0, 6 + 16 * entries);
  directory.writeUInt16LE(entries + 1, 4);
  for (let index = 0; index < entries; index += 1) {
    const offset = 6 + 16 * index + 12;
    directory.writeUInt32LE(directory.readUInt32LE(offset) + shift, offset);
  }

  const entry = 6 + 16 * entries;
  directory.writeUInt16LE(1, entry + 4); // Color planes; width and height of 0 mean 256.
  directory.writeUInt16LE(32, entry + 6); // Bits per pixel.
  directory.writeUInt32LE(png.length, entry + 8);
  directory.writeUInt32LE(bitmaps.length + shift, entry + 12);
  writeFileSync(file, Buffer.concat([directory, bitmaps.subarray(6 + 16 * entries), png]));
}

writeIco();

console.log(`Wrote favicons to ${output}`);
