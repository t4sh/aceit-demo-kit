---
title: Deployment & Go-Live
description: Planning and executing the transition from development to production -- environment strategy, cutover runbooks, rollback procedures, go/no-go decisions, and hypercare.
audience: both
category: skill
related:
  - skills/testing-validation.md
  - skills/data-migration.md
  - skills/security-roles.md
  - skills/user-onboarding.md
  - templates/go-live-checklist.md
  - templates/migration-runbook.md
  - roles/solution-architect.md
---

# Deployment & Go-Live

## Purpose

Go-live is the highest-risk moment in an enterprise application project. Every configuration, every data migration, every integration, every security rule converges into a single event: turning on the system for real users with real data. This skill covers how to plan, rehearse, execute, and support a go-live -- from environment strategy through hypercare.

Use this skill when a builder needs to:
- Set up and manage multiple environments (dev, test, staging, production)
- Build a deployment pipeline for configuration-heavy applications
- Create a cutover runbook with sequenced tasks, owners, and rollback triggers
- Run a go/no-go decision process
- Plan communications to stakeholders during cutover
- Execute a parallel run strategy for high-risk processes
- Design the hypercare period and staffing model
- Implement feature flags for progressive rollout

## Key Concepts

### Environment Strategy

| Environment | Purpose | Data | Who Uses It | Refresh Cadence |
|-------------|---------|------|-------------|-----------------|
| **Development (Dev)** | Active configuration and customization work | Minimal synthetic data | Builders, developers | Continuous |
| **Test / QA** | Structured testing (unit, integration, regression) | Managed test data sets with refresh scripts | QA team, testers | Refreshed before each test cycle |
| **Staging / Pre-Prod** | Final validation in a production-like setup | Anonymized production data (recent copy) | QA, business leads, performance testers | Refreshed before UAT and before go-live rehearsal |
| **Production (Prod)** | Live system serving real users with real data | Production data | All end users | N/A |
| **Sandbox** | Experimentation, training, demos | Anonymized production snapshot or synthetic | Trainers, sales, exploratory users | On-demand |

Key rules:
- Changes flow in one direction: Dev -> Test -> Staging -> Prod. Never configure directly in production.
- Staging must mirror production in configuration, data volume, and infrastructure sizing. If staging is a quarter of production's size, performance tests are meaningless.
- Sandbox is isolated from the promotion pipeline. It is not a step on the path to production.

### Deployment Pipeline for Config-Heavy Apps

Enterprise apps built on platforms like Qore.loq are configuration-heavy rather than code-heavy. The deployment pipeline must handle:

- **Configuration packages**: Bundles of entity definitions, validation rules, workflow configurations, security roles, report definitions, and UI layouts. These must be versioned and promotable as a unit.
- **Reference data**: Lookup tables, code lists, GL account structures, organizational hierarchies. These often differ between environments (test accounts vs. real accounts) and require environment-specific value mapping.
- **Custom scripts or extensions**: Any code-level customizations (server scripts, client scripts, scheduled jobs) that accompany the configuration.
- **Sequencing**: Some configurations depend on others. A workflow that references a custom field must be deployed after the field definition. The pipeline must enforce dependency order.

### Cutover Runbook

A cutover runbook is the minute-by-minute plan for transitioning from the old system to the new system. It contains:

- **Task ID**: Unique identifier for each task.
- **Task description**: Specific action to perform (e.g., "Disable user logins on legacy system").
- **Owner**: Named individual responsible for executing the task.
- **Estimated duration**: How long the task is expected to take.
- **Start time**: Scheduled start (relative to cutover T-zero or absolute clock time).
- **Dependencies**: Which tasks must complete before this one can start.
- **Verification step**: How to confirm the task completed successfully.
- **Rollback action**: What to do if this task fails.
- **Rollback trigger**: The specific condition that indicates this task has failed and rollback should begin.

### Go/No-Go Decision Framework

A structured evaluation conducted at a predetermined point before cutover (typically 24-48 hours prior). Each workstream lead reports readiness status:

- **Go**: All criteria met, no blockers.
- **Go with conditions**: Criteria mostly met, minor items to resolve with a documented plan.
- **No-Go**: Critical criteria not met; cutover must be postponed.

The decision requires unanimous "Go" or "Go with conditions" from all workstream leads. A single "No-Go" from any workstream halts the cutover.

### Parallel Run

Running the old system and the new system simultaneously for a defined period (typically 1-2 accounting periods). The same transactions are entered in both systems, and outputs are compared. Used for:

