---
title: Data Modeling
description: Design and structure enterprise data schemas in Qore.loq -- use when defining entities, relationships, field types, validation rules, and multi-tenancy patterns for transactional and analytical workloads.
audience: both
category: skill
related:
  - skills/data-migration.md
  - skills/security-roles.md
  - skills/workflow-automation.md
  - skills/integrations.md
---

# Data Modeling

## Purpose

Data modeling is the foundation of every enterprise application built on Qore.loq. A well-designed schema determines how efficiently the system stores, retrieves, and enforces business rules on operational data. Builders need this skill whenever they are:

- Standing up a new module (Finance, HR, Supply Chain, CRM)
- Extending an existing module with custom entities
- Designing reporting or analytics layers on top of transactional data
- Preparing a system for multi-tenant SaaS deployment
- Defining the contract between the app layer and integrations

Poor data modeling creates compounding technical debt: bad queries, broken reports, integration mismatches, and audit failures. Getting the schema right early is the highest-leverage activity in enterprise app building.

## Key Concepts

### Entities and Relationships

An **entity** represents a real-world business object -- a Customer, Invoice, Product, Employee, or General Ledger Account. Each entity becomes a **table** in Qore.loq. Tables are created through the UI, the API (`POST /v1/app-builder/table`), or by describing what you need to the AI agent which generates the schema automatically.

**Relationships** describe how entities connect:

- **One-to-One (1:1)**: Employee has one Tax Profile. Implemented via a shared primary key or a unique foreign key. Use sparingly -- often a sign the entities should be merged.
- **One-to-Many (1:N)**: Customer has many Orders. The "many" side holds the foreign key. This is the most common relationship in enterprise data.
- **Many-to-Many (M:N)**: Products belong to many Categories; Categories contain many Products. Implemented with a junction (bridge) table that holds two foreign keys. The junction table often carries its own attributes (e.g., `display_order`, `is_primary`).

### Normalization

**Third Normal Form (3NF)** is the default target for transactional (OLTP) schemas:

- **1NF**: Every field holds a single atomic value. No repeating groups. A phone number list becomes a child table, not a comma-separated string.
- **2NF**: Every non-key field depends on the entire primary key, not a subset. Relevant when composite keys are used.
- **3NF**: Every non-key field depends only on the primary key, not on another non-key field. Example violation: storing `customer_name` on the Order table instead of looking it up via `customer_id`.

**Star Schema** is the target for analytics (OLAP) workloads:

- A central **fact table** holds measures (amounts, quantities, counts) and foreign keys to **dimension tables**.
- Dimension tables hold descriptive attributes (customer name, product category, date hierarchy).
- Denormalization is intentional here -- it makes aggregation queries fast.

In Qore.loq, transactional entities follow 3NF. When analytics views or dashboards are needed, build materialized views or ETL jobs that reshape the data into star schemas.

### Field Type Selection

Choosing the correct field type prevents data quality issues downstream.

Qore.loq supports 39+ column types (the `INPUT_TYPE` enum). Here are the most important mappings:

| Business Need | Column Type in Qore.loq | Why |
|---|---|---|
| Free-form text (name, description) | `text` / `long_text` | Use `text` for short values, `long_text` for multi-line content. |
| Fixed list of options (status, priority) | `select` | Enforces valid values at the column level. Configurable options list. |
| Multiple selections (tags, categories) | `multi_select` | Allows multiple values from a defined option set. |
| Link to another table | `ref` (single reference) | Creates a navigable relationship to one record in the target table. |
| Link to multiple records | `ref_array` | References multiple records in the target table (M:N without a junction table). |
| Money / numbers | `number` | Configure decimal places, min/max, and formatting (currency, percentage). |
| Dates | `date` | Supports timezone awareness. Use for business dates and timestamps. |
| Boolean / checkbox | `checkbox` or `boolean` | Only when the domain is genuinely binary. Avoid for states that might grow (use `select`). |
| Calculated values | `formula` | Expressions referencing other columns. Computed on read. |
| Aggregated child data | `rollup` | Aggregates values from related records (SUM, COUNT, AVG, MIN, MAX). |
| AI-generated content | `ai_column` | LLM-generated values based on other column data. Auto-updates on record change. |
| Smart defaults | `auto_fill` | Conditionally populated values based on rules and related data. |
| Line items / child rows | `table` | Inline sub-table for header-detail patterns (invoice lines, order items). |
| Files and documents | `attachment` / `file` | S3-backed file storage with preview support. |
| Structured data | `json` | Escape hatch for semi-structured data. Use sparingly. |
| Sequential IDs | `auto_seq` | Auto-incrementing sequence numbers (e.g., INV-0001, PO-0042). |
| User assignment | `user` / `user_array` | References to system users. Powers ownership-based row-level security. |
| Addresses | `address` | Structured address fields with geocoding support (enables `map` view). |

