---
title: Integrations
description: Connect Qore.loq applications to external systems -- use when designing API connections, data syncs, middleware orchestration, and event-driven communication between enterprise platforms.
audience: both
category: skill
related:
  - skills/data-modeling.md
  - skills/workflow-automation.md
  - skills/data-migration.md
  - skills/security-roles.md
---

# Integrations

## Purpose

No enterprise system operates in isolation. An ERP connects to banks for payments, to CRMs for customer data, to HR platforms for employee records, to e-commerce systems for orders, to tax authorities for compliance, and to dozens of other internal and external systems.

Integration is the connective tissue of the enterprise technology landscape. Builders need this skill when:

- Two systems need to share data in real time or on a schedule
- A business event in one system must trigger an action in another
- Master data (customers, products, employees) must stay synchronized across platforms
- Financial transactions need to flow between ERP and banking systems
- The organization is replacing a legacy system and must maintain continuity during transition
- External partners (suppliers, logistics providers) need programmatic access to your data

Bad integrations are the number-one cause of enterprise system failures. Data gets lost, duplicated, corrupted, or delivered late. This skill covers how to avoid those outcomes.

## Key Concepts

### Integration Patterns

| Pattern | How It Works | When to Use | Drawbacks |
|---|---|---|---|
| **Point-to-Point** | System A calls System B directly via API. | Two systems, simple data exchange, low volume. | Does not scale. N systems create N*(N-1)/2 connections. |
| **Hub-and-Spoke** | A central integration hub (middleware) connects all systems. Each system connects only to the hub. | 3+ systems need to exchange data. Central governance required. | Hub is a single point of failure. Requires middleware platform. |
| **Event-Driven** | Systems publish events to a message broker (Kafka, RabbitMQ, EventBridge). Other systems subscribe. | Real-time, loosely coupled, high throughput. Multiple consumers for same event. | Eventual consistency. Harder to debug. Requires event schema governance. |
| **API Gateway** | A gateway sits in front of your APIs, handling authentication, rate limiting, routing, and versioning. | Exposing APIs to external partners. Multi-tenant API access. | Adds latency. Requires gateway management. |
| **File-Based (Batch)** | Systems exchange flat files (CSV, XML, EDI) via SFTP, S3, or shared storage. | Legacy systems, high-volume batch processing, EDI with trading partners. | No real-time capability. Error handling is manual. File format is fragile. |

**Qore.loq recommendation**: Use the **hub-and-spoke** pattern with Qore.loq as the hub for most enterprise integrations. Use **event-driven** for high-volume, real-time scenarios. Avoid point-to-point for anything beyond 2 systems.

### Protocol Selection

| Protocol | Best For | Considerations |
|---|---|---|
| **REST** | Most modern integrations. CRUD operations on resources. | Stateless, widely understood, rich tooling. Use JSON payloads. Default choice for Qore.loq APIs. |
| **GraphQL** | Frontend-to-backend where clients need flexible queries. | Reduces over-fetching. Adds complexity to server. Not ideal for server-to-server integration. |
| **gRPC** | High-performance, low-latency service-to-service communication. | Binary protocol (Protocol Buffers). Excellent for microservices. Poor browser support. |
| **SOAP** | Legacy enterprise systems (SAP, Oracle EBS, older web services). | XML-based, WSDL contracts, WS-Security. Verbose but rigorously typed. Required for some legacy integrations. |
| **EDI (X12/EDIFACT)** | Supply chain, logistics, healthcare (trading partner communication). | Industry-standard document formats (850 = Purchase Order, 810 = Invoice). Requires EDI translator. |
| **Webhooks** | Event notifications from SaaS platforms. | Lightweight push mechanism. Qore.loq can both send and receive webhooks. Requires endpoint security. |

### Authentication and Authorization