- Financial processes where accuracy must be proven (GL, AP, AR, Payroll).
- Regulatory processes where the organization must demonstrate the new system produces correct results before decommissioning the old one.

Parallel runs are expensive (double data entry, comparison effort) but provide the highest confidence for high-risk transitions.

### Feature Flags

A mechanism to deploy functionality to production but control its visibility and availability:

- **Boolean flag**: Feature is on or off for all users.
- **Percentage rollout**: Feature is enabled for X% of users (random selection).
- **Role-based flag**: Feature is enabled only for specific user roles.
- **Time-based flag**: Feature activates at a scheduled date/time.

Feature flags allow progressive rollout: deploy to production, enable for internal users first, then expand to a pilot group, then all users. If issues arise, disable the flag without a deployment.

### Hypercare

The intensive support period immediately following go-live, typically lasting 2 weeks. Characteristics:

- Extended support hours (matching all user time zones, often including weekends).
- Accelerated defect resolution (SLAs tightened to 2-4 hour response for critical issues).
- Daily triage meetings with the project team and business leads.
- Dedicated war room (physical or virtual) for rapid issue coordination.
- Increased monitoring and alerting thresholds.

## Workflow

### 1. Set Up the Environment Strategy

- Provision all required environments: Dev, Test, Staging, Production, Sandbox.
- Document the promotion path: which environment feeds which, and the approval required at each gate.
- Configure environment-specific settings: API endpoints, email routing (do not send real emails from test), integration credentials, data source connections.
- Establish environment access controls: who can deploy to each environment, who can access production data.
- **Watch out for**: Test environments that accumulate configuration drift from production. Implement periodic resync of staging from the latest production configuration baseline.
- **Output**: Environment strategy document with provisioning details, promotion path, and access controls.

### 2. Build the Deployment Pipeline

- Define the configuration package format: what is included, how it is versioned, how it is promoted.
- Build or configure the promotion mechanism in Qore.loq (export from source environment, import to target environment).
- Implement pre-deployment validation: schema compatibility checks, dependency checks, conflict detection for configurations modified in both source and target.
- Implement post-deployment verification: automated smoke tests that run after each deployment to confirm the environment is functional.
- Document the rollback procedure for each deployment step: how to revert a configuration package if post-deployment verification fails.
- **Watch out for**: Reference data that has different values between environments (e.g., test GL accounts vs. production GL accounts). Maintain an environment-specific value mapping table and apply it during promotion.
- **Output**: Documented deployment pipeline with package format, promotion steps, validation checks, and rollback procedures.

### 3. Create the Cutover Runbook

- List every task required to transition from the current state to the new system running in production.
- Sequence tasks based on dependencies. Use a Gantt chart or critical path analysis to identify the longest sequence (the critical path determines the minimum cutover duration).
- Assign an owner to every task. No task should have "TBD" as the owner within 2 weeks of go-live.
- Estimate duration for each task. Add 50% buffer to estimates for tasks that have not been rehearsed.
- Define the rollback trigger for each task: what specific symptom or metric indicates failure.
- Define the point-of-no-return: the task after which rollback becomes impractical and the team must fix forward. This is typically after data migration or after users begin entering transactions.
- **Watch out for**: Runbooks that assume everything will go right. For each task, answer: "What if this takes twice as long as expected? What if it fails entirely?" Document the contingency.
- **Output**: Cutover runbook with task ID, description, owner, duration, dependencies, verification, rollback action, and rollback trigger.

### 4. Rehearse the Cutover

- Execute the full cutover runbook in the staging environment at least twice before the real go-live.
- During the first rehearsal, expect failures and use them to refine the runbook (add missing tasks, adjust sequences, update duration estimates).
- During the second rehearsal, measure actual durations and compare to estimates. Adjust the production cutover schedule based on rehearsal actuals.
- Validate the rollback procedure during at least one rehearsal: deliberately trigger a rollback to verify it works.
- Time the full rehearsal end-to-end. If the cutover window is 8 hours (Friday 6 PM to Saturday 2 AM), the rehearsal must complete within 8 hours.
- **Watch out for**: Rehearsals that skip "boring" steps like communication notifications or access provisioning. Rehearse everything, including the communication plan, or those steps will fail during the real cutover.
- **Output**: Rehearsal results with actual durations, issues discovered, and runbook revisions.

### 5. Run the Go/No-Go Decision

