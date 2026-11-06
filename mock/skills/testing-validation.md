---
title: Testing & Validation
description: Quality assurance strategy and execution for enterprise applications -- from test planning and UAT through performance testing, data validation, and sign-off.
audience: both
category: skill
related:
  - skills/data-modeling.md
  - skills/workflow-automation.md
  - skills/deployment-golive.md
  - skills/security-roles.md
  - roles/qa-lead.md
  - templates/requirements-traceability.md
---

# Testing & Validation

## Purpose

Enterprise applications manage financial transactions, regulatory data, and business-critical processes. A defect in production can mean incorrect financial statements, compliance violations, or operational paralysis. This skill covers the full testing lifecycle: planning a test strategy, writing test cases from business processes, managing test data, executing tests across the pyramid, validating data integrity, tracking defects, and obtaining formal sign-off.

Use this skill when a builder needs to:
- Design a test strategy for an enterprise application build or configuration change
- Create UAT scripts from documented business process flows
- Generate and manage test data with referential integrity
- Execute regression, integration, or performance tests
- Define and enforce data validation rules
- Run a formal UAT cycle with business stakeholders and obtain sign-off

## Key Concepts

### The Enterprise Test Pyramid

The classic test pyramid applies to enterprise apps, but the layers have a different character than in pure software engineering.

```
         /  E2E / UAT  \          <- Fewest tests, highest cost, highest business confidence
        / Integration    \        <- Moderate count, validates cross-module flows
       / Unit / Config    \       <- Most tests, validates individual rules and fields
      /_____________________\
```

- **Unit / Configuration tests**: Validate individual building blocks -- a validation rule fires correctly, a calculated field produces the right value, a workflow transition enforces the right condition. These are fast, cheap, and should cover every configured rule. In Qore.loq, these are often testable by saving a record with specific field values and checking the outcome.
- **Integration tests**: Validate that modules work together -- creating a sales order correctly reduces inventory, triggers a pick list, and generates an invoice. These test the handoffs between entities and workflows.
- **End-to-end (E2E) / UAT tests**: Simulate a complete business process from start to finish, performed by or validated with actual business users. A procure-to-pay test starts with a purchase requisition and ends with a payment and GL posting.

### UAT Script Structure

A UAT script is a step-by-step instruction set that a business user follows to validate a process. Each script contains:

- **Preconditions**: What must exist before the test starts (e.g., a vendor record, a purchase order in "Approved" status).
- **Test steps**: Numbered actions the tester performs (navigate to screen, enter value, click button).
- **Expected results**: What should happen after each step or group of steps.
- **Actual results**: What the tester observed (filled in during execution).
- **Pass/Fail**: Determination for each step.
- **Defect reference**: Link to the defect ticket if the step fails.

### Acceptance Criteria: Given/When/Then

Enterprise acceptance criteria use the Given/When/Then format to create unambiguous, testable conditions:

- **Given** [a precondition or context] -- describes the starting state
- **When** [an action occurs] -- describes the trigger
- **Then** [an expected outcome] -- describes the verifiable result

Example:
- **Given** a purchase order with a total exceeding $10,000
- **When** the requestor submits the PO for approval
- **Then** the system routes the PO to the department VP for approval (not the manager)

This format works because it is simultaneously readable by business stakeholders and executable as a test case.

### Test Data Management

- **Referential integrity in test sets**: Test data must respect foreign key relationships. You cannot create a test invoice without a valid customer, product, and GL account. Test data generation must follow the entity dependency graph: master data first, then transactional data.
- **Data anonymization**: When copying production data for testing, PII must be anonymized. Techniques include character substitution (replace names with random names), value shuffling (reassign SSNs across records so no record has its real SSN), and format-preserving encryption (encrypted value has the same data type and length as the original).
- **Synthetic data generation**: Creating test data from scratch using rules. Define value distributions (80% of orders are domestic, 20% international), edge cases (zero-quantity lines, maximum field lengths), and realistic volumes. Synthetic data avoids PII risk entirely.
- **Test data refresh**: Automated process to reset the test environment to a known baseline state before each test cycle. Without this, tests become unreliable because prior test runs leave residual data.

### Data Validation Rules

