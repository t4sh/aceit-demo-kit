const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const test = require('node:test');
const sections = require('../scripts/sections.cjs');

test('the generated reference matches every installed section', () => {
  const { registry } = sections.load();
  const actual = readFileSync('docs/agents/sections.md', 'utf8');
  assert.equal(actual, sections.reference(registry));
  for (const entry of registry.sections) {
    assert.ok(actual.includes(entry.source), entry.id);
    if (entry.example) assert.ok(actual.includes(entry.example), entry.id);
  }
});

test('invalid definitions and missing sources fail before rendering', () => {
  const { registry } = sections.load();
  const first = registry.sections[0];
  function invalid(changes) {
    sections.load(undefined, {
      ...registry,
      sections: [{ ...first, ...changes }, ...registry.sections.slice(1)],
    });
  }
  assert.throws(() => invalid({ id: registry.sections[1].id }), /Duplicate section/);
  assert.throws(() => invalid({ source: 'missing-template.njk' }), /missing source/);
  assert.throws(() => invalid({ required: { label: 'bogus' } }), /unknown type/);
  assert.throws(() => invalid({ requried: {} }), /unknown property/);
  assert.throws(() => sections.validate({}, 'missing-id', 'page.njk'), /page.njk: unknown section/);
});

test('the inner hero and action validate page data in both setup modes', () => {
  const hero = { title: 'About', subtitle: 'Our work', cta: { label: 'Visit', url: '/work/' } };
  assert.equal(sections.validate(hero, 'hero-03'), hero);
  assert.throws(
    () => sections.validate({ ...hero, cta: { label: 'Visit' } }, 'hero-03', 'about.njk'),
    /about.njk: hero-03.cta.url/
  );
  assert.throws(() => sections.validate({ ...hero, subtitle: ' ' }, 'hero-03'), /subtitle/);
  assert.throws(
    () =>
      sections.validate(
        { title: 'Go', description: 'Start here', label: 'Open', url: 'javascript:alert(1)' },
        'cta-01'
      ),
    /cta-01.url/
  );
  assert.throws(() => sections.sectionPath('cta-01', 'nav', 'page.njk'), /wrong section domain/);
});