- Schedule the go/no-go meeting 24-48 hours before cutover.
- Each workstream lead presents their readiness status against the predefined criteria.
- **Criteria checklist** (each item is Go / Go with Conditions / No-Go):
  - All UAT test cases passed or deferred defects approved with workarounds
  - Data migration validated and reconciled
  - Integrations tested end-to-end with external systems
  - Security roles configured and tested
  - Training completed for all user groups
  - Cutover runbook rehearsed with acceptable durations
  - Rollback plan documented and rehearsed
  - Hypercare team staffed and scheduled
  - Communication plan finalized
  - Infrastructure provisioned and performance tested
- Document the decision and any conditions attached to a "Go with conditions" verdict.
- If No-Go: immediately communicate the postponement, identify the blockers, and set a new target date.
- **Watch out for**: Political pressure to declare "Go" when criteria are not met. The go/no-go decision must be based on evidence, not optimism. A delayed go-live is recoverable; a failed go-live damages credibility for years.
- **Output**: Signed go/no-go decision document with rationale.

### 6. Execute the Cutover

- Begin the cutover at the scheduled time. Assign a cutover commander who owns the overall timeline and makes real-time decisions.
- Execute tasks in runbook sequence. Log actual start time, end time, and status for each task.
- At each verification checkpoint, confirm success before proceeding to the next task.
- Monitor the rollback trigger conditions. If a trigger fires before the point-of-no-return, initiate rollback per the runbook.
- Send communications at predefined milestones (cutover started, data migration complete, system available for testing, go-live complete).
- After the final task, execute the smoke test suite to verify the production system is functional.
- Open the system to users (or a pilot group if using progressive rollout).
- **Watch out for**: Task paralysis when something goes wrong. The cutover commander must have pre-delegated authority to make time-critical decisions (extend the window, skip a non-critical task, activate rollback) without convening a committee.
- **Output**: Completed cutover log with actual times, issues, and final status.

### 7. Execute Hypercare

- Staff the war room with representatives from each workstream (configuration, data, integrations, security, training).
- Establish an escalation path: Level 1 (help desk / super-users), Level 2 (project team), Level 3 (platform vendor / Qore.loq support).
- Triage incoming issues daily (twice daily in the first week). Categorize as: defect, training gap, data issue, or enhancement request.
- Track issue volume and resolution time daily. A declining trend indicates stabilization; a flat or increasing trend indicates unresolved systemic issues.
- At the end of hypercare (typically 2 weeks), conduct a formal transition to steady-state support. Hand over open issues, documentation, and monitoring to the operations team.
- **Watch out for**: Hypercare teams that fix issues but do not document them. Every fix made during hypercare must be documented as a configuration change, added to the knowledge base, and included in the next deployment package.
- **Output**: Hypercare daily log, issue trend report, and formal handover to operations.

## Decision Guide

### Cutover Strategy

| Factor | Big Bang | Phased by Module | Phased by Location | Parallel Run |
|--------|----------|------------------|--------------------|--------------|
| Complexity | High -- everything at once | Medium -- one module at a time | Medium -- one site at a time | High -- dual operation |
| Risk | Highest | Lower per phase | Lower per phase | Lowest |
| Duration | Short cutover window | Long total duration | Long total duration | Very long (1-2 periods) |
| Cost | Lower (one cutover) | Higher (multiple cutovers) | Higher (multiple cutovers) | Highest (double effort) |
| Integration complexity | Simple (one system) | Complex (old and new must coexist) | Complex (old and new must coexist) | Complex (dual reconciliation) |
| Best for | Small-medium implementations, tight timelines | Large implementations with independent modules | Multi-site orgs with regional autonomy | Financial / regulatory processes requiring proven accuracy |

### Rollback Decision

| Condition | Action |
|-----------|--------|
| Issue found before point-of-no-return, fix estimated > 2 hours | Rollback |
| Issue found before point-of-no-return, fix estimated < 30 minutes | Fix forward, extend window if needed |
| Issue found after point-of-no-return, critical | Fix forward with war room escalation |
| Issue found after point-of-no-return, non-critical | Document, fix in hypercare |
| Data corruption detected at any point | Immediately halt; assess scope before deciding |

### Feature Flag Rollout Stages

| Stage | Audience | Duration | Purpose |
|-------|----------|----------|---------|
| Internal only | Project team, IT staff | 1-3 days | Smoke testing in production |
| Pilot group | Selected super-users (5-10% of users) | 3-5 days | Real-world validation with experienced users |
| Controlled rollout | 25-50% of users | 3-5 days | Scale validation, performance monitoring |
| General availability | All users | Permanent | Full deployment, remove flag when stable |

## Common Patterns