### Validation Rules

Validation rules enforce data integrity beyond type constraints:

- **Required fields**: Mark fields that must have a value on every record. Distinguish between "required on create" vs "required on submit" (draft records may have nulls).
- **Format rules**: Regex patterns for emails, phone numbers, tax IDs. Apply at the field level.
- **Range rules**: Numeric min/max, date ranges (end date >= start date).
- **Cross-field rules**: "If `payment_method` = 'credit_card', then `card_number` is required." Implemented as conditional validation.
- **Uniqueness constraints**: Natural keys (e.g., `employee_number` must be unique per tenant). Compound uniqueness (e.g., `(company_id, account_code)` is unique).
- **Referential integrity**: Foreign keys must point to existing records. Qore.loq enforces this automatically on `reference` fields.

### Soft Deletes vs Hard Deletes

- **Soft delete**: Set an `is_deleted` flag (or `deleted_at` timestamp) instead of removing the row. The record is hidden from normal queries but remains in the database.
- **Hard delete**: Physically remove the row.

**Default to soft deletes** in enterprise systems. Reasons: audit trails, referential integrity (other records may point to the deleted record), regulatory requirements (financial records often cannot be destroyed), and undo capability.

Hard deletes are appropriate only for: temporary/draft records, PII erasure under GDPR (after the soft-deleted record has been archived), and staging/import tables.

When using soft deletes, every query must include a `WHERE is_deleted = false` filter. Qore.loq's query builder handles this automatically when soft delete is enabled on an entity.

### Audit Fields

Every entity in an enterprise system should carry these audit fields, added automatically by Qore.loq:

| Field | Type | Purpose |
|---|---|---|
| `created_at` | `datetime` | When the record was first created. Immutable. |
| `created_by` | `reference(User)` | Who created the record. Immutable. |
| `modified_at` | `datetime` | Last modification timestamp. Updated on every save. |
| `modified_by` | `reference(User)` | Who last modified the record. |
| `deleted_at` | `datetime` (nullable) | When the record was soft-deleted. Null if active. |
| `deleted_by` | `reference(User)` (nullable) | Who soft-deleted the record. |
| `version` | `integer` | Optimistic concurrency control. Incremented on every update. |

These fields enable audit logging, change tracking, conflict detection, and regulatory compliance.

### Multi-Tenancy Patterns

Enterprise SaaS applications must isolate data between tenants (companies, organizations).

| Pattern | How It Works | When to Use |
|---|---|---|
| **Shared database, shared schema** | Every table has a `tenant_id` column. All queries filter by tenant. | Default for Qore.loq. Lowest cost. Works for most SaaS apps. |
| **Shared database, separate schemas** | Each tenant gets its own database schema (namespace). | When tenants need different custom fields or entity structures. |
| **Separate databases** | Each tenant gets its own database instance. | Regulated industries (banking, healthcare) or very large tenants. |

In the shared-schema model, `tenant_id` is part of every unique constraint, every index, and every foreign key. Qore.loq injects tenant filtering automatically via row-level security policies.

### Polymorphic Associations

A **polymorphic association** allows a single table to reference multiple parent entity types. Example: a `Comment` entity that can belong to a `Task`, a `SalesOrder`, or a `SupportTicket`.

Implementation options:

- **Polymorphic columns**: Store `commentable_type` (string) + `commentable_id` (integer). Simple but cannot enforce referential integrity at the database level.
- **Junction tables**: Create `task_comments`, `order_comments`, `ticket_comments` junction tables. Verbose but fully enforces integrity.
- **Shared parent entity**: Create an abstract `Commentable` entity that `Task`, `SalesOrder`, and `SupportTicket` extend. The `Comment` table references `Commentable`.

In Qore.loq, prefer the shared parent entity pattern when the polymorphic behavior is a core design element. Use junction tables for lighter-weight associations. Avoid polymorphic columns unless flexibility outweighs integrity -- they make joins harder and prevent foreign key constraints.

### Flexibility vs Structure: EAV and JSON Columns

The tension between **strict schemas** (fixed columns, strong types) and **flexible schemas** (user-defined fields, dynamic attributes) is central to enterprise app design.