- **Field-level validation**: Constraints on a single field -- required, data type, min/max length, regex pattern, enumerated values. Example: invoice amount must be positive.
- **Cross-field validation**: Constraints that span multiple fields on the same record. Example: if payment terms = "Prepaid" then payment date must be <= invoice date.
- **Cross-entity validation**: Constraints that span multiple records or entities. Example: total of invoice line amounts must equal the invoice header total. Shipped quantity must not exceed ordered quantity.
- **Temporal validation**: Constraints involving time. Example: contract end date must be after contract start date. An employee's termination date cannot be before their hire date. A journal entry date must fall within an open fiscal period.
- **Referential validation**: Ensuring foreign key references point to valid, active records. Example: the GL account on a journal entry must exist and must not be marked as "Inactive."

### Defect Lifecycle

```
New -> Assigned -> In Progress -> Fixed -> Ready for Retest -> Retest Passed -> Closed
                                       -> Retest Failed -> Reopened -> In Progress
                                -> Deferred (with justification and target release)
                                -> Rejected (not a defect / works as designed)
```

- **Severity**: Critical (system down, data corruption), High (major function broken, no workaround), Medium (function impaired, workaround exists), Low (cosmetic, minor inconvenience).
- **Priority**: Determines fix order. A low-severity defect can be high-priority if it affects a go-live blocker process. Severity is objective (impact); priority is subjective (business urgency).

### Performance Testing Types

| Type | What It Tests | How It Works |
|------|--------------|--------------|
| **Load test** | System behavior under expected peak load | Simulate the anticipated number of concurrent users performing typical operations |
| **Stress test** | System behavior beyond expected limits | Gradually increase load until the system fails; identify the breaking point and failure mode |
| **Soak test** | System stability over extended periods | Run at moderate load for 12-72 hours; detect memory leaks, connection pool exhaustion, log file growth |
| **Spike test** | System response to sudden load surges | Instantly jump from low to high load; validate auto-scaling and recovery behavior |

## Workflow

### 1. Design the Test Strategy

- Define the scope: which modules, processes, and integrations are in scope for this test cycle.
- Choose the test levels: unit/config, integration, E2E/UAT, performance. Not every change requires all levels. A field-level validation change needs unit tests and regression; a new end-to-end process needs all levels.
- Identify the test environments needed and their data requirements.
- Define entry criteria (what must be true before testing begins -- e.g., all configurations deployed to the test environment) and exit criteria (what must be true before testing is considered complete -- e.g., zero critical defects, 95% of test cases passed).
- Assign roles: who writes test cases, who executes, who manages defects, who signs off.
- **Watch out for**: Skipping integration tests. Unit tests pass but the handoff between modules fails. Budget time for integration testing even when schedules are tight.
- **Output**: Test strategy document with scope, levels, environments, entry/exit criteria, roles, and schedule.

### 2. Create Test Cases

- Derive test cases from documented business process flows. Each process step becomes one or more test steps.
- For each process, create the "happy path" test case first (normal flow, valid data, expected outcome).
- Then create negative test cases: invalid inputs, missing required fields, boundary values, unauthorized access attempts.
- Create edge case tests: maximum field lengths, special characters, concurrent edits, date boundaries (month-end, year-end, leap year).
- Write acceptance criteria in Given/When/Then format for each test case.
- Link each test case to the originating requirement using a Requirements Traceability Matrix (RTM).
- **Watch out for**: Writing test cases that only test the happy path. Enterprise defects cluster at boundaries, exceptions, and edge cases. Allocate at least 40% of test cases to negative and edge scenarios.
- **Output**: Test case repository linked to requirements via RTM.

### 3. Prepare Test Data

- Map the entity dependency graph: which master data must exist before transactional test data can be created.
- Create master data first: chart of accounts, customers, vendors, products, employees, organizational hierarchy.
- Create transactional data for specific test scenarios: open POs, partially shipped orders, aged invoices.
- For anonymized production data: run the anonymization pipeline and validate that referential integrity is preserved post-anonymization.
- For synthetic data: define generation rules, run the generator, validate output against schema constraints.
- Document the test data set: what exists, what state it is in, and which test cases use which data.
- Build a data refresh script that can reset the test environment to baseline in under 30 minutes.
- **Watch out for**: Test data that drifts between test cycles. If tester A modifies data that tester B depends on, tests become unreliable. Use dedicated data sets per tester or implement refresh between runs.
- **Output**: Documented test data set with refresh scripts.

### 4. Execute Tests

