# Implementation Plan: Akka Partner Portal

**Branch**: `001-partner-portal` | **Date**: 2026-03-25 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-partner-portal/spec.md`

## Summary

Build a B2B partner portal backend using Akka SDK, providing partner management, deal registration with 90-day exclusivity enforcement, a tagged content library with search, and role-based dashboards. The system uses Event Sourced Entities for Partner and Deal (audit trail), Key Value Entities for Content, QuickLinks, and DealExclusivity (simple CRUD + atomic claims), with Views for querying and HTTP Endpoints for the REST API. Authentication is JWT-based with role-based access control.

## Technical Context

**Language/Version**: Java 21, Akka SDK 3.5.16
**Primary Dependencies**: Akka Java SDK (parent POM `io.akka:akka-javasdk-parent:3.5.16`)
**Storage**: Akka managed (Event Sourced + Key Value entities)
**Testing**: JUnit 5, AssertJ, Awaitility, EventSourcedTestKit, KeyValueEntityTestKit, TestKitSupport
**Target Platform**: Akka serverless platform (single region initially)
**Project Type**: Web service (REST API backend)
**Performance Goals**: <2s dashboard load, <2s exclusivity check, <1s content search (up to 1,000 items)
**Constraints**: 500 concurrent users, JWT auth via external IdP, no binary storage in entities
**Scale/Scope**: ~500 partner orgs, ~5,000 deals, ~1,000 content items

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Research Gate

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Akka SDK First | PASS | All components use Akka SDK primitives: ESE, KVE, Views, HTTP Endpoints |
| II. Design Principles | PASS | Domain logic in records, API isolation via endpoint-specific types, single responsibility per component |
| III. Test Coverage | PASS | Unit tests for domain + entities, integration tests for views + endpoints planned |
| IV. Simplicity | PASS | No unnecessary abstractions. Direct entity-to-view-to-endpoint flow |

### Post-Design Gate

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Akka SDK First | PASS | No external dependencies beyond Akka SDK parent POM needed. DealExclusivity uses KVE for atomic claims instead of external lock/DB |
| II. Design Principles | PASS | 5 entities, 5 views, 5 endpoints - each with focused purpose. Domain package has no Akka imports |
| III. Test Coverage | PASS | 5 domain/entity unit test classes, 5 endpoint integration test classes, view tests via incoming messages |
| IV. Simplicity | PASS | Flat package structure (domain/application/api). No unnecessary patterns. DealExclusivity is the only cross-entity coordination and it uses the simplest approach (KVE atomic check) |

## Project Structure

### Documentation (this feature)

```text
specs/001-partner-portal/
├── plan.md              # This file
├── research.md          # Phase 0 output - design decisions and rationale
├── data-model.md        # Phase 1 output - entity definitions and relationships
├── quickstart.md        # Phase 1 output - build, run, and test commands
├── contracts/
│   └── rest-api.md      # Phase 1 output - REST API contract definitions
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (created by /akka.tasks)
```

### Source Code (repository root)

```text
src/main/java/com/akka/partnerportal/
├── domain/                              # Domain records, events, enums
│   ├── Partner.java                     # Partner state record with business logic
│   ├── PartnerEvent.java                # Sealed interface: PartnerCreated, PartnerUpdated, etc.
│   ├── PartnerUser.java                 # Embedded user record
│   ├── Deal.java                        # Deal state record with stage validation
│   ├── DealEvent.java                   # Sealed interface: DealRegistered, DealStageAdvanced, etc.
│   ├── DealStage.java                   # Enum with transition rules
│   ├── DealExclusivity.java             # Exclusivity claim state record
│   ├── ContentItem.java                 # Content state record
│   ├── ContentTags.java                 # Tag categories record
│   └── QuickLink.java                   # Quick link state record
│
├── application/                         # Akka components (entities, views)
│   ├── PartnerEntity.java               # ESE: partner CRUD + user management
│   ├── DealEntity.java                  # ESE: deal registration + stage transitions
│   ├── DealExclusivityEntity.java       # KVE: 90-day exclusivity claims
│   ├── ContentItemEntity.java           # KVE: content CRUD
│   ├── QuickLinkEntity.java             # KVE: quick link CRUD
│   ├── PartnersByFilterView.java        # View: query partners by region/type/status
│   ├── DealsByPartnerView.java          # View: query deals by partner/group/stage/date
│   ├── ContentByTagsView.java           # View: browse + filter + search content
│   ├── QuickLinksView.java              # View: list active quick links
│   └── AdminDashboardView.java          # View: aggregate deal metrics
│
└── api/                                 # HTTP endpoints
    ├── PartnerEndpoint.java             # /partners - partner management
    ├── DealEndpoint.java                # /deals - deal registration + pipeline
    ├── ContentEndpoint.java             # /content - content library
    ├── QuickLinkEndpoint.java           # /quick-links - home page links
    └── DashboardEndpoint.java           # /dashboard - partner + admin dashboards