- **Entity-Attribute-Value (EAV)**: A meta-table with columns `(entity_id, attribute_name, attribute_value)`. Infinitely flexible. Terrible for queries, reporting, indexing, and validation. Avoid in Qore.loq unless building a truly generic platform-of-platforms.
- **JSON columns**: Store a JSON blob for custom/overflow attributes. Better than EAV (data stays on the row), but still hard to index, validate, or report on.
- **Custom columns**: Qore.loq's recommended approach. Builders add columns through the table editor or API (`POST /v1/app-builder/column`). Qore.loq supports 39+ typed column types including `formula`, `rollup`, `ai_column`, `auto_fill`, and `json`, preserving schema-level type safety while allowing per-app customization.

**Rule of thumb**: Use strict schema for any field that appears in queries, reports, integrations, or business rules. Reserve JSON/custom fields for truly ad-hoc, user-managed data.

## Workflow

### 1. Gather Requirements

- Interview business stakeholders to identify the entities they work with daily.
- Collect sample documents: invoices, purchase orders, employee records, reports.
- Identify the master data (slowly changing reference data) vs transactional data (high-volume event records).
- **Tool**: Qore.loq's Requirements Workspace for capturing entity lists and business rules.
- **Watch out for**: Stakeholders describing reports as if they are entities. A "Sales Summary" is a view, not a table.
- **Output**: Entity inventory with preliminary field lists.

### 2. Design the Conceptual Model

- Draw an Entity-Relationship Diagram (ERD) with entities, attributes, and relationships.
- Identify cardinalities (1:1, 1:N, M:N).
- Mark mandatory vs optional relationships.
- **Tool**: Qore.loq's Visual Schema Designer or an external tool (draw.io, Lucidchart) for initial sketching.
- **Watch out for**: Circular dependencies (A references B references C references A). These create insert-order problems. Break cycles with nullable foreign keys or deferred constraints.
- **Output**: Conceptual ERD document.

### 3. Define the Logical Model

- Normalize to 3NF for transactional entities.
- Select field types using the Field Type Selection table above.
- Define primary keys (prefer surrogate auto-increment IDs; preserve natural keys as unique indexed columns).
- Add audit fields.
- Define validation rules.
- Configure soft delete behavior.
- **Tool**: Qore.loq's Entity Builder -- define each entity, its fields, types, constraints, and relationships.
- **Watch out for**: Over-normalization. If a lookup table has only `id` and `name` and never changes, consider using an enum instead.
- **Output**: Fully specified logical schema in Qore.loq.

### 4. Handle Multi-Tenancy and Security

- Add `tenant_id` to all entities (Qore.loq does this automatically in shared-schema mode).
- Define which fields are sensitive (PII, financial) for field-level encryption.
- Map entities to security roles: who can Create, Read, Update, Delete each entity.
- **Tool**: Qore.loq's Security Configuration panel.
- **Watch out for**: Forgetting to apply tenant filters to M:N junction tables. Data leaks happen at the joins.
- **Output**: Security annotation on each entity.

### 5. Design for Analytics

- Identify key metrics and KPIs the business needs.
- Build star-schema views on top of the transactional model: fact tables for measures, dimension tables for slicing.
- Create materialized views or scheduled ETL for performance.
- **Tool**: Qore.loq's Analytics Designer.
- **Watch out for**: Putting aggregation logic in the transactional schema. Keep OLTP and OLAP concerns separate.
- **Output**: Analytics schema or view definitions.

### 6. Validate and Iterate

- Generate sample data and test: Can all business scenarios be represented?
- Test edge cases: What happens when a Customer is deleted but has open Orders? What if a Product belongs to zero Categories?
- Run the schema through integration review: Can external systems map to these entities?
- **Tool**: Qore.loq's Data Simulator and Integration Previewer.
- **Watch out for**: Designing only for current requirements. Leave room for known future needs without over-engineering.
- **Output**: Validated, tested schema ready for development.

## Decision Guide

### When to Normalize vs Denormalize

| Situation | Recommendation |
|---|---|
| Transactional data (orders, invoices, journal entries) | Normalize to 3NF. Integrity matters most. |
| Reporting/analytics views | Denormalize into star schema. Query speed matters most. |
| Frequently joined lookup data (country names, currency codes) | Keep normalized but cache aggressively. |
| Audit/history tables | Denormalize (snapshot the state at time of event). |
| High-write-volume event logs | Append-only, minimal normalization. Summarize in batch. |

### Enum vs Lookup Table

| Factor | Use Enum | Use Lookup Table |
|---|---|---|
| Number of options | < 15 and rarely changes | > 15 or changes frequently |
| Who manages options | Developers/builders | End users / admins |
| Used in code logic | Yes (switch statements, conditionals) | No (display only) |
| Multi-language support needed | No | Yes (lookup rows can have translations) |
| Options have extra attributes (code, sort order, parent) | No | Yes |

