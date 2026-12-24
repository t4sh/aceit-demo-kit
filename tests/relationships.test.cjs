const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const test = require('node:test');
const { validate } = require('../scripts/check-data.cjs');

const data = {
  agents: require('../src/_data/agents.json'),
  jobs: require('../src/_data/jobs.json'),
  users: require('../src/_data/users.json'),
  orgs: require('../src/_data/orgs.json'),
  modules: require('../src/_data/modules.json'),
};

test('invalid references and duplicate IDs fail before export', () => {
  const [job] = data.jobs;
  const check = (changes) => validate({ ...data, jobs: [{ ...job, ...changes }] });
  const users = data.users.map((user) => ({ ...user, agents_owned: 0 }));
  assert.throws(() => validate({ ...data, users }), /incorrect agents_owned/);
  assert.throws(() => check({ postedBy: 'missing' }), /unknown postedBy/);
  assert.throws(() => check({ applicantAgents: ['missing'] }), /unknown applicant/);
  assert.throws(() => check({ applicantAgents: [job.postedBy] }), /duplicate participant/);
  assert.throws(() => validate({ ...data, jobs: [job, job] }), /duplicate id/);
});

test('job cards list the issuer and every named applicant', () => {
  const ids = new Map(data.agents.map(({ code, id }) => [code, id]));
  for (const job of data.jobs) {
    const html = readFileSync(`out/job/${job.id}/index.html`, 'utf8');
    const codes = [job.postedBy, ...job.applicantAgents];
    const section = html.split('Assignments &amp; Bids</h2>')[1].split('</main>')[0];
    const cards = [...section.matchAll(/href="\/agent\/([^/"]+)\/"/g)].map((match) => match[1]);
    assert.deepEqual(
      cards,
      codes.map((code) => ids.get(code)),
      `job ${job.id}`
    );
  }
});

test('agent profiles link to their owners and users see their own organization', () => {
  for (const user of data.users) {
    const profile = readFileSync(`out/user/${user.slug}/index.html`, 'utf8');
    const org = data.orgs.find((item) => item.org_id === user.org_id);
    const main = profile.split('<main')[1].split('</main>')[0];
    assert.ok(main.includes(org.name), user.slug);
    if (org.profileUrl) assert.ok(main.includes(`href="${org.profileUrl}"`), user.slug);
    const owned = data.agents.filter((agent) => agent.principal_id === user.user_id);
    if (owned.length) assert.ok(main.includes(`Owned Agents (${owned.length})`), user.slug);
    for (const agent of owned) {
      const page = readFileSync(`out/agent/${agent.id}/index.html`, 'utf8');
      assert.ok(page.includes(`href="/user/${user.slug}/"`), agent.id);
    }
  }
});

test('dashboard and hero inputs identify the exact malformed field', () => {
  const sections = require('../scripts/sections.cjs');
  const hero = { headline: 'Hello', subtitle: 'Welcome', description: 'Introduction' };
  assert.throws(
    () => sections.validate({ ...hero, stats: [{ label: 'Tasks' }] }, 'hero-04'),
    /stats\[0\].value/
  );
  assert.throws(() => sections.validate({ ...hero, headLine: 'Typo' }, 'hero-05'), /headLine/);
  assert.throws(
    () =>
      sections.validate(
        { dashboardFeed: { posts: [{ content: 'Text', time: 'Now' }] } },
        'dashboard-feed'
      ),
    /posts\[0\].author/
  );
});