- Execute unit/configuration tests first. Fix and retest any failures before proceeding.
- Execute integration tests. Document the sequence of operations across modules.
- Execute UAT with business users. Provide the UAT scripts, test data credentials, and a defect reporting mechanism.
- Log defects immediately with steps to reproduce, expected result, actual result, screenshots, and severity.
- Track test execution progress daily: tests planned, executed, passed, failed, blocked.
- **Watch out for**: "Blocked" test cases that accumulate. A blocked test is one that cannot run because of an environment issue or dependency. Resolve blockers daily or they compound.
- **Output**: Test execution report (pass/fail counts by test level, open defect summary).

### 5. Manage Defects

- Triage defects daily with the development and business team. Assign severity, priority, and owner.
- Fix defects in priority order. Each fix requires a retest of the original failing test case AND a regression run of related test cases.
- Track defect metrics: discovery rate (new defects per day), closure rate (defects fixed per day), open defect aging, defect leakage (defects found in a later test phase that should have been caught earlier).
- Manage deferred defects: document the business justification for deferral, the workaround, and the target release for the fix.
- **Watch out for**: Defect ping-pong (developer marks as fixed, tester reopens, repeat). Root cause is usually unclear acceptance criteria or insufficient fix verification. Require developers to include evidence of fix in the resolution notes.
- **Output**: Defect log with status, trends, and deferral justifications.

### 6. Execute Performance Tests

- Define performance baselines: target response time for key transactions (e.g., invoice creation < 2 seconds), target throughput (e.g., 500 concurrent users), target batch job duration (e.g., month-end close < 4 hours).
- Run a load test at expected peak concurrency. Measure response times, throughput, error rates, and resource utilization (CPU, memory, database connections).
- Run a stress test to find the breaking point. Document the failure mode (timeouts, errors, crashes) and the load level at which it occurs.
- Run a soak test for 24+ hours at 70% of peak load. Monitor for memory leaks, connection pool exhaustion, and performance degradation over time.
- **Watch out for**: Performance tests run against a test environment with different hardware than production. Results are directional, not absolute. Scale findings proportionally or test against a production-equivalent environment.
- **Output**: Performance test report with baselines, results, identified bottlenecks, and remediation recommendations.

### 7. Obtain Sign-Off

- Compile the test summary report: total test cases, pass rate by level, open defects by severity, deferred defects with justifications, performance test results.
- Review exit criteria: are all conditions met? If not, document the exceptions and the risk acceptance.
- Present the summary to business stakeholders and the project sponsor.
- Obtain formal sign-off (written approval) from the designated business owner for each module.
- Archive test artifacts (test cases, execution logs, defect reports, sign-off documents) for audit trail.
- **Watch out for**: Pressure to sign off with critical defects open. The sign-off document should explicitly list any known issues and their workarounds. Never hide open defects to get sign-off faster.
- **Output**: Signed test completion report and archived artifacts.

## Decision Guide

### Choosing Test Levels for a Change

| Change Type | Unit/Config | Integration | E2E/UAT | Performance |
|-------------|-------------|-------------|---------|-------------|
| New validation rule on a field | Required | Not needed | Not needed | Not needed |
| New workflow (single module) | Required | Recommended | Required | Not needed |
| New cross-module process | Required | Required | Required | Recommended |
| Data model change (add entity) | Required | Required | Required | Required if high-volume entity |
| Security role change | Required | Required | Recommended | Not needed |
| Performance fix | Not needed | Not needed | Not needed | Required |
| Major release / go-live | Required | Required | Required | Required |

### Test Data Strategy

| Factor | Anonymized Production Data | Synthetic Data |
|--------|---------------------------|----------------|
| Realism | High -- mirrors real distributions | Medium -- only as realistic as the rules |
| PII risk | Low after anonymization, but risk of incomplete masking | None |
| Volume | Matches production scale | Configurable |
| Edge case coverage | Only if edge cases exist in production | Controllable -- can generate specific edge cases |
| Setup effort | Medium (anonymization pipeline) | Medium-High (rule definition) |
| Best for | UAT, performance testing | Unit testing, integration testing, early development |

### Defect Severity vs. Action

| Severity | Go-Live Impact | Required Action |
|----------|---------------|-----------------|
| Critical | Blocks go-live | Must fix before go-live; no exceptions |
| High | Blocks go-live unless workaround exists | Fix or document workaround with business approval |
| Medium | Does not block go-live | Defer with documented workaround and fix target date |
| Low | Does not block go-live | Defer to post-go-live backlog |