| Method | Use Case | Security Level |
|---|---|---|
| **API Key** | Simple server-to-server calls. Internal services. | Low. Key can leak. Rotate regularly. Use with IP allowlisting. |
| **OAuth 2.0 (Client Credentials)** | Server-to-server where the calling system acts as itself. | High. Token-based, time-limited, scopeable. Preferred for Qore.loq outbound integrations. |
| **OAuth 2.0 (Authorization Code + PKCE)** | User-context integrations (acting on behalf of a user). | High. User grants permission. Used for user-facing integrations (e.g., Google Calendar sync). |
| **SAML** | SSO federation between enterprise identity providers. | High. XML-based. Common in enterprise SSO (Okta, Azure AD). |
| **Mutual TLS (mTLS)** | Banking, payment processing, high-security government integrations. | Very high. Both client and server present certificates. |
| **Basic Auth** | Legacy systems with no better option. | Low. Only use over HTTPS. Migrate away when possible. |

In Qore.loq, outbound integrations are configured as **credentials** in the ProtoAgent system (`/v1/auto-builder/credentials`), supporting OAuth 2.0, API keys, and database connection strings. Inbound APIs use API keys (managed via the Admin panel) for simple access and OAuth 2.0 (via BetterAuth) for delegated access. All table data is accessible via REST at `/v1/app-builder/record` with auto-generated OpenAPI documentation.

### Error Handling Strategies

Integrations fail. Networks drop, APIs return errors, data is malformed. Robust error handling is non-negotiable.

**Retry with Exponential Backoff**: When a call fails with a transient error (5xx, timeout), retry after increasing delays (1s, 2s, 4s, 8s, up to a maximum). Include jitter (random offset) to avoid thundering herd.

**Dead Letter Queue (DLQ)**: Messages that fail after all retries are routed to a DLQ for manual inspection and reprocessing. Never silently drop failed messages.

**Circuit Breaker**: When a downstream system fails repeatedly, "open" the circuit to stop sending requests. Periodically test with a single request. Close the circuit when the system recovers. This prevents cascading failures.

**Idempotency**: Design every integration to be safely re-runnable. If you send the same payment instruction twice, the bank should process it only once. Implement via idempotency keys -- a unique identifier sent with each request. The receiver checks if it has already processed that key.

**Compensation / Undo**: When a multi-step integration partially fails (Step 1 succeeds, Step 2 fails), you need a compensation action to reverse Step 1. This is the Saga pattern.

Qore.loq's ProtoAgent `httpRequest` nodes support configurable retry policies. Failed workflow executions are logged with full node-by-node traces for debugging. Use the execution analytics API (`/v1/auto-builder/analytics/failing-workflows`) to identify and monitor integration failures.

### Data Mapping and Transformation

Source and target systems rarely use the same data structures. Transformation bridges the gap.

**Field mapping**: Source field `customer_name` maps to target field `client_full_name`. Document every mapping in a mapping specification.

**Value transformation**: Source sends country as "United States"; target expects "US". Maintain lookup tables for code translations.

**Structural transformation**: Source sends a flat record; target expects a nested object (header + lines). Or source sends one record per line item; target expects one record per order with embedded lines.

**Data enrichment**: Source sends a product SKU; the integration looks up the product in Qore.loq to add description, price, and category before forwarding to the target.

**Filtering**: Not all records should flow. "Only sync customers with `status = Active`" or "Only send invoices with `amount > 0`."

In Qore.loq, transformations are configured in the Integration Mapper, which provides a visual drag-and-drop field mapping interface with expression support for transformations.

### Real-Time vs Batch

| Factor | Real-Time | Batch |
|---|---|---|
| Latency requirement | Seconds to minutes | Hours (acceptable overnight) |
| Data volume per event | Small (single record or small set) | Large (thousands to millions of records) |
| System coupling | Tighter (systems must be available) | Looser (files can queue) |
| Error handling | Must handle failures immediately | Can review and reprocess next cycle |
| Complexity | Higher (webhooks, event streams, connection management) | Lower (file export/import) |
| Use case examples | Payment status updates, inventory alerts, approval notifications | Nightly GL journal feed, weekly payroll export, monthly vendor statement |

