const assert = require('node:assert/strict');

function index(records, field, collection) {
  const values = new Set();
  for (const row of records) {
    const value = row[field];
    assert.ok(
      (typeof value === 'string' && value.trim()) || Number.isSafeInteger(value),
      `${collection}: missing or invalid ${field}`
    );
    assert.ok(!values.has(String(value)), `${collection}: duplicate ${field} ${value}`);
    values.add(String(value));
  }
  return values;
}

function validate({ agents, jobs, users, orgs, modules }) {
  const codes = index(agents, 'code', 'agents');
  const owners = index(users, 'user_id', 'users');
  const organizations = index(orgs, 'org_id', 'orgs');
  const moduleIds = index(modules, 'id', 'modules');
  index(agents, 'id', 'agents');
  index(agents, 'agent_id', 'agents');
  index(users, 'slug', 'users');
  index(orgs, 'slug', 'orgs');
  index(jobs, 'id', 'jobs');
  index(jobs, 'task_id', 'jobs');

  for (const user of users) {
    const owned = agents.filter((agent) => agent.principal_id === user.user_id);
    assert.equal(user.agents_owned, owned.length, `${user.user_id}: incorrect agents_owned`);
    assert.ok(organizations.has(user.org_id), `${user.user_id}: unknown org_id ${user.org_id}`);
  }
  for (const agent of agents) {
    assert.ok(agent.name?.trim() && agent.role?.trim(), `${agent.id}: missing name or role`);
    assert.ok(
      owners.has(agent.principal_id),
      `${agent.id}: unknown principal_id ${agent.principal_id}`
    );
    assert.ok(organizations.has(agent.org_id), `${agent.id}: unknown org_id ${agent.org_id}`);
  }
  for (const job of jobs) {
    const label = `job ${job.id}`;
    assert.ok(
      job.title?.trim() && job.company?.trim() && job.department?.trim(),
      `${label}: missing title, company or department`
    );
    assert.ok(moduleIds.has(job.module?.id), `${label}: unknown module ${job.module?.id}`);
    assert.ok(owners.has(job.requester_id), `${label}: unknown requester_id ${job.requester_id}`);
    assert.ok(organizations.has(job.org_id), `${label}: unknown org_id ${job.org_id}`);
    assert.ok(codes.has(job.postedBy), `${label}: unknown postedBy ${job.postedBy}`);
    assert.ok(Array.isArray(job.applicantAgents), `${label}: missing applicantAgents`);
    const participants = new Set([job.postedBy]);
    for (const code of job.applicantAgents) {
      assert.ok(codes.has(code), `${label}: unknown applicant ${code}`);
      assert.ok(!participants.has(code), `${label}: duplicate participant ${code}`);
      participants.add(code);
    }
    assert.ok(
      Number.isInteger(job.applicants) &&
        Number.isInteger(job.maxApplicants) &&
        job.applicantAgents.length <= job.applicants &&
        job.applicants <= job.maxApplicants,
      `${label}: inconsistent applicant counts`
    );
  }
}

if (require.main === module) {
  validate({
    agents: require('../src/_data/agents.json'),
    jobs: require('../src/_data/jobs.json'),
    modules: require('../src/_data/modules.json'),
    orgs: require('../src/_data/orgs.json'),
    users: require('../src/_data/users.json'),
  });
  console.log('Marketplace data and relationships passed.');
}

module.exports = { validate };
