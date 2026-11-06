---
title: User Onboarding
description: Getting enterprise users productive on a new application -- training design, content creation, adoption tracking, change management, and ongoing knowledge support.
audience: both
category: skill
related:
  - skills/deployment-golive.md
  - skills/security-roles.md
  - skills/workflow-automation.md
  - skills/reports-dashboards.md
  - domains/human-resources.md
---

# User Onboarding

## Purpose

An enterprise application delivers zero value until users adopt it. Onboarding is not a one-time event -- it is a structured program that takes users from awareness through competency to proficiency. The gap between a technically correct system and a successfully adopted system is almost always a training and change management gap, not a technology gap.

Use this skill when a builder needs to:
- Analyze training needs by role, process, and change impact
- Design and produce training content (guides, videos, walkthroughs, quick reference cards)
- Integrate with a Learning Management System (LMS)
- Track adoption and measure time-to-competency
- Build a super-user / champion network
- Design contextual in-app help and knowledge base structure
- Address change resistance proactively

## Key Concepts

### Training Needs Analysis

A structured assessment that determines what each user group needs to learn, how much change they face, and what training format will be most effective.

**Dimensions of analysis:**

- **By role**: Different roles use different parts of the system. An AP clerk needs deep training on invoice processing; a department manager needs training on approvals and reports. Map each role to the specific modules, screens, and processes they will use.
- **By process**: Each business process touches multiple roles. Map the end-to-end process (e.g., procure-to-pay) and identify every role that participates. Training should follow process flow, not module boundaries.
- **By change impact**: Assess how much each role's daily work changes. Roles with high change (entirely new process, new tool, new data) need more intensive training. Roles with low change (same process, new interface) need orientation and quick reference.

**Change impact assessment matrix:**

| Factor | Low Impact | Medium Impact | High Impact |
|--------|-----------|---------------|-------------|
| Process change | Same process, minor adjustments | Modified process, new steps added | Entirely new process |
| Tool change | Same tool, updated version | New tool, similar paradigm | New tool, new paradigm |
| Data change | Same data, same format | New data fields or sources | New data model, new terminology |
| Role change | Same responsibilities | Expanded responsibilities | Restructured responsibilities |

### Training Content Types

| Content Type | Best For | Effort to Create | Maintenance Burden | When to Use |
|-------------|----------|------------------|--------------------|-------------|
| **Step-by-step guide (written)** | Detailed procedural reference | Medium | Medium (screenshots age quickly) | Complex multi-step processes; users who prefer reading |
| **Video walkthrough** | Visual demonstration of a process | Medium-High | High (any UI change requires re-recording) | Processes with visual complexity; initial rollout training |
| **In-app walkthrough** | First-time task guidance | Medium | Low (tied to UI elements, auto-updates if elements persist) | New user onboarding; infrequently used processes |
| **Quick reference card (QRC)** | At-a-glance reminders | Low | Low | Frequently used processes; posted at workstations |
| **Interactive simulation** | Practice in a safe environment | High | High | High-risk processes (financial transactions, data entry with strict rules) |
| **FAQ / Knowledge base article** | Answering common questions | Low | Low-Medium | Post-launch support; recurring help desk themes |

### Adoption Metrics

- **Login frequency**: How often users log into the new system. Early indicator of engagement. Target: daily login for roles that use the system daily.
- **Feature usage depth**: Which features and modules users actually use vs. which they were trained on. Reveals training gaps or unnecessary features.
- **Time-to-competency**: How long it takes a new user to perform a task without assistance. Measured from first training session to the point where the user can complete the task independently within the target time. Typical enterprise target: 2-4 weeks for core tasks.
- **Help desk ticket volume**: Number of "how do I?" tickets per user per week. Should decline over time. A flat or increasing trend indicates training gaps.
- **Process completion rate**: Percentage of initiated processes that are completed correctly without errors or rework. Low rates indicate usability or training issues.
- **Error rate**: Frequency of validation errors, rejected transactions, or rework. High error rates on a specific screen or process indicate a training or UX problem at that point.

### Change Resistance

Resistance to change is natural and predictable. It is not a character flaw in users; it is a rational response to uncertainty. Common forms:

- **Skill anxiety**: "I don't know how to use this. I'll look incompetent." Address with safe practice environments and patient, non-judgmental training.
- **Loss of status**: "I was the expert in the old system. Now I'm a beginner." Address by making these people super-users or champions in the new system.
- **Increased workload fear**: "This will create more work for me." Address by demonstrating time savings with concrete examples from their daily workflow.
- **Distrust of the system**: "The old system worked fine. Why are we changing?" Address by involving resistant users in UAT so they see the improvements firsthand.
- **Passive resistance**: Users technically comply but revert to shadow processes (Excel spreadsheets, email approvals) alongside the new system. Detected by comparing system transaction volumes to expected volumes.