**Rule of thumb**: Use real-time for events that drive immediate business action. Use batch for large-volume data synchronization where slight delay is acceptable.

### Middleware and iPaaS Platforms

For organizations with many integrations, a middleware or iPaaS (Integration Platform as a Service) platform centralizes integration logic.

| Platform | Strengths | Best For |
|---|---|---|
| **Qore.loq Integration Hub** | Native to the platform. Zero-config for Qore.loq entities. Visual mapper. | All integrations where Qore.loq is one endpoint. Default choice. |
| **MuleSoft** | Enterprise-grade. Anypoint Platform for API management. Strong governance. | Large enterprises with hundreds of integrations and dedicated integration teams. |
| **Boomi** | Cloud-native. Easy to learn. Strong connector library. | Mid-market. Teams without deep integration engineering expertise. |
| **Workato** | Recipe-based automation. Business-user friendly. | Business-led integrations. Departmental use cases. |
| **Custom (Node.js/Python)** | Full control. No platform licensing cost. | Unique requirements. High-performance scenarios. Teams with strong engineering. |

Qore.loq's Integration Hub handles 80% of integration needs natively. Use external iPaaS when connecting systems that do not have Qore.loq connectors or when the integration logic is exceptionally complex.

## Workflow

### 1. Define Integration Requirements

- Identify the source and target systems.
- Determine the business trigger: what event initiates the data flow?
- Define the data payload: what fields need to move, in what format?
- Establish latency requirements: real-time, near-real-time, or batch?
- Define volume: how many records per day/hour/minute?
- Identify the error handling requirements: what happens when the integration fails?
- **Tool**: Qore.loq Integration Requirements template.
- **Watch out for**: Stakeholders saying "just sync everything." Push for specific entities, fields, and triggers.
- **Output**: Integration specification document.

### 2. Design the Integration Architecture

- Select the integration pattern (point-to-point, hub-and-spoke, event-driven).
- Select the protocol (REST, SOAP, file-based, EDI).
- Design the authentication method.
- Define the data mapping (source field -> transformation -> target field).
- Design error handling (retry policy, DLQ, circuit breaker, alerting).
- Determine idempotency strategy.
- **Tool**: Architecture diagram (C4 model or simple box-and-arrow). Qore.loq's Integration Designer for visual architecture.
- **Watch out for**: Skipping the idempotency design. Every integration will eventually deliver a duplicate message.
- **Output**: Integration architecture document and mapping specification.

### 3. Build the Integration

- Configure the connection in Qore.loq (endpoint URL, authentication credentials, timeout settings).
- Build the data mapping in the Integration Mapper.
- Implement transformation logic (value lookups, structural reshaping, filtering).
- Configure retry policy and DLQ.
- Implement logging (log every request/response with correlation IDs).
- **Tool**: Qore.loq Integration Builder.
- **Watch out for**: Hard-coding environment-specific values (URLs, credentials). Use environment variables and secrets management.
- **Output**: Working integration in development/sandbox environment.

### 4. Test the Integration

- **Unit test**: Test each transformation rule independently with sample data.
- **End-to-end test**: Send a complete transaction from source to target and verify the result.
- **Error test**: Simulate failures (network timeout, invalid data, duplicate message) and verify error handling.
- **Volume test**: Run at expected production volume to verify performance.
- **Idempotency test**: Send the same message twice and verify it is processed only once.
- **Tool**: Qore.loq's Integration Test Harness. Postman/Insomnia for manual API testing.
- **Watch out for**: Testing only with perfect data. Real data has nulls, special characters, unexpected formats, and encoding issues.
- **Output**: Test results with pass/fail for each scenario.

### 5. Deploy and Monitor

