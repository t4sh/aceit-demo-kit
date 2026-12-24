import { prepareMinimal } from './sections.cjs';
import { cpSync, mkdirSync, readFileSync, realpathSync, writeFileSync, lstatSync } from 'node:fs';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const [raw, mode, output, ...extra] = process.argv.slice(2);
const name = raw?.trim() || '';
const slug = name
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
if (
  !slug ||
  slug.length > 214 ||
  !/^[\p{L}\p{M}\p{N} &.'’_-]+$/u.test(name) ||
  !['--minimal', '--showcase'].includes(mode) ||
  output === '' ||
  extra.length
) {
  console.error('Usage: bash setup.sh "My Project" --minimal|--showcase [new-directory]');
  console.error(
    'Include ASCII letters or digits for the package name. Use plain text without markup.'
  );
  process.exit(1);
}

const root = fileURLToPath(new URL('..', import.meta.url));
const requested = resolve(output ?? join(root, '..', slug));
const target = join(realpathSync(dirname(requested)), basename(requested));
if ((target + sep).startsWith(root))
  throw new Error('Choose a new directory outside the template.');
// Exclusive creation protects existing projects, including empty folders and symlinks.
mkdirSync(target);
const minimal = mode === '--minimal';
function copy(path, dest = path) {
  cpSync(join(root, path), join(target, dest), {
    recursive: true,
    filter(file) {
      const leaf = basename(file);
      if (minimal && leaf === 'setup.mjs') return false;
      return (
        !lstatSync(file).isSymbolicLink() &&
        leaf !== 'node_modules' &&
        !leaf.startsWith('.env') &&
        leaf !== '.DS_Store' &&
        leaf !== '.git' &&
        leaf !== '.npmrc' &&
        leaf !== 'tailwind.css' &&
        leaf !== 'optional'
      );
    },
  });
}
function read(file) {
  return JSON.parse(readFileSync(join(target, file), 'utf8'));
}
function save(file, data) {
  writeFileSync(join(target, file), JSON.stringify(data, null, 2) + '\n');
}

const shared = [
  'package.json',
  'package-lock.json',
  'LICENSE',
  '.gitignore',
  '.nvmrc',
  'scripts',
  '.eleventy.js',
  '.github/workflows/quality.yml',
  'eslint.config.mjs',
  '.prettierrc',
  '.prettierignore',
  '.stylelintrc.json',
  '.editorconfig',
];
const sources = minimal
  ? [
      'docs/agents/troubleshooting.md',
      'docs/agents/extensions.md',
      'docs/agents/collections.md',
      'src/_includes/layouts/collection.njk',
      'src/_includes/collection-list.njk',
      'src/_includes/collection-links.njk',
      'src/_includes/layouts/base.njk',
      'src/_includes/macros',
      'src/_includes/sections/cta/cta-01.njk',
      'src/_includes/sections/hero/hero-03.njk',
      'src/assets/css',
      'src/assets/images/favicon',
      'src/assets/images/placeholder/logo-symbol.svg',
      'src/assets/js/search.js',
      'src/assets/js/theme-toggle.js',
      'tests/extensions.test.cjs',
      'tests/collections.test.cjs',
      'tests/documented-commands.test.cjs',
      'tests/exports.test.cjs',
      'tests/sections.test.cjs',
    ]
  : ['README.md', 'AGENTS.md', 'CLAUDE.md', 'src', 'docs', 'setup.sh', 'scaffold', 'tests', 'mock'];
for (const file of [...shared, ...sources]) copy(file);
if (minimal) {
  copy('scaffold/minimal', '.');
  copy('scaffold/minimal/AGENTS.md', 'CLAUDE.md');
}

if (minimal) prepareMinimal(target);

const pkg = read('package.json');
const lock = read('package-lock.json');
pkg.name = lock.name = lock.packages[''].name = slug;
pkg.description = name;
pkg.aceitMode = mode.slice(2);
const site = read('src/_data/site.json');
site.name = name;
save('src/_data/site.json', site);
if (minimal) {
  for (const collection of ['agents', 'jobs', 'users', 'orgs', 'modules']) {
    save('src/_data/' + collection + '.json', []);
  }
}
save('package.json', pkg);
save('package-lock.json', lock);
console.log('Created ' + pkg.aceitMode + ' project in ' + target);
console.log('In that directory, run npm ci, then npm run check.');