### Super-User / Champion Program

Super-users are experienced users embedded within each department who serve as the first line of support and adoption advocacy:

- **Selection criteria**: Respected by peers, comfortable with technology, positive attitude toward the change, willing to invest extra time. Do not simply assign the most technically skilled person -- social influence matters more.
- **Training depth**: Super-users receive 2-3x the training of regular users. They learn not just how to use the system, but why design decisions were made, how to troubleshoot common issues, and how to train others.
- **Ongoing responsibilities**: Answer peer questions before escalating to help desk, identify training gaps and report them, test configuration changes before they reach regular users, provide feedback from their department to the project team.
- **Recognition**: Super-users need visible recognition (title, certificate, mention in communications) and practical support (dedicated time for super-user duties, not added on top of a full workload).

### Train-the-Trainer Model

A scalable training delivery approach for large organizations:

1. **Core team** develops the training content and master delivery script.
2. **Trainers** (super-users, department leads, or dedicated trainers) attend a train-the-trainer session where they learn the content AND the delivery method.
3. **Trainers** deliver the training to end users in their departments.
4. **Core team** observes a sample of trainer-delivered sessions for quality assurance.

This model scales because a core team of 3-5 people can train 20-30 trainers who can train 200-300 end users. The trade-off is quality control: each layer of delegation introduces the risk of content drift.

## Workflow

### 1. Conduct Training Needs Analysis

- List all roles that will use the new system.
- For each role, map the specific modules, screens, and processes they will use.
- Assess the change impact for each role using the impact matrix (process change, tool change, data change, role change).
- Determine the training depth required: orientation (low impact), standard training (medium impact), intensive training (high impact).
- Identify prerequisites: do users need foundational skills (basic computer literacy, browser navigation) before they can absorb application-specific training?
- **Watch out for**: Overlooking indirect users. Managers who only approve transactions still need training on the approval interface, notification system, and delegation setup.
- **Output**: Training needs matrix (role, modules, change impact level, training depth, prerequisites, estimated hours).

### 2. Design the Training Program

- Choose the delivery model: instructor-led (in-person or virtual), self-paced (LMS-hosted), blended (combination), or train-the-trainer.
- Design the curriculum: organize training by business process, not by module. Users think in processes ("How do I create a purchase order?"), not in modules ("The Procurement module").
- Schedule training timing: complete core training 1-2 weeks before go-live. Too early and users forget; too late and they have no time to practice.
- Plan for practice time: after each training session, users should have access to a sandbox environment to practice what they learned with no risk to real data.
- Design refresher training: abbreviated sessions 2-4 weeks after go-live to reinforce learning and address questions that arose during real usage.
- **Watch out for**: Training sessions longer than 90 minutes without a break. Adult attention span degrades significantly after 60-90 minutes. Break sessions into 45-60 minute blocks with 10-15 minute breaks.
- **Output**: Training program plan (curriculum, delivery model, schedule, sandbox access plan, refresher schedule).

### 3. Create Training Content

- For each process in the curriculum, create the appropriate content type(s) based on the content type selection guide.
- Write step-by-step guides with annotated screenshots. Number every step. Include the expected system response after each action.
- Record video walkthroughs for processes that benefit from visual demonstration. Keep videos under 5 minutes; break longer processes into multiple videos.
- Build in-app walkthroughs for first-time task guidance using Qore.loq's built-in or third-party walkthrough tools.
- Create quick reference cards (QRCs): single-page, printable summaries of the most common tasks. Include field definitions, keyboard shortcuts, and "what to do when" troubleshooting tips.
- Create a process flow diagram for each end-to-end process that shows the user's path through the system.
- **Watch out for**: Screenshots that become outdated. Use annotation tools that reference UI elements by name rather than by position, and maintain a screenshot refresh checklist for each release.
- **Output**: Training content library organized by process and role.

### 4. Set Up the Knowledge Base

- Structure the knowledge base by process (not by module): users search for "How do I submit an expense report?" not "Where is the Expense module?"
- Create a clear taxonomy: Categories (Finance, HR, Procurement) -> Processes (Invoice Processing, Expense Reports, Purchase Orders) -> Articles (How to create, How to approve, How to troubleshoot).
- Write articles in problem-solution format: title is the question the user would ask; body is the step-by-step answer.
- Include a search-optimized title and keywords (users search in natural language).
- Link related articles: an article about creating a PO should link to articles about PO approval, goods receipt, and invoice matching.
- Designate knowledge base owners responsible for keeping content current as the system evolves.
- **Watch out for**: Knowledge bases that go stale. Set a review cadence (quarterly) and assign each article an owner. Archive articles for decommissioned features rather than deleting them.
- **Output**: Published knowledge base with structured taxonomy, search-optimized articles, and ownership assignments.

