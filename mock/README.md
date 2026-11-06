---
title: SDStack
description: The enterprise app builder's skill stack for Qore.loq — roles, skills, domains, and templates for building production-grade SaaS applications.
audience: both
category: index
---

# SDStack

**The Enterprise App Builder's Skill Stack for Qore.loq**

SDStack is a structured collection of skills, role personas, domain knowledge, and reusable templates for anyone using [Qore.loq](https://qore.loq) to build enterprise SaaS applications. Every file in this stack serves two purposes: it's a reference document a human can read to understand best practices, and it's a structured skill definition an AI agent can consume to assist with real work.

## Who This Is For

- **Solo builders** shipping enterprise apps end-to-end with Qore.loq
- **Small teams and agencies** building enterprise apps for clients
- **Enterprise IT teams** building internal applications for their organizations

## How SDStack Is Organized

### Roles (`roles/`)
Invocable personas. When you need to think like a specific expert, activate a role. Each role file defines the persona's mindset, responsibilities, decision frameworks, and the kinds of questions they ask. An agent can adopt a role to provide domain-specific guidance.

| Role | When to Invoke |
|------|---------------|
| [Solution Architect](roles/solution-architect.md) | Designing system structure, choosing integration patterns, making technology decisions |
| [Requirements Analyst](roles/requirements-analyst.md) | Gathering features, running discovery, interviewing stakeholders, writing specs |
| [Data Engineer](roles/data-engineer.md) | Modeling data, cleansing datasets, building transformation pipelines, enforcing quality |
| [Migration Architect](roles/migration-architect.md) | Moving data from legacy systems, planning ETL, executing cutovers |
| [Compliance Analyst](roles/compliance-analyst.md) | Ensuring SOX/GDPR/HIPAA compliance, configuring audit trails, reviewing SoD |
| [QA Lead](roles/qa-lead.md) | Designing test strategy, writing UAT scripts, running regression and performance tests |

### Skills (`skills/`)
Builder capabilities — the things you DO with Qore.loq. Each skill file walks through the complete workflow, decision points, common patterns, and pitfalls. Use these when you're hands-on building.

| Skill | What It Covers |
|-------|---------------|
| [Data Modeling](skills/data-modeling.md) | Schema design, entity relationships, field types, validation rules, normalization |
| [Workflow Automation](skills/workflow-automation.md) | Business rules, approval chains, triggers, notifications, state machines |
| [Integrations](skills/integrations.md) | REST/SOAP APIs, webhooks, EDI, iPaaS, middleware, real-time vs batch |
| [Data Migration](skills/data-migration.md) | ETL pipelines, source profiling, mapping, cleansing, cutover execution |
| [Security & Roles](skills/security-roles.md) | RBAC, row-level security, field-level access, SoD, audit logging |
| [Reports & Dashboards](skills/reports-dashboards.md) | KPI design, scheduled reports, embedded BI, drill-downs, data visualization |
| [Testing & Validation](skills/testing-validation.md) | UAT frameworks, regression suites, load testing, data validation rules |
| [Deployment & Go-Live](skills/deployment-golive.md) | Staging environments, cutover runbooks, rollback plans, go/no-go gates |
| [User Onboarding](skills/user-onboarding.md) | Training content, in-app walkthroughs, role-based guides, adoption tracking |
| [Performance Optimization](skills/performance-optimization.md) | Query tuning, caching, batch job scheduling, indexing, scaling strategies |

### Domains (`domains/`)
Enterprise verticals — the industries and functions you're building FOR. Each domain file covers the key entities, business processes, regulatory requirements, and common configuration patterns specific to that vertical.

| Domain | What It Covers |
|--------|---------------|
| [Finance & Accounting](domains/finance-accounting.md) | GL, AP/AR, fixed assets, budgeting, consolidation, revenue recognition |
| [Human Resources](domains/human-resources.md) | Core HR, payroll, benefits, talent management, workforce planning |
| [Supply Chain](domains/supply-chain.md) | Procurement, inventory, warehousing, logistics, MRP, demand planning |
| [Sales & CRM](domains/sales-crm.md) | Lead-to-cash, pipeline management, quoting, contracts, renewals |
| [Project Operations](domains/project-operations.md) | PSA, resource management, time/expense tracking, project billing |
| [Customer Support](domains/customer-support.md) | Ticketing, SLA management, knowledge base, escalation, CSAT |

### Templates (`templates/`)
Reusable starter documents for common enterprise delivery artifacts. Each template includes instructions, example content, and guidance on when and how to use it.

| Template | What It Is |
|----------|-----------|
| [Fit-Gap Matrix](templates/fit-gap-matrix.md) | Requirements vs capabilities scoring with effort estimates |
| [Migration Runbook](templates/migration-runbook.md) | Step-by-step cutover checklist with rollback procedures |
| [Requirements Traceability](templates/requirements-traceability.md) | RTM linking requirements to configuration to test cases |
| [Go-Live Checklist](templates/go-live-checklist.md) | Go/no-go decision criteria across all workstreams |

## How to Use SDStack

**As a human:** Browse the index.html or this README. Read the files relevant to your current work. Use the checklists and decision guides as working aids.

**As an agent:** Load the relevant skill/role/domain files as context. Follow the workflows step-by-step. Use the decision guides to choose between approaches. Cross-reference related files when the work spans multiple areas.

**Combining roles + skills + domains:** A typical building session might look like:
1. Activate the **Requirements Analyst** role to gather and structure what needs to be built
2. Use the **Data Modeling** skill with the **Finance & Accounting** domain to design the schema
3. Apply the **Security & Roles** skill with the **Compliance Analyst** role to configure access controls
4. Run through the **Testing & Validation** skill with the **QA Lead** role before go-live