- Promote the integration to production.
- Configure monitoring dashboards: success rate, latency, error rate, DLQ depth.
- Set up alerts: notify the integration team when error rate exceeds threshold or DLQ depth grows.
- Establish a runbook for common failure scenarios.
- **Tool**: Qore.loq's Integration Monitoring dashboard. External APM tools (Datadog, New Relic) for cross-system visibility.
- **Watch out for**: "Set and forget." Integrations need ongoing monitoring. API contracts change, volumes grow, authentication tokens expire.
- **Output**: Production integration with monitoring and alerting.

### 6. Maintain and Evolve

- When source or target system upgrades, review integration for breaking changes.
- Version your APIs (v1, v2) so consumers can migrate at their own pace.
- Retire deprecated integrations with a sunset timeline.
- Review integration performance quarterly.
- **Tool**: Qore.loq's API Version Manager.
- **Watch out for**: API versioning without a deprecation policy. Old versions accumulate and become maintenance burdens.
- **Output**: Integration lifecycle management process.

## Decision Guide

### REST vs SOAP vs File-Based

| Your Situation | Use |
|---|---|
| Both systems are modern, cloud-native | REST with JSON |
| Target is a legacy ERP (SAP ECC, Oracle EBS) | SOAP or BAPI/RFC (SAP-specific) |
| Target is a trading partner (supplier, logistics) | EDI X12 or EDIFACT via VAN or AS2 |
| Volume exceeds 100K records per sync | File-based batch (CSV/XML via SFTP) or streaming (Kafka) |
| Target provides only a UI, no API | Screen scraping (last resort) or RPA. Flag as technical debt. |

### When to Use Middleware vs Direct Integration

| Factor | Direct (Point-to-Point) | Middleware (Hub) |
|---|---|---|
| Number of integrations | 1-3 | 4+ |
| Integration team exists | No | Yes or planned |
| Need for monitoring/governance | Low | High |
| Data transformation complexity | Simple (field rename) | Complex (structural, multi-source enrichment) |
| Budget for middleware | Not available | Available |
| Compliance/audit requirements | Low | High (financial, healthcare) |

### Sync Direction: Unidirectional vs Bidirectional

| Factor | Unidirectional | Bidirectional |
|---|---|---|
| One system is the "system of record" | Yes -- push from SoR to consumers | No clear SoR |
| Conflict resolution is complex | Not applicable | Must define conflict resolution rules |
| Implementation complexity | Low | High (requires conflict detection, last-writer-wins or merge logic) |
| Example | ERP pushes customer master to CRM | CRM and ERP both update customer address |

**Default to unidirectional** with a clear system of record. Bidirectional sync is an order of magnitude more complex.

## Common Patterns

### ERP-to-Bank Payment Integration

- **Direction**: ERP -> Bank (payment instructions), Bank -> ERP (payment status, bank statements).
- **Protocol**: Typically file-based (ISO 20022 XML, BAI2, MT940) via SFTP or secure banking portal API. Some modern banks offer REST APIs.
- **Authentication**: mTLS or certificate-based authentication. Bank-issued certificates.
- **Flow**: AP creates a payment batch in ERP. The integration formats the batch as an ISO 20022 pain.001 file. File is transmitted to the bank via SFTP. Bank processes payments. Bank returns a status file (pain.002) and a bank statement (camt.053). Integration imports the status and reconciles against the original batch.
- **Critical design points**: Idempotency (never send duplicate payment instructions), file-level checksums, reconciliation logic, dual approval before payment file transmission.

### CRM-to-ERP Order Sync

- **Direction**: CRM -> ERP (new orders), ERP -> CRM (order status updates, inventory availability).
- **Protocol**: REST APIs on both sides. Webhook from CRM on order creation.
- **Flow**: Sales rep closes a deal in CRM. CRM fires a webhook to Qore.loq. Qore.loq creates a Sales Order, validates inventory and credit, and responds with an order confirmation. As the order progresses (shipped, invoiced), Qore.loq pushes status updates back to CRM.
- **Mapping**: CRM "Opportunity" maps to ERP "Sales Order Header." CRM "Opportunity Products" map to ERP "Sales Order Lines." Customer and Product must be matched by a shared identifier (CRM ID or a cross-reference table).
- **Critical design points**: Customer/product master data must be synchronized first. Handle partial orders (CRM sends 5 lines, ERP can only fulfill 3). Currency conversion if CRM and ERP use different base currencies.

