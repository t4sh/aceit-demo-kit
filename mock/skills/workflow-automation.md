---
title: Workflow Automation
description: Design and implement business process automation in Qore.loq -- use when building approval chains, state machines, scheduled jobs, notification rules, SLA enforcement, and business rule engines.
audience: both
category: skill
related:
  - skills/data-modeling.md
  - skills/security-roles.md
  - skills/integrations.md
---

# Workflow Automation

## Purpose

Workflow automation encodes business processes into repeatable, enforceable, auditable sequences of steps. Without it, enterprise operations depend on tribal knowledge, email chains, and manual handoffs that break under scale.

Builders need this skill when:

- A business process involves multiple people, roles, or departments (approvals, reviews, handoffs)
- Records move through a defined lifecycle with rules governing transitions (Draft -> Submitted -> Approved -> Closed)
- Actions must happen automatically when conditions are met (send a notification, update a field, create a child record)
- The organization must enforce compliance timelines (SLAs, escalation deadlines)
- Business rules are complex enough that hard-coding them in application logic creates maintenance nightmares

The goal is to move process logic out of people's heads and email threads into a declarative, version-controlled, auditable automation layer.

## Key Concepts

### State Machines

A **state machine** defines the lifecycle of a business record as a set of **states** and **transitions**.

- **State**: A named stage in the record's lifecycle. Examples: `Draft`, `Pending Approval`, `Approved`, `Rejected`, `Cancelled`, `Closed`.
- **Transition**: A movement from one state to another. Each transition has a **trigger** (what initiates it), **guard conditions** (what must be true for the transition to proceed), and **actions** (what happens when the transition completes).
- **Terminal state**: A state with no outgoing transitions. The record's lifecycle ends here. Examples: `Closed`, `Cancelled`, `Archived`.

Design principles for state machines:

- Every record starts in exactly one **initial state** (typically `Draft` or `New`).
- Every state must have at least one outgoing transition (except terminal states).
- Avoid "state explosion" -- if you have more than 10-12 states, you may be modeling two processes in one. Split them.
- Name states as nouns or adjective phrases (`Pending Approval`), not verbs (`Approving`). States represent a condition, not an action.

**Example -- Purchase Order Lifecycle**:

```
Draft -> Submitted -> Pending Approval -> Approved -> Ordered -> Received -> Closed
                   \-> Rejected -> Draft (revision cycle)
                   \-> Cancelled
```

### Trigger Types

Triggers define what initiates a workflow action or state transition.

In Qore.loq, workflows are called **ProtoAgents**. They are built in a visual node-based editor with 40+ node types.

| Trigger Type (ProtoAgent Node) | When It Fires | Use Case |
|---|---|---|
| **`appEventTrigger`** (Record Create/Update/Delete) | A record is created, updated, or deleted in a table | Auto-assign owner, recalculate totals, cascade status changes |
| **`cron`** | A cron schedule fires (daily, weekly, at a fixed time) | Generate recurring invoices, run SLA checks, send digest emails |
| **`manual`** | A user clicks a custom action button on a record | "Submit for Approval", "Escalate", "Override" |
| **`webhook`** | An external system calls the ProtoAgent's webhook URL | Integration-triggered workflows (payment received, shipment updated) |
| **Timer (SLA node)** | A duration elapses since a reference event | Escalate if not approved within 48 hours |

ProtoAgent action nodes include:
- **`createRecord` / `updateRecord` / `deleteRecord`**: CRUD operations on any table in the app
- **`httpRequest`**: Call external REST APIs with configurable auth, headers, and body
- **`emailSend`**: Send templated emails with dynamic field references
- **`code.executor`**: Run JavaScript or Python for complex transformation logic
- **`if` / `switch`**: Conditional branching based on record data
- **`loop`**: Iterate over arrays or record sets
- **`set`**: Transform and assign variables
- **Database nodes** (`postgres`, `mysql`, `mongodb`): Direct database operations for advanced integrations

Each trigger node can have **filter conditions** that narrow when it fires (e.g., "only fire when `amount` > 10000"). Workflows are managed via the API at `/v1/auto-builder/workflows`.

### Approval Chains

Approval workflows determine who must approve a record and in what order.

**Sequential approval**: Approvers are arranged in order. Approver 2 sees the request only after Approver 1 has approved.

**Parallel approval**: Multiple approvers are notified simultaneously. The request advances when all (or a quorum) approve.