src/test/java/com/akka/partnerportal/
├── domain/
│   ├── PartnerTest.java                 # Unit: domain logic (add user, validate)
│   ├── DealTest.java                    # Unit: stage transitions, validation
│   └── DealStageTest.java              # Unit: transition rules
├── application/
│   ├── PartnerEntityTest.java           # Unit: command handlers, event application
│   ├── DealEntityTest.java              # Unit: registration, stage advancement
│   ├── DealExclusivityEntityTest.java   # Unit: claim, expiry, conflict
│   ├── ContentItemEntityTest.java       # Unit: CRUD operations
│   └── QuickLinkEntityTest.java         # Unit: CRUD operations
└── api/
    ├── PartnerEndpointIntegrationTest.java     # Integration: full partner flows
    ├── DealEndpointIntegrationTest.java        # Integration: registration + exclusivity + pipeline
    ├── ContentEndpointIntegrationTest.java     # Integration: CRUD + filtering + search
    ├── QuickLinkEndpointIntegrationTest.java   # Integration: CRUD + listing
    └── DashboardEndpointIntegrationTest.java   # Integration: partner + admin dashboards

src/main/resources/
├── application.conf                     # Akka configuration
├── include-loggers.xml                  # Production logging
└── include-dev-loggers.xml              # Development logging
```

**Structure Decision**: Single Akka service with standard `domain/application/api` package layout. All 5 entities, 5 views, and 5 endpoints live in one service. This is appropriate for the scale (~500 partners, ~5,000 deals) and keeps deployment simple.

## Component Summary

### Entities (5)

| Entity | Type | ID Strategy | Purpose |
|--------|------|-------------|---------|
| PartnerEntity | Event Sourced | UUID | Partner org management with audit trail |
| DealEntity | Event Sourced | UUID | Deal pipeline with stage transition history |
| DealExclusivityEntity | Key Value | normalized(customer\|project) | Atomic 90-day exclusivity enforcement |
| ContentItemEntity | Key Value | UUID | Content CRUD |
| QuickLinkEntity | Key Value | UUID | Quick link CRUD |

### Views (5)

| View | Source | Key Queries |
|------|--------|-------------|
| PartnersByFilterView | PartnerEntity (ESE) | By region, type, compliance, active status |
| DealsByPartnerView | DealEntity (ESE) | By partner, group, stage, date range |
| ContentByTagsView | ContentItemEntity (KVE) | By tag categories, featured, text search |
| QuickLinksView | QuickLinkEntity (KVE) | Active links ordered by display order |
| AdminDashboardView | DealEntity (ESE) | Aggregate deal metrics across partners |

### Endpoints (5)

| Endpoint | Path | Key Operations |
|----------|------|----------------|
| PartnerEndpoint | /partners | CRUD + user management + filtering |
| DealEndpoint | /deals | Registration (w/ exclusivity check) + stage advancement + pipeline view |
| ContentEndpoint | /content | CRUD + browse/filter + search + featured |
| QuickLinkEndpoint | /quick-links | CRUD + active listing |
| DashboardEndpoint | /dashboard | Partner dashboard + admin dashboard |

### Key Flows

**Deal Registration with Exclusivity Check**:
```
POST /deals
  → DealEndpoint.registerDeal(request)
    → normalize(customerName + "|" + projectName) = exclusivityKey
    → componentClient.forKeyValueEntity(exclusivityKey)
        .method(DealExclusivityEntity::claim)
        .invoke(ClaimRequest(partnerId))
    → if claim succeeds:
        → dealId = UUID.randomUUID()
        → componentClient.forEventSourcedEntity(dealId)
            .method(DealEntity::register)
            .invoke(registerCommand)
        → return 201 Created { dealId }
    → if claim fails:
        → return 409 Conflict { error }
```

**Deal Stage Advancement**:
```
PUT /deals/{dealId}/advance
  → DealEndpoint.advanceDeal(dealId, request)
    → componentClient.forEventSourcedEntity(dealId)
        .method(DealEntity::advanceStage)
        .invoke(toStage)
    → DealEntity validates transition (DealStage.canTransitionTo)
    → return 200 OK
```

## Implementation Phases

### Phase 1: Domain Layer + Partner Entity (P1)
- Domain records: Partner, PartnerEvent, PartnerUser, enums
- PartnerEntity with command handlers
- PartnerEntityTest (unit)
- PartnersByFilterView
- PartnerEndpoint + integration test

### Phase 2: Deal Registration (P2)
- Domain records: Deal, DealEvent, DealStage, DealExclusivity
- DealEntity + DealExclusivityEntity
- DealEntityTest + DealExclusivityEntityTest (unit)
- DealsByPartnerView + AdminDashboardView
- DealEndpoint + integration test

### Phase 3: Content Library (P3 + P4)
- Domain records: ContentItem, ContentTags, QuickLink
- ContentItemEntity + QuickLinkEntity
- ContentItemEntityTest + QuickLinkEntityTest (unit)
- ContentByTagsView + QuickLinksView
- ContentEndpoint + QuickLinkEndpoint + integration tests

### Phase 4: Dashboards (P5)
- DashboardEndpoint aggregating data from views
- DashboardEndpointIntegrationTest

### Phase 5: Security & Polish (P6)
- JWT claim extraction and role-based access in all endpoints
- Impersonation mode support
- @Acl annotations review
- End-to-end testing

## Complexity Tracking

No constitution violations to justify. All components use standard Akka SDK patterns.

## Artifacts Generated

| Artifact | Path | Status |
|----------|------|--------|
| Plan | specs/001-partner-portal/plan.md | Complete |
| Research | specs/001-partner-portal/research.md | Complete |
| Data Model | specs/001-partner-portal/data-model.md | Complete |
| REST API Contract | specs/001-partner-portal/contracts/rest-api.md | Complete |
| Quickstart | specs/001-partner-portal/quickstart.md | Complete |
| Tasks | specs/001-partner-portal/tasks.md | Pending (`/akka.tasks`) |