### HR-to-Payroll Feed

- **Direction**: HR system -> Payroll system (employee data, time records, deductions). Payroll -> HR (pay stubs, tax documents).
- **Protocol**: Often file-based (fixed-width or CSV) due to legacy payroll systems. Modern payroll platforms (ADP, Workday) offer REST APIs.
- **Frequency**: Batch -- typically runs 2-3 days before each pay period.
- **Flow**: HR system exports active employees, new hires, terminations, pay rate changes, and time/attendance data. Payroll system imports, calculates gross/net pay, taxes, and deductions. Payroll returns pay register and journal entry for GL posting.
- **Critical design points**: Retroactive changes (pay rate change effective last month), terminated employee handling (must include in final pay run), garnishment and deduction accuracy, segregation of duties (HR cannot access payroll processing, payroll cannot modify employee records).

### Anti-Patterns to Avoid

- **Spaghetti Integration**: Every system directly connected to every other system. No central governance, no monitoring, no error handling standard. Leads to unmaintainable chaos.
- **Chatty Integration**: Sending one API call per record instead of batching. 10,000 records = 10,000 API calls. Use bulk/batch endpoints.
- **Ignoring Idempotency**: Assuming messages are delivered exactly once. They are not. Design for at-least-once delivery and idempotent processing.
- **Sync Everything**: Synchronizing all fields between systems when only 5 fields are needed. Increases payload size, mapping complexity, and surface area for bugs.
- **No Error Visibility**: Integration failures silently logged to a file nobody reads. Use dashboards, alerts, and DLQ monitoring.
- **Credential Sprawl**: API keys and passwords stored in code, config files, or spreadsheets. Use a secrets manager (Vault, AWS Secrets Manager, Qore.loq's built-in credential store).
- **Missing Correlation IDs**: Without a unique ID that flows through the entire integration chain, debugging failures across systems is nearly impossible. Generate a correlation ID at the source and pass it through every step.

## Checklist

- [ ] Integration requirements documented (source, target, trigger, payload, latency, volume)
- [ ] Integration pattern selected (point-to-point, hub-and-spoke, event-driven)
- [ ] Protocol selected and justified (REST, SOAP, file, EDI)
- [ ] Authentication method configured (OAuth 2.0, API key, mTLS)
- [ ] Data mapping specification completed (every source field -> transformation -> target field)
- [ ] Idempotency strategy implemented (idempotency keys, deduplication logic)
- [ ] Retry policy configured (exponential backoff with jitter, max retries)
- [ ] Dead letter queue configured and monitored
- [ ] Circuit breaker configured for outbound calls
- [ ] Correlation IDs implemented across the integration chain
- [ ] Error handling tested (network failure, invalid data, duplicate message, timeout)
- [ ] Volume/performance tested at expected production load
- [ ] Credentials stored in secrets manager (not in code or config files)
- [ ] API versioning strategy defined
- [ ] Monitoring dashboard configured (success rate, latency, error rate, DLQ depth)
- [ ] Alerts configured for failure thresholds
- [ ] Runbook created for common failure scenarios
- [ ] Integration documented for operations team handoff

## Related

- [Data Modeling](data-modeling.md) -- the entity structures that integrations read from and write to
- [Workflow Automation](workflow-automation.md) -- workflows that trigger integrations and react to integration events
- [Data Migration](data-migration.md) -- one-time data loads that use integration infrastructure
- [Security & Roles](security-roles.md) -- API authentication, authorization, and audit logging for integrations