**Conditional approval**: The approval path depends on the record's data. Example: Purchases under $5,000 need manager approval only; $5,000-$50,000 need manager + director; above $50,000 need manager + director + VP.

**Hierarchical approval**: The approver is determined by the org chart. "Approve by the submitter's direct manager, then their manager's manager."

**Delegation**: An approver can delegate their approval authority to another user, either permanently (role-based) or temporarily (out-of-office).

Approval chain design in Qore.loq:

1. Define the **approval matrix** -- a table mapping conditions (amount thresholds, department, document type) to required approver roles.
2. Build the approval steps in the Workflow Builder, referencing the matrix.
3. Configure delegation rules in the Security & Roles module.
4. Set up escalation rules (what happens if an approver does not act within the SLA).

### Notification Strategies

Notifications inform users and systems about workflow events.

| Channel | When to Use | Considerations |
|---|---|---|
| **In-app notification** | Default for all workflow events | Low cost, requires user to be logged in. Badge counts drive engagement. |
| **Email** | Approval requests, SLA warnings, status changes | Use sparingly to avoid notification fatigue. Include deep links back to the record. |
| **Webhook** | External systems need to react to events | For integration scenarios. Include idempotency keys. |
| **SMS** | Critical/time-sensitive alerts (SLA breach, system outage) | Highest urgency. Reserve for true emergencies. Requires opt-in. |
| **Push notification** | Mobile users need timely alerts | Requires mobile app. Good for field workers. |

Notification design rules:

- Every notification must answer: **Who** needs to know, **what** happened, **why** it matters, and **what action** to take.
- Include a direct link to the relevant record.
- Batch low-priority notifications into digests (daily or hourly).
- Always provide an unsubscribe/preference mechanism.
- Log all notifications sent for audit purposes.

### Escalation Rules

An escalation triggers when a workflow step is not completed within its SLA.

Escalation levels:

1. **Reminder**: Re-notify the current assignee. "Your approval for PO-2024-0042 is overdue."
2. **Reassign**: Move the task to a backup approver or the assignee's manager.
3. **Auto-action**: Automatically approve, reject, or route based on business rules. Use with caution -- auto-approval should require explicit business sign-off during design.
4. **Alert**: Notify a supervisor or compliance team that SLA has been breached.

Escalation configuration in Qore.loq:

- Define the SLA duration for each workflow step (e.g., "Approval must occur within 48 business hours").
- Set escalation tiers with increasing severity.
- Use business calendars (excluding weekends, holidays) for SLA calculations.
- Log all escalation events for compliance reporting.

### SLA Timers

SLA timers track elapsed time against a target for workflow steps.

Key concepts:

- **Start event**: When the timer begins (e.g., when the record enters "Pending Approval" state).
- **Stop event**: When the timer stops (e.g., when the record leaves "Pending Approval").
- **Pause conditions**: Some SLAs pause when waiting on external input (e.g., "waiting for vendor response" pauses the internal approval SLA).
- **Business hours**: SLA timers should calculate against a business calendar, not wall-clock time. Configure calendars per region/timezone in Qore.loq.
- **Measurement**: Track actual duration vs target. Surface in dashboards. Calculate compliance rates.

### Business Rule Engine

A business rule engine evaluates conditions and executes actions without requiring code changes.

Rule structure:

```
WHEN [conditions are met]
THEN [execute actions]
```

Rule types in Qore.loq:

- **Validation rules**: Prevent invalid data. "An invoice cannot be submitted if total = 0."
- **Calculation rules**: Derive field values. "Line total = quantity * unit price * (1 - discount)."
- **Assignment rules**: Set field values based on conditions. "If region = EMEA, assign to EMEA support queue."
- **Routing rules**: Determine the next step in a workflow. "If priority = Critical, skip Tier 1 and go directly to Tier 2."

Rule evaluation order matters. Qore.loq evaluates rules in priority order within each category. Define explicit priorities to avoid ambiguity.

## Workflow

### 1. Map the Current Process

- Interview process owners to document the as-is process.
- Identify all roles involved, decision points, handoffs, and exceptions.
- Document the "happy path" first, then map edge cases and exception handling.
- **Tool**: Qore.loq's Process Mapper or external tools (BPMN diagrams in Visio, Miro).
- **Watch out for**: Undocumented exception paths. Ask "What happens when things go wrong?" for every step.
- **Output**: Process flow diagram with roles, decision points, and exception paths.

### 2. Design the State Machine