### 5. Deploy Contextual Help

- Identify the points in the application where users most commonly need help (complex forms, infrequent processes, fields with non-obvious meaning).
- Add tooltips to fields with business-specific definitions (e.g., "Cost Center: The department code responsible for this expense. See the cost center directory for valid values.").
- Add contextual help links that open the relevant knowledge base article from the current screen.
- Configure in-app walkthroughs to trigger automatically for first-time users on key screens, then allow them to be replayed on demand.
- **Watch out for**: Help content that is too generic. "Enter the value in this field" is not helpful. Help must explain what the value means, where to find it, and what happens if it is wrong.
- **Output**: Contextual help configured across key application screens.

### 6. Launch the Super-User Program

- Identify 1-2 super-users per department (ratio of 1 super-user per 15-25 regular users).
- Deliver intensive training to super-users 2-3 weeks before general user training begins. Include system configuration rationale, troubleshooting, and training delivery skills.
- Equip super-users with a communication kit: FAQs, escalation contacts, feedback submission form.
- Establish a super-user community channel (Slack, Teams, or forum) for peer support and knowledge sharing.
- Schedule bi-weekly check-ins with the super-user group during the first 3 months post-go-live to gather field feedback and address emerging issues.
- **Watch out for**: Super-users who are assigned the role but not given time for it. Negotiate with their managers for a dedicated time allocation (10-20% of their work week during the first month).
- **Output**: Active super-user network with training completed, communication kits distributed, and community channel established.

### 7. Track Adoption and Iterate

- Configure adoption tracking dashboards: login frequency by role, feature usage heatmaps, help desk ticket volume trends, error rate by screen.
- Define adoption milestones: Week 1 target (all users have logged in), Week 2 target (all users have completed their primary task at least once), Week 4 target (error rates below threshold, help desk ticket volume declining).
- Review adoption metrics weekly for the first 2 months, then monthly.
- Identify low-adoption areas and intervene: additional training sessions, process simplification, UX improvements, or one-on-one coaching.
- Measure time-to-competency for a sample of users and compare against the target.
- **Watch out for**: Measuring adoption by login count alone. A user who logs in daily but only checks email notifications (never navigating to the module) is not adopting the system. Measure feature depth, not just login frequency.
- **Output**: Adoption dashboard and monthly adoption report with intervention plan for low-adoption areas.

## Decision Guide

### Training Delivery Model

| Factor | Instructor-Led | Self-Paced (LMS) | Blended | Train-the-Trainer |
|--------|---------------|-------------------|---------|-------------------|
| User count | < 50 | Any size | 50-500 | > 200 |
| Geographic distribution | Co-located | Distributed | Distributed | Distributed with local presence |
| Process complexity | High | Low-Medium | Medium-High | Medium-High |
| Change impact | High | Low | Medium-High | Medium-High |
| Budget | Higher | Lower | Medium | Medium |
| Schedule flexibility | Low (fixed sessions) | High (anytime) | Medium | Medium |
| Interaction quality | Highest | Lowest | Medium-High | Medium |
| Best for | Complex processes with high change impact | Simple, standardized processes | Mix of simple and complex processes | Large organizations with departmental autonomy |

### Content Type Selection

| Situation | Recommended Content | Why |
|-----------|-------------------|-----|
| Complex multi-step process, first-time users | Video walkthrough + step-by-step guide | Visual demo for initial learning; written guide for later reference |
| Simple, frequently repeated task | Quick reference card | Users need a glance-able reminder, not a full tutorial |
| First time a user encounters a screen | In-app walkthrough | Guidance exactly when and where the user needs it |
| Process varies by scenario | Decision tree + step-by-step guides per branch | Users need to know which path applies to their situation |
| Recurring "how do I?" questions | Knowledge base FAQ article | Self-service reduces help desk load |
| High-risk process (financial, regulatory) | Interactive simulation + written guide | Users practice in a safe environment before touching real data |

### Addressing Change Resistance