### Weekend Cutover Window
Schedule the cutover over a weekend to minimize business disruption. Start Friday evening after business hours, execute data migration and configuration promotion overnight, run validation Saturday morning, allow business leads to verify Saturday afternoon, open for users Monday morning. Requires the entire project team to work the weekend -- plan for fatigue and assign shifts.

### Blue-Green Deployment
Maintain two identical production environments (Blue and Green). At any time, one is live (serving users) and one is idle (receiving the next deployment). Deploy to the idle environment, validate, then switch traffic from the live environment to the newly deployed one. If issues arise, switch traffic back in seconds. Requires infrastructure that supports instant traffic switching (load balancer reconfiguration or DNS swap).

### Canary Deployment
Deploy the new version to a small subset of production infrastructure (1-5% of servers or users). Monitor error rates and performance metrics for that subset. If metrics are healthy, gradually expand to 10%, 25%, 50%, 100%. If metrics degrade, route all traffic back to the old version. Works well with feature flags.

### Communication Notification Matrix

| Event | Audience | Channel | Timing | Owner |
|-------|----------|---------|--------|-------|
| Go-live date confirmed | All users | Email + intranet | 2 weeks before | Project sponsor |
| System unavailable for cutover | All users | Email + banner | 24 hours before | Project manager |
| Cutover in progress | Stakeholders | Slack/Teams war room | Real-time | Cutover commander |
| System available / go-live complete | All users | Email + intranet + banner | Immediately after | Project sponsor |
| Known issues and workarounds | Affected users | Email + knowledge base | Within 2 hours of discovery | Hypercare lead |

### Anti-Patterns to Avoid

- **Configuring directly in production**: Bypassing the deployment pipeline to "just fix this one thing" in prod. Leads to configuration drift, untested changes, and audit failures.
- **No cutover rehearsal**: Going live with a runbook that has never been executed end-to-end. Task durations are guesses, dependencies are assumptions, and the team discovers gaps at 2 AM during cutover.
- **Optimistic go/no-go**: Declaring "Go" when critical defects are open because "we'll fix them during hypercare." Hypercare is for unexpected issues, not known defects.
- **Understaffed hypercare**: Planning 2 weeks of hypercare but staffing it with 1 person. The first critical issue at 7 AM on a Monday will overwhelm them.
- **No point-of-no-return definition**: The team does not know when rollback stops being an option. When a problem occurs 4 hours into cutover, they waste time debating whether to roll back instead of acting.
- **Silent cutover**: Not communicating cutover status to users. Users arrive Monday morning to a new system with no warning, no training link, and no support contact.

## Checklist

- [ ] All environments provisioned (Dev, Test, Staging, Prod, Sandbox) with documented configuration
- [ ] Promotion path defined: Dev -> Test -> Staging -> Prod with approval gates
- [ ] Environment-specific settings documented (API endpoints, email routing, credentials)
- [ ] Configuration package format defined and versioned
- [ ] Deployment pipeline tested: export from source, import to target, post-deployment verification
- [ ] Rollback procedure documented and tested for each deployment step
- [ ] Cutover runbook created with task ID, owner, duration, dependencies, verification, and rollback
- [ ] Critical path identified; cutover window sized to accommodate critical path + buffer
- [ ] Point-of-no-return defined and communicated to the team
- [ ] Cutover rehearsal completed at least twice in staging
- [ ] Rehearsal durations fit within the cutover window
- [ ] Rollback procedure validated during at least one rehearsal
- [ ] Go/no-go criteria defined and agreed with all workstream leads
- [ ] Go/no-go meeting scheduled 24-48 hours before cutover
- [ ] Communication plan created with notification matrix (audience, channel, timing)
- [ ] Feature flags configured for progressive rollout (if applicable)
- [ ] Hypercare team staffed with coverage across all time zones and workstreams
- [ ] Escalation path defined: Level 1 -> Level 2 -> Level 3
- [ ] Hypercare daily triage cadence established
- [ ] Post-hypercare handover to operations planned with documentation and open issues

## Related

- [Testing & Validation](skills/testing-validation.md) -- testing is a prerequisite gate for the go/no-go decision
- [Data Migration](skills/data-migration.md) -- data migration tasks are a major component of the cutover runbook
- [Security & Roles](skills/security-roles.md) -- access provisioning is part of cutover
- [User Onboarding](skills/user-onboarding.md) -- training must be complete before go-live
- [Go-Live Checklist](templates/go-live-checklist.md) -- template for the go/no-go criteria checklist
- [Migration Runbook](templates/migration-runbook.md) -- template for the data migration portion of the cutover
- [Solution Architect](roles/solution-architect.md) -- the role that owns environment strategy and deployment architecture