- Identify all states the record passes through.
- Define valid transitions between states.
- For each transition, specify: trigger, guard conditions, and side-effect actions.
- Identify terminal states.
- **Tool**: Qore.loq's Workflow Builder -- State Machine view.
- **Watch out for**: States that are really sub-processes. If a state has internal steps, it may need its own sub-workflow.
- **Output**: State machine diagram configured in Qore.loq.

### 3. Configure Approval Logic

- Build the approval matrix (conditions -> approver roles/users).
- Decide sequential vs parallel vs conditional for each approval stage.
- Configure delegation rules.
- Set SLA targets for each approval step.
- Define escalation tiers.
- **Tool**: Qore.loq's Approval Chain Builder.
- **Watch out for**: Approval loops. Ensure rejected records can be revised and re-submitted without getting stuck. Limit the number of revision cycles.
- **Output**: Approval chain configuration with SLAs and escalation rules.

### 4. Define Automation Rules

- Identify all actions that should happen automatically (field updates, record creation, notifications, calculations).
- Write each as a rule: WHEN [trigger + conditions] THEN [actions].
- Set rule priorities to handle overlapping conditions.
- **Tool**: Qore.loq's Rule Builder.
- **Watch out for**: Rule conflicts (two rules trying to set the same field to different values). The priority system resolves this, but log conflicts for review.
- **Output**: Rule definitions in Qore.loq.

### 5. Configure Notifications

- Map each workflow event to notification recipients and channels.
- Write notification templates with dynamic field references (e.g., "PO {{po_number}} requires your approval").
- Configure digest vs real-time delivery.
- Set up notification preferences (allow users to opt out of non-critical notifications).
- **Tool**: Qore.loq's Notification Builder.
- **Watch out for**: Over-notifying. If a user receives more than 5 notifications per hour from a single workflow, consolidate into a digest.
- **Output**: Notification configuration with templates.

### 6. Test the Workflow

- Create test records and walk them through every path (happy path, rejection, escalation, edge cases).
- Verify SLA timers start, pause, and stop correctly.
- Verify notifications are sent to correct recipients with correct content.
- Test delegation scenarios.
- Test concurrent approvals (two approvers acting at the same time).
- **Tool**: Qore.loq's ProtoAgent test mode -- execute workflows with test data and inspect node-by-node execution logs via the Workflow IDE. Each execution produces a full trace with input/output per node, timing, and console output.
- **Watch out for**: Testing only the happy path. Ensure rejected, cancelled, and escalated paths all work.
- **Output**: Test results documented. Issues resolved.

### 7. Deploy and Monitor

- Enable the workflow in production.
- Monitor SLA compliance dashboards.
- Review escalation frequency -- high escalation rates indicate SLA targets are too tight or the process has bottlenecks.
- Collect feedback from users after the first week.
- **Tool**: Qore.loq's Workflow Analytics dashboard (`/v1/auto-builder/analytics`) -- shows execution trends, failure rates, performance metrics, and identifies failing workflows.
- **Watch out for**: Workflows that work in testing but fail in production due to data volume, concurrent users, or timezone differences.
- **Output**: Production workflow with monitoring in place.

## Decision Guide

### Sequential vs Parallel Approval

| Factor | Sequential | Parallel |
|---|---|---|
| Approvers need to see previous approvers' decisions | Yes -- use sequential | No |
| Speed matters most | No | Yes -- parallel is faster |
| Each approver reviews a different aspect | No | Yes (e.g., finance checks budget, legal checks terms) |
| Approval order is legally/compliance-required | Yes -- use sequential | No |
| Quorum-based (majority rules) | Not applicable | Yes -- parallel with quorum threshold |

### When to Use a Business Rule vs Custom Code

| Factor | Business Rule Engine | Custom Code |
|---|---|---|
| Logic is condition-action (IF X THEN Y) | Use rules | Overkill |
| Logic involves complex algorithms or math | Too complex for rules | Use code |
| Business users need to modify the logic | Use rules (self-service) | Requires developer |
| Logic needs to call external APIs | Not supported in rules | Use code with API calls |
| Auditability is critical | Rules are logged automatically | Code changes need version control |
| Performance-critical (millions of records) | Depends on rule engine | Code can be optimized |

### Synchronous vs Asynchronous Workflow Actions

| Factor | Synchronous | Asynchronous |
|---|---|---|
| User needs immediate feedback | Yes | No |
| Action takes < 2 seconds | Yes | Not necessary |
| Action calls external system | Risky (external system may be slow/down) | Yes -- use async with retry |
| Action can fail without blocking the user | No | Yes |
| Action is part of a transaction | Yes | No (use eventual consistency) |