| Resistance Type | Signal | Intervention |
|----------------|--------|--------------|
| Skill anxiety | Users avoid the system, claim it is "too complicated" | One-on-one coaching, sandbox practice, reassurance that mistakes in training are expected |
| Loss of status | Former power users are disengaged | Recruit them as super-users, acknowledge their expertise, give them early access |
| Workload fear | Users claim the new system is "slower" or "more work" | Demo time-savings with their specific tasks, show before/after comparisons |
| Distrust | Users question why the change is happening | Involve them in UAT, share the business case, connect the change to their pain points |
| Passive resistance | Low system usage despite training completion | Monitor adoption metrics, have direct conversations, remove access to shadow tools |

## Common Patterns

### Role-Based Training Paths
Create a defined training path for each role: a sequence of courses, guides, and practice exercises that takes a user from zero to competent for their specific job function. Example: AP Clerk Training Path = 1) System Navigation (30 min), 2) Vendor Management (45 min), 3) Invoice Processing (60 min), 4) Payment Processing (45 min), 5) AP Reporting (30 min), 6) Sandbox Practice (2 hours). Each step has a completion marker and an optional assessment.

### Day-One Survival Guide
A single-page document (paper or digital) that every user receives on go-live day. Contains: how to log in, how to reset your password, who to call for help, the top 3 tasks you will do today with step-by-step instructions, and a link to the full knowledge base. Designed to get a user through their first day without panic.

### Adoption Nudges
Automated in-app messages that encourage deeper adoption: "You've processed 10 invoices this week. Did you know you can batch-process invoices to save time? Click here to learn how." Triggered by usage patterns. Nudges should be helpful, infrequent (max 1 per day), and dismissable.

### Office Hours
Weekly drop-in sessions (virtual or in-person) where users can bring questions and get live help. More effective than scheduled training for addressing individual, context-specific questions. Record common questions from office hours and convert them to knowledge base articles.

### Certification Program
For organizations that want to formally validate user competency, create a certification test: a set of tasks the user must complete in the sandbox within a time limit. Certification can be required before granting access to production, especially for high-risk processes (financial posting, payroll processing).

### Anti-Patterns to Avoid

- **Training dump**: A single 8-hour training session two months before go-live. Users forget 80% within a week. Distribute training in short sessions close to go-live with practice in between.
- **Module-centric training**: "Today we'll learn the Finance module." Users do not think in modules. They think in processes: "How do I pay a vendor?" Design training around processes.
- **No practice environment**: Training on slides without hands-on practice. Users retain almost nothing from passive observation. Every training session must include hands-on exercises.
- **One-size-fits-all training**: The same training for executives and data entry clerks. Each role needs training scoped to their tasks and their depth of system interaction.
- **Training-and-done**: No follow-up after the initial training sessions. No adoption tracking, no refresher sessions, no ongoing support. Users drift back to old habits.
- **Ignoring resistance**: Treating user complaints as "they'll get used to it" instead of investigating the root cause (poor UX, inadequate training, genuine process problems).

## Checklist

- [ ] Training needs analysis completed for every user role
- [ ] Change impact assessed (process, tool, data, role) for each role
- [ ] Training delivery model selected (instructor-led, self-paced, blended, train-the-trainer)
- [ ] Curriculum organized by business process, not by module
- [ ] Training scheduled 1-2 weeks before go-live (not too early, not too late)
- [ ] Sandbox environment provisioned for hands-on practice
- [ ] Step-by-step guides created with annotated screenshots for each process
- [ ] Video walkthroughs recorded (under 5 minutes each) for visually complex processes
- [ ] Quick reference cards created for frequently used tasks
- [ ] In-app walkthroughs configured for first-time user guidance on key screens
- [ ] Knowledge base published with process-based taxonomy and search-optimized titles
- [ ] Contextual help (tooltips, help links) deployed on complex screens
- [ ] Super-users identified (1 per 15-25 users) and trained at advanced depth
- [ ] Super-user communication kit distributed (FAQs, escalation contacts, feedback form)
- [ ] Day-one survival guide prepared for distribution on go-live
- [ ] Adoption tracking dashboard configured (login frequency, feature usage, error rates)
- [ ] Adoption milestones defined for weeks 1, 2, and 4
- [ ] Refresher training scheduled for 2-4 weeks post-go-live
- [ ] Office hours established for ongoing drop-in support
- [ ] Training content ownership assigned with quarterly review cadence

## Related

- [Deployment & Go-Live](skills/deployment-golive.md) -- training must complete before go-live; hypercare bridges the gap
- [Security & Roles](skills/security-roles.md) -- training paths align with security roles; users train on what they have access to
- [Workflow Automation](skills/workflow-automation.md) -- workflow changes drive retraining needs
- [Reports & Dashboards](skills/reports-dashboards.md) -- dashboard training is part of manager onboarding
- [Human Resources](domains/human-resources.md) -- LMS integration and organizational hierarchy for training assignments