## Common Patterns

### Regression Suite Design
Maintain a curated set of test cases that cover the most critical business processes and the most defect-prone areas. The regression suite should be executable in 2-4 hours. Run it after every significant change. Automate where possible -- if Qore.loq supports API-driven operations, script the regression suite to run via API calls with assertion checks.

### Boundary Value Testing
For every numeric field, test: minimum valid value, minimum - 1, maximum valid value, maximum + 1, zero, negative (if applicable), and the highest precision the field allows (e.g., 999,999,999.99 for a 12-digit currency field). For date fields, test: today, yesterday, far future, the first and last day of a month, Feb 28/29, and year boundaries.

### Cross-Module Integration Test Pattern
Follow the business process across modules and validate the handoff at each boundary:
1. Create a master data record in Module A.
2. Reference it in a transaction in Module B.
3. Verify that the transaction in Module B updates data in Module C (e.g., inventory, GL).
4. Validate totals, statuses, and audit trail entries across all affected modules.

### Parallel Testing
Run the same transactions in both the old system and the new system. Compare outputs. This is expensive but provides the highest confidence for financial processes where accuracy is non-negotiable. Used primarily during migration go-live.

### Smoke Test Suite
A minimal set of 10-20 test cases that validate basic system functionality: login, create a record, run a report, execute a workflow, process a transaction. Run smoke tests immediately after every deployment to verify the environment is functional before starting deeper testing.

### Anti-Patterns to Avoid

- **Testing in production without a safety net**: Running untested changes in production with no rollback plan. Even "small" configuration changes can have cascading effects.
- **No test data management**: Testers creating ad-hoc data in a shared environment, stepping on each other's test cases, and producing unreliable results.
- **UAT as the only test level**: Skipping unit and integration tests and relying entirely on business users to find defects. This is slow, expensive, and misses technical edge cases.
- **Undocumented test cases**: Tests that exist only in a tester's head. When the tester is unavailable, the test cannot be reproduced or rerun.
- **Sign-off under pressure**: Obtaining sign-off before exit criteria are met. This shifts risk to production and erodes trust with business stakeholders.
- **Ignoring non-functional requirements**: Testing only functionality while ignoring performance, security, and usability. Users experience slow response times and access control gaps in production.

## Checklist

- [ ] Test strategy document created with scope, levels, entry/exit criteria, and schedule
- [ ] Test cases derived from documented business process flows (not invented from scratch)
- [ ] Happy path, negative, and edge case scenarios covered for each process
- [ ] Acceptance criteria written in Given/When/Then format
- [ ] Requirements Traceability Matrix (RTM) links every requirement to at least one test case
- [ ] Test data set documented with entity dependencies and refresh scripts
- [ ] PII anonymized or synthetic data used (never raw production PII in test environments)
- [ ] Test data refresh can reset the environment to baseline in under 30 minutes
- [ ] Unit/configuration tests executed and passed before integration testing begins
- [ ] Integration tests validate cross-module handoffs with correct data propagation
- [ ] UAT scripts provided to business users with preconditions, steps, and expected results
- [ ] Defect logging includes steps to reproduce, expected vs actual results, and screenshots
- [ ] Defects triaged daily with severity, priority, and owner assigned
- [ ] Regression suite curated and runnable in under 4 hours
- [ ] Performance baselines defined for key transactions and batch jobs
- [ ] Load test executed at expected peak concurrency
- [ ] Soak test executed for 24+ hours to detect memory leaks and degradation
- [ ] All critical and high-severity defects resolved or have approved workarounds
- [ ] Deferred defects documented with business justification and target fix date
- [ ] Formal sign-off obtained from designated business owners per module
- [ ] Test artifacts archived for audit trail

## Related

- [Deployment & Go-Live](skills/deployment-golive.md) -- testing is a prerequisite for go-live approval
- [Data Modeling](skills/data-modeling.md) -- validation rules originate from the data model
- [Workflow Automation](skills/workflow-automation.md) -- workflow logic must be tested across state transitions
- [Security & Roles](skills/security-roles.md) -- security testing validates role-based access controls
- [QA Lead](roles/qa-lead.md) -- the role persona responsible for test strategy and execution
- [Requirements Traceability](templates/requirements-traceability.md) -- template for linking requirements to test cases