## Common Patterns

### Purchase Order Approval

- States: Draft -> Submitted -> Pending Manager Approval -> Pending Finance Approval -> Approved -> Ordered -> Received -> Closed
- Conditional routing: Amount < $5K skips Finance Approval. Amount > $50K adds VP Approval.
- SLA: Manager must approve within 24 business hours. Finance within 48 business hours.
- Escalation: Reminder at 75% of SLA. Reassign to backup at 100%. Alert director at 150%.
- Notifications: Email to approver on submission. In-app badge. Email to submitter on approval/rejection with comments.

### Employee Onboarding

- Trigger: New Employee record created with `status = Hired`.
- Parallel tasks auto-generated: IT provisions laptop (assigned to IT queue), HR prepares benefits enrollment (assigned to HR queue), Manager creates 30-60-90 day plan (assigned to hiring manager), Facilities assigns desk/badge (assigned to Facilities queue).
- Each task has its own SLA and escalation.
- Master workflow tracks overall onboarding completion. Status moves to "Onboarding Complete" when all tasks are done.
- Dashboard shows onboarding pipeline: how many employees are in progress, how many tasks are overdue.

### Invoice Processing (Three-Way Match)

- Invoice received (manual entry or OCR/integration).
- System auto-matches invoice to Purchase Order and Goods Receipt.
- Three-way match: PO amount vs Invoice amount vs Received quantity. If all match within tolerance (e.g., 2%), auto-approve.
- If mismatch: Route to AP clerk for review. Clerk can adjust, dispute, or approve with exception.
- Approved invoices auto-schedule for payment based on payment terms.
- SLA: Invoice must be processed within 5 business days of receipt (drives early payment discounts).

### Recurring Scheduled Workflows

- Monthly close: On the 1st business day of each month, trigger a workflow that locks the prior period, runs validation checks, generates accrual entries, and notifies the controller.
- Weekly digest: Every Friday at 5pm, send a summary email to each department head with their open approvals, overdue items, and upcoming deadlines.
- Data quality sweep: Daily at 2am, run validation rules across all Customer records and flag those with missing required fields for data steward review.

### Anti-Patterns to Avoid

- **Mega-Workflow**: One workflow that handles the entire lifecycle of a complex process. Split into sub-workflows connected by events. If your workflow diagram does not fit on one screen, it is too large.
- **Email-as-Workflow**: Using email notifications as the primary mechanism for work routing. Email has no state, no SLA, no audit trail. Use in-app task queues instead.
- **Hidden Logic**: Business rules embedded in UI code or API handlers instead of the rule engine. These are invisible, untestable, and unmaintainable.
- **Over-Automation**: Automating exception handling that should involve human judgment. Not every edge case needs a rule. Some cases should route to a human queue with context.
- **Notification Storm**: Triggering a notification on every field change. Aggregate changes and send a single notification per business event.
- **Missing Rollback**: Workflows that execute side effects (create records, send emails, call APIs) without considering what happens if a later step fails. Design for compensation/undo actions.

## Checklist

- [ ] Current process documented (as-is) with all roles and exception paths
- [ ] State machine designed with all states, transitions, guards, and actions
- [ ] Initial state and terminal states identified
- [ ] No orphan states (states with no incoming transitions except initial)
- [ ] Approval matrix defined (conditions -> approver roles)
- [ ] Sequential vs parallel vs conditional approval decided per stage
- [ ] Delegation rules configured
- [ ] SLA targets set for each workflow step with business calendar
- [ ] Escalation tiers defined (reminder, reassign, auto-action, alert)
- [ ] Business rules written as declarative WHEN-THEN rules with priorities
- [ ] Notifications configured with appropriate channels and templates
- [ ] Digest/batching set up for high-frequency events
- [ ] All workflow paths tested (happy path, rejection, escalation, timeout, concurrent)
- [ ] Workflow monitoring dashboard configured
- [ ] Rollback/compensation actions defined for side effects
- [ ] Workflow versioning strategy in place (what happens to in-flight records when the workflow changes)

## Related

- [Data Modeling](data-modeling.md) -- the entities and fields that workflows operate on
- [Security & Roles](security-roles.md) -- who can trigger, approve, and override workflow steps
- [Integrations](integrations.md) -- connecting workflows to external systems via webhooks and API triggers
