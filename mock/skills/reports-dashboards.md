---
title: Reports & Dashboards
description: Designing, building, and managing enterprise reporting and analytics -- from KPI selection through dashboard layout, scheduled distribution, and data security.
audience: both
category: skill
related:
  - skills/data-modeling.md
  - skills/security-roles.md
  - skills/performance-optimization.md
  - domains/finance-accounting.md
  - domains/supply-chain.md
  - domains/sales-crm.md
---

# Reports & Dashboards

## Purpose

Enterprise applications are only as valuable as the decisions they enable. Reports and dashboards translate raw transactional data into actionable insight. This skill covers the full lifecycle: identifying the right metrics, choosing report types, designing dashboard layouts, managing data pipelines for reporting, securing data visibility by role, and distributing outputs on schedule.

Use this skill when a builder needs to:
- Define KPIs and metrics for a business process
- Build operational or analytical reports inside Qore.loq
- Design interactive dashboards with drill-down capabilities
- Configure scheduled report distribution
- Implement role-based data filtering on report outputs
- Decide between live queries, materialized views, or data warehouse feeds

## Key Concepts

### KPI Design

- **Leading indicator**: A metric that predicts future performance. Example: number of open quotes predicts future revenue. Leading indicators are harder to measure but easier to influence.
- **Lagging indicator**: A metric that confirms past performance. Example: quarterly revenue. Lagging indicators are easy to measure but impossible to change retroactively.
- **KPI hierarchy**: Executive KPIs decompose into departmental KPIs, which decompose into operational metrics. A revenue target (executive) breaks into pipeline conversion rate (sales management) which breaks into calls per day (individual contributor).
- **SMART criteria for KPIs**: Specific (tied to one process), Measurable (numeric or boolean), Achievable (within the team's control), Relevant (connected to a business outcome), Time-bound (measured over a defined period).
- **Vanity metric**: A number that looks impressive but does not drive decisions. Example: total registered users (vs. monthly active users). Avoid building reports around vanity metrics.

### Report Types

| Type | Purpose | Refresh Cadence | Audience | Example |
|------|---------|-----------------|----------|---------|
| **Operational** | Monitor daily work in progress | Real-time or near-real-time | Front-line staff, supervisors | Open purchase orders, pending approvals |
| **Analytical** | Identify trends and root causes | Daily or weekly refresh | Managers, analysts | Revenue trend by product line, cost variance analysis |
| **Regulatory** | Satisfy legal or compliance requirements | Period-end (monthly, quarterly, annual) | Finance, compliance, auditors | SOX control reports, tax filings, statutory financials |
| **Ad-hoc** | Answer one-off business questions | On-demand | Any stakeholder | "How many customers in region X bought product Y last quarter?" |
| **Exception** | Surface outliers and anomalies | Event-driven or scheduled scan | Operations, risk management | Invoices exceeding approval threshold, inventory below safety stock |

### Data Architecture for Reporting

- **Live query**: Runs directly against the transactional database. Best for operational reports on small-to-medium datasets. Risk: heavy reports can degrade application performance for all users.
- **Materialized view**: A pre-computed query result stored as a table and refreshed on a schedule. Balances freshness with performance. Ideal for analytical reports that tolerate 15-minute to 1-hour staleness.
- **Data warehouse / read replica**: A separate database optimized for analytical queries (star schema, columnar storage). Required when report volumes or complexity would impact transactional performance. Introduces ETL latency (typically minutes to hours).
- **Embedded BI**: A third-party analytics engine (e.g., embedded Metabase, Looker, Power BI) rendered inside the Qore.loq interface via custom pages. Use when requirements exceed native reporting capabilities (complex visualizations, statistical functions, self-service exploration).

Qore.loq's native reporting stack includes:
- **Reports** (`/v1/app-builder/report`): Aggregation-based reports with configurable filters, grouping, and export to CSV/XLSX.
- **Dashboards**: Chart widgets (bar, line, pie, stat cards) with real-time WebSocket updates and drill-down to underlying records.
- **Table views**: The 6 view modes (tabular, kanban, calendar, gallery, timeline, map) with saved filters, grouping, and aggregation act as lightweight operational reports.
- **Agent chat**: Natural-language queries against app data for ad-hoc analysis ("show me all invoices over $10K that are overdue").

### Dashboard Design Principles

- **Progressive disclosure**: Show the most critical number first (the headline KPI), then allow drill-down into supporting detail. Never dump 50 metrics on one screen.
- **The 5-second rule**: A user should understand the status communicated by a dashboard within 5 seconds of looking at it. Use color, size, and position to create visual hierarchy.
- **Action-oriented metrics**: Every metric on a dashboard should answer the question "so what do I do about it?" If a metric cannot trigger a decision or action, it does not belong on the dashboard.
- **Consistent time context**: All metrics on a single dashboard should share the same time frame unless explicitly labeled otherwise. Mixing MTD revenue with YTD costs causes confusion.
- **Drill-down paths**: Design a navigation tree from summary to detail. Dashboard (KPI cards) -> Report (tabular detail) -> Transaction (individual record). Each click adds one level of granularity.
- **Responsive layout**: Dashboards must render correctly on desktop (1920px+), tablet (768px), and mobile (375px). Prioritize which widgets collapse or hide at smaller breakpoints.

### Report Security

- **Role-based data filtering (row-level security)**: Users see only the data their role permits. A regional sales manager sees only their region's pipeline. Implemented via security predicates that append WHERE clauses to every query.
- **Field-level masking**: Sensitive columns (SSN, salary, cost price) are hidden or masked for users without the appropriate permission. The column exists in the dataset but renders as `****` or is omitted entirely.
- **Parameter injection guard**: Report parameters (date range, department filter) must be validated server-side. Never trust client-side filter values -- a user could manipulate them to access data outside their security scope.
- **Export controls**: Some reports should be viewable on-screen but not downloadable as CSV/PDF. Configure export permissions separately from view permissions, especially for reports containing PII or financial data.

## Workflow

### 1. Identify Reporting Requirements

- Interview stakeholders: "What decisions do you make daily/weekly/monthly? What data do you need to make them?"
- Map each decision to a metric. Each metric becomes a candidate KPI or report field.
- Classify each requirement as operational, analytical, regulatory, or ad-hoc.
- Document the data source for each metric (which entity, which fields, what calculations).
- **Watch out for**: Stakeholders who say "I want to see everything." Push back with: "If you could only see three numbers, which three?"
- **Output**: A reporting requirements matrix (report name, type, audience, KPIs, data source, refresh cadence, security scope).

### 2. Design the Data Pipeline

- Determine whether each report can run as a live query or requires a materialized view / warehouse feed.
- For materialized views: define the refresh schedule, the source query, and the index strategy on the materialized table.
- For warehouse feeds: define the ETL job, transformation logic, and the target schema (star or snowflake).
- Validate that the pipeline produces correct numbers by reconciling output against source data for a known period.
- **Watch out for**: Time zone mismatches between source data and report output. A transaction at 11:55 PM EST may land on a different date in UTC.
- **Output**: Data pipeline specification (source, transformation, target, schedule, reconciliation method).

### 3. Build Reports

- Start with the simplest report type that meets the requirement. A filtered list view is simpler than a pivot table; a pivot table is simpler than a custom chart.
- Define columns, grouping, sorting, subtotals, and grand totals.
- Add filters: date range, department, status, custom parameters. Make the most common filter the default.
- Apply formatting: conditional highlighting (red/amber/green), number formatting (currency, percentage, decimal places), column width.
- Implement row-level security predicates so the same report definition serves multiple roles with different data scopes.
- **Watch out for**: NULL handling in aggregations. A SUM that ignores NULLs vs. one that treats them as zero produces different results. Document the behavior.
- **Output**: Working report definitions in Qore.loq with test results showing correct output across roles.

### 4. Design Dashboards

- Identify 3-5 headline KPIs for the dashboard. These appear as large cards or gauges at the top.
- Below the headlines, add 2-4 supporting charts or tables that provide context (trend lines, comparisons, breakdowns by dimension).
- Define the drill-down path from each dashboard widget to its detail report.
- Add filters that apply globally across all widgets (date range, business unit).
- Test the dashboard at multiple viewport sizes.
- **Watch out for**: Chart types that obscure rather than reveal. Pie charts with more than 5 slices are unreadable. 3D charts distort proportions. Stick to bar, line, and table for most enterprise use cases.
- **Output**: Dashboard layout with wireframe, widget specifications, and drill-down map.

### 5. Configure Distribution

- Set up scheduled delivery for reports that have a regular audience (e.g., weekly sales summary emailed every Monday at 7 AM).
- Define the distribution list, format (PDF, Excel, CSV), and any parameter values to apply at generation time.
- For exception reports, configure threshold-based triggers: send the report only when a condition is met (e.g., inventory below reorder point).
- Test delivery in a non-production environment before activating in production.
- **Watch out for**: Email deliverability. Large attachments get blocked by mail servers. Reports over 10 MB should be delivered as a link to the report in-app rather than as an attachment.
- **Output**: Scheduled report configurations with confirmed delivery to test recipients.

### 6. Validate and Iterate

- Have the report consumers validate that the numbers match their expectations and source-of-truth systems.
- Run reconciliation checks: does the dashboard total match the GL? Does the inventory report match the warehouse count?
- Collect feedback on usability: "Can you find the answer to your question within 10 seconds?"
- Iterate on layout, filters, and drill-down paths based on real usage.
- **Output**: Sign-off from report owners confirming accuracy and usability.

## Decision Guide

### Choosing a Data Architecture

| Factor | Live Query | Materialized View | Data Warehouse |
|--------|------------|-------------------|----------------|
| Data freshness needed | Real-time | Near-real-time (minutes) | Periodic (hours) |
| Query complexity | Simple joins, filters | Moderate aggregations | Complex multi-table analytics |
| Data volume | < 100K rows scanned | 100K - 10M rows | > 10M rows |
| Impact on transactional DB | Moderate to high | Low (reads from cache) | None (separate DB) |
| Build effort | Low | Medium | High |
| Best for | Operational reports | Analytical dashboards | Cross-system analytics, BI |

### Choosing a Chart Type

| Data Relationship | Recommended Chart | Avoid |
|-------------------|-------------------|-------|
| Change over time | Line chart, area chart | Pie chart |
| Part-to-whole (< 5 categories) | Stacked bar, donut | Pie chart with > 5 slices |
| Comparison across categories | Horizontal bar chart | Vertical bar with many categories |
| Distribution | Histogram, box plot | Line chart |
| Correlation between two variables | Scatter plot | Stacked bar |
| Cumulative build-up / breakdown | Waterfall chart | Pie chart |
| Single KPI status | KPI card with sparkline | Full chart |

### Report vs. Dashboard

| Need | Use a Report | Use a Dashboard |
|------|-------------|-----------------|
| Detailed line-item data | Yes | No |
| Exportable to Excel/CSV | Yes | Sometimes |
| Interactive exploration | Limited | Yes |
| Executive summary | No | Yes |
| Regulatory submission | Yes | No |
| Daily operational check | Sometimes | Yes |

## Common Patterns

### AP Aging Report
Groups outstanding payables by age bucket (Current, 1-30, 31-60, 61-90, 90+ days). Shows vendor name, invoice number, invoice date, due date, amount, and aging bucket. Subtotals by vendor; grand total by bucket. Used to prioritize payment runs and identify cash flow pressure points. Apply row-level security so each AP clerk sees only vendors assigned to them.

### Revenue Dashboard
Headline KPIs: MTD Revenue, MTD vs Target (%), MoM Growth Rate, Top 5 Customers by Revenue. Supporting widgets: Revenue trend line (12-month rolling), Revenue by product line (horizontal bar), Revenue by region (map or bar), New vs Recurring revenue split. Drill-down: click a product line bar to see the underlying invoice list.

### Inventory Turnover Analysis
Calculates turnover ratio (COGS / Average Inventory) by product category. Displays slow-moving items (turnover < threshold) for write-down review. Pairs with a days-of-supply metric. Use a materialized view refreshed nightly because the calculation scans the full inventory transaction history.

### Variance Analysis (Budget vs Actual)
Compares actual spending against budget by GL account and department. Shows absolute variance and percentage variance. Highlights unfavorable variances exceeding a threshold (e.g., > 10% over budget). Uses waterfall chart to show how individual line items contribute to the total variance.

### Trend Analysis with Moving Average
Overlays a raw metric (e.g., daily order volume) with a 7-day or 30-day moving average to smooth noise and reveal underlying trends. Essential for seasonal businesses where raw daily numbers fluctuate wildly.

### Anti-Patterns to Avoid

- **The "everything" dashboard**: 30+ widgets crammed onto one screen with no visual hierarchy. Users ignore it because they cannot find what matters.
- **Unfiltered reports on large tables**: A report that scans millions of rows with no date range filter, causing timeouts and database strain.
- **Hardcoded date ranges**: Reports that always show "January 2024 to December 2024" instead of dynamically calculating the current fiscal period.
- **Disconnected KPIs**: A dashboard where metrics come from different time periods, different business units, or different calculation methodologies, making comparison meaningless.
- **No drill-down**: A summary number with no way to see the underlying transactions. Users cannot verify or act on the data.
- **Security bypass via export**: A report that enforces row-level security on screen but exports the full unfiltered dataset to CSV.

## Checklist

- [ ] Reporting requirements documented with stakeholder sign-off
- [ ] Each KPI has a clear definition, data source, calculation method, and owner
- [ ] Leading and lagging indicators are balanced (not all lagging)
- [ ] Report type (operational, analytical, regulatory, ad-hoc) is classified for each report
- [ ] Data pipeline architecture chosen and documented (live query, materialized view, or warehouse)
- [ ] Materialized views have defined refresh schedules and reconciliation checks
- [ ] Row-level security predicates applied and tested with multiple roles
- [ ] Field-level masking configured for sensitive data columns
- [ ] Export permissions configured separately from view permissions
- [ ] Dashboard follows progressive disclosure (headline KPIs -> supporting charts -> detail reports)
- [ ] Drill-down paths defined and functional from summary to transaction
- [ ] Chart types appropriate for the data relationship being shown
- [ ] Dashboard renders correctly at desktop, tablet, and mobile breakpoints
- [ ] Scheduled reports configured with correct distribution lists, formats, and parameters
- [ ] Large reports delivered as in-app links rather than email attachments
- [ ] NULL handling documented and tested for all aggregation fields
- [ ] Time zones consistent across source data, transformations, and report output
- [ ] Reconciliation performed: report totals match source-of-truth systems
- [ ] Report consumers have validated accuracy and usability
- [ ] Performance tested: reports return within acceptable time (< 5s for operational, < 30s for analytical)

## Related

- [Data Modeling](skills/data-modeling.md) -- schema design directly impacts report query performance and available dimensions
- [Security & Roles](skills/security-roles.md) -- row-level and field-level security for reports
- [Performance Optimization](skills/performance-optimization.md) -- query tuning, indexing, and caching for report performance
- [Finance & Accounting](domains/finance-accounting.md) -- financial reporting patterns (GL, AP/AR, budget vs actual)
- [Supply Chain](domains/supply-chain.md) -- inventory and procurement reporting patterns
- [Sales & CRM](domains/sales-crm.md) -- pipeline and revenue reporting patterns