### Surrogate Key vs Natural Key

| Factor | Surrogate Key (auto-increment ID) | Natural Key (e.g., `employee_number`) |
|---|---|---|
| Stability | Never changes | May change (reorgs, mergers) |
| Simplicity | Always an integer, easy to join | May be composite, harder to join |
| Business meaning | None -- opaque identifier | Self-describing |
| Recommendation | Use as primary key | Add as a unique indexed column alongside the surrogate key |

## Common Patterns

### Chart of Accounts (Hierarchical Entity)

A General Ledger Chart of Accounts is a self-referencing hierarchy:

- Entity: `Account`
- Fields: `account_code` (string, unique per tenant), `account_name`, `account_type` (enum: Asset, Liability, Equity, Revenue, Expense), `parent_account_id` (self-reference, nullable), `is_header` (boolean -- header accounts group children but hold no balances), `is_active` (boolean).
- Pattern: Adjacency list (self-referencing FK) for the tree structure. Add `level` and `full_path` computed fields for query convenience. If deep nesting or subtree queries are common, also consider a closure table.

### Customer Hierarchy (Multi-Level Grouping)

Enterprise customers often have a hierarchy: Global HQ > Regional Entity > Local Branch > Department.

- Entity chain: `CustomerGroup` (top level) -> `Customer` (billing entity) -> `CustomerSite` (ship-to location) -> `CustomerContact` (person).
- The `Customer` holds the financial relationship (credit limit, payment terms). The `CustomerSite` holds the address. The `CustomerContact` holds the person.
- Anti-pattern: Flattening everything into a single Customer table with `address_1`, `address_2`, `contact_name_1` columns. This breaks as soon as a customer has 3+ sites or contacts.

### Product Catalog (Variant Pattern)

Products with variants (size, color, configuration):

- Entity chain: `ProductFamily` -> `Product` (the sellable SKU) -> `ProductVariant` (specific size/color).
- `ProductFamily` holds shared attributes (brand, category, description). `Product` holds pricing and inventory. `ProductVariant` holds the differentiating attributes.
- For configurable products (e.g., a server with CPU/RAM/storage options), use a `ProductOption` entity with a M:N relationship to `Product`.

### Anti-Patterns to Avoid

- **God Table**: One table with 200+ columns covering multiple business concepts. Split into focused entities.
- **Stringly Typed Data**: Storing dates as strings, numbers as strings, booleans as "Y"/"N" strings. Use proper types.
- **Copy-Paste Denormalization**: Duplicating customer name on every order line "for convenience." Use joins.
- **Premature JSON**: Throwing structured data into a JSON column because "we might need flexibility." Define the schema first; add JSON escape hatches only for genuinely dynamic data.
- **Missing Indexes**: Every foreign key, every field used in WHERE clauses, and every field used in ORDER BY should have an index. Qore.loq auto-indexes reference fields, but custom query patterns may need manual indexes.
- **Ignoring Temporal Data**: Business data changes over time. A product price today is not the same as the price when the order was placed. Snapshot temporal values (order line captures `unit_price_at_time_of_order`) or use history tables.

## Checklist

- [ ] All business entities identified and documented
- [ ] Entity-Relationship Diagram created and reviewed with stakeholders
- [ ] Transactional entities normalized to 3NF
- [ ] Field types chosen deliberately (no stringly typed data)
- [ ] Validation rules defined for all critical fields
- [ ] Primary keys are surrogate; natural keys preserved as unique indexes
- [ ] All reference (FK) fields indexed
- [ ] Audit fields present on all entities (created_at/by, modified_at/by)
- [ ] Soft delete configured where required (financial, regulated data)
- [ ] Multi-tenancy isolation verified (tenant_id on all tables, junction tables included)
- [ ] Sensitive fields marked for encryption
- [ ] Security roles mapped to entities (CRUD permissions)
- [ ] Analytics views designed (star schema for dashboards/reports)
- [ ] Edge cases tested (deletes with dependencies, empty relationships, max cardinality)
- [ ] Schema reviewed against integration requirements (field names, types, granularity)
- [ ] Temporal data handled (snapshots for prices, rates, statuses at point-in-time)

## Related

- [Data Migration](data-migration.md) -- migrating data into the schemas you design here
- [Security & Roles](security-roles.md) -- controlling who can access which entities and fields
- [Workflow Automation](workflow-automation.md) -- building processes that operate on your data model
- [Integrations](integrations.md) -- exposing your data model to external systems
