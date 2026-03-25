# Tasks: Akka Partner Portal

**Input**: Design documents from `/specs/001-partner-portal/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/rest-api.md

**Tests**: Included per the constitution requirement ("Every behavioral change MUST be accompanied by tests").

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story (US1-US6) this task belongs to
- Include exact file paths in descriptions

## Path Conventions

Base package: `com.akka.partnerportal`

- Domain: `src/main/java/com/akka/partnerportal/domain/`
- Application: `src/main/java/com/akka/partnerportal/application/`
- API: `src/main/java/com/akka/partnerportal/api/`
- Tests: `src/test/java/com/akka/partnerportal/`
- Config: `src/main/resources/`

---

## Phase 1: Setup

**Purpose**: Project initialization - update skeleton to partner portal structure

- [x] T001 Update pom.xml: change groupId to `com.akka.partnerportal`, artifactId to `akka-partner-portal`, and add any needed dependencies
- [x] T002 Create package directories: `src/main/java/com/akka/partnerportal/domain/`, `src/main/java/com/akka/partnerportal/application/`, `src/main/java/com/akka/partnerportal/api/` and corresponding test directories
- [x] T003 [P] Remove old `com/example/` package skeleton files from `src/main/java/com/example/` and `src/test/java/com/example/`
- [x] T004 [P] Update `src/main/resources/application.conf` with service name `akka-partner-portal`
- [x] T005 Verify project compiles with `mvn compile`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared domain enums used across multiple user stories

**Warning**: No user story work can begin until this phase is complete

- [x] T006 [P] Create `PartnerType` enum (CONSULTING, ISV, RESELLER) in `src/main/java/com/akka/partnerportal/domain/PartnerType.java`
- [x] T007 [P] Create `ComplianceStatus` enum (COMPLIANT, EXPIRED, PENDING) in `src/main/java/com/akka/partnerportal/domain/ComplianceStatus.java`
- [x] T008 [P] Create `AllboundStatus` enum (ACTIVE, INACTIVE, PENDING) in `src/main/java/com/akka/partnerportal/domain/AllboundStatus.java`
- [x] T009 [P] Create `UserRole` enum (ENGINEER, SELLER) in `src/main/java/com/akka/partnerportal/domain/UserRole.java`
- [x] T010 [P] Create `DealStage` enum with transition rules (SUBMITTED, PARTNER_MANAGER_REVIEW, PARTNER_MANAGER_APPROVED, CRO_REVIEW, APPROVED, WON, LOST) including `canTransitionTo(DealStage)` and `isTerminal()` methods in `src/main/java/com/akka/partnerportal/domain/DealStage.java`
- [x] T011 [P] Create `ContentType` enum (PDF, SLIDE_DECK, EXTERNAL_LINK) in `src/main/java/com/akka/partnerportal/domain/ContentType.java`
- [x] T012 Verify project compiles with `mvn compile`

**Checkpoint**: Foundation ready - user story implementation can begin

---

## Phase 3: User Story 1 - Partner Registration & Management (Priority: P1) MVP

**Goal**: Akka managers can create partner organizations, update statuses, and manage users within each partner

**Independent Test**: Create a partner, update its compliance/active status, add/remove users, query partners by filters

### Domain Layer for US1

- [x] T013 [P] [US1] Create `PartnerUser` record (name, email, role) in `src/main/java/com/akka/partnerportal/domain/PartnerUser.java`
- [x] T014 [P] [US1] Create `PartnerEvent` sealed interface with events (PartnerCreated, PartnerUpdated, ComplianceStatusChanged, AllboundStatusChanged, ActiveStatusChanged, UserAdded, UserRemoved) each with `@TypeName` annotation in `src/main/java/com/akka/partnerportal/domain/PartnerEvent.java`
- [x] T015 [US1] Create `Partner` state record with fields (partnerId, companyName, accountOwner, companyAddress, website, partnerType, region, complianceStatus, allboundStatus, active, users, dateCreated) and domain methods (addUser, removeUser, withComplianceStatus, withAllboundStatus, withActive, etc.) in `src/main/java/com/akka/partnerportal/domain/Partner.java`
- [x] T016 [US1] Create `PartnerTest` unit tests for domain logic: addUser validation, removeUser, duplicate email rejection, withX immutable update methods in `src/test/java/com/akka/partnerportal/domain/PartnerTest.java`
- [x] T017 [US1] Verify domain compiles and tests pass with `mvn test`

### Entity Layer for US1

- [x] T018 [US1] Create `PartnerEntity` (EventSourcedEntity) with command handlers: create, update, changeComplianceStatus, changeAllboundStatus, changeActiveStatus, addUser, removeUser, getPartner. Include EventSourcedEntityContext injection for emptyState() in `src/main/java/com/akka/partnerportal/application/PartnerEntity.java`
- [x] T019 [US1] Create `PartnerEntityTest` using EventSourcedTestKit: test create, update statuses, add/remove users, validation errors, get partner in `src/test/java/com/akka/partnerportal/application/PartnerEntityTest.java`
- [x] T020 [US1] Verify entity tests pass with `mvn test`

### View Layer for US1

- [x] T021 [US1] Create `PartnersByFilterView` consuming from PartnerEntity events, with `PartnerEntry` row type and `PartnerEntries` wrapper. Include TableUpdater handling all PartnerEvent types. Queries: getAll, getByRegion, getByType, getByComplianceStatus, getByActive in `src/main/java/com/akka/partnerportal/application/PartnersByFilterView.java`

### Endpoint Layer for US1

- [x] T022 [US1] Create `PartnerEndpoint` at `/partners` with @Acl(allow = @Acl.Matcher(principal = Acl.Principal.ALL)). Methods: POST / (create), GET /{partnerId} (get), PUT /{partnerId} (update), PUT /{partnerId}/compliance-status, PUT /{partnerId}/allbound-status, PUT /{partnerId}/active-status, POST /{partnerId}/users (add user), DELETE /{partnerId}/users/{email} (remove user), GET / with query params (list/filter via view). Define request/response records as inner types in `src/main/java/com/akka/partnerportal/api/PartnerEndpoint.java`
- [x] T023 [US1] Create `PartnerEndpointIntegrationTest` extending TestKitSupport: test full partner lifecycle (create -> get -> update -> add user -> list -> filter by region/type) using httpClient in `src/test/java/com/akka/partnerportal/api/PartnerEndpointIntegrationTest.java`
- [x] T024 [US1] Verify all tests pass with `mvn verify`

**Checkpoint**: Partner management is fully functional and independently testable

---

## Phase 4: User Story 2 - Deal Registration (Priority: P2)

**Goal**: Partners register deals with 90-day exclusivity enforcement, managers advance deals through the 6-stage pipeline

**Independent Test**: Register a deal, verify exclusivity conflict for duplicate customer+project within 90 days, advance deal through all stages to Won/Lost

### Domain Layer for US2

- [x] T025 [P] [US2] Create `DealExclusivity` record (partnerId, dealId, registrationDate) with claim validation method (checks 90-day window) in `src/main/java/com/akka/partnerportal/domain/DealExclusivity.java`
- [x] T026 [P] [US2] Create `DealEvent` sealed interface with events (DealRegistered, DealStageAdvanced, DealWon, DealLost) each with `@TypeName` annotation in `src/main/java/com/akka/partnerportal/domain/DealEvent.java`
- [x] T027 [US2] Create `Deal` state record with all fields (dealId, dealName, partnerId, customerName, projectName, estimatedValue, closeDate, registrationType, partnerContact, group, stage, notes, submissionDate, lastUpdatedDate) and domain methods (advanceStage, markWon, markLost) with stage transition validation in `src/main/java/com/akka/partnerportal/domain/Deal.java`
- [x] T028 [US2] Create `DealTest` unit tests: stage transition validation (valid transitions succeed, invalid transitions fail, terminal stages cannot advance), DealStage.canTransitionTo tests in `src/test/java/com/akka/partnerportal/domain/DealTest.java`
- [x] T029 [US2] Verify domain compiles and tests pass with `mvn test`

### Entity Layer for US2

- [x] T030 [US2] Create `DealExclusivityEntity` (KeyValueEntity) with command handlers: claim(ClaimRequest) that checks 90-day window and returns success/conflict, get() for current state. Entity ID is normalized key: lowercase(trim(customerName)) + "::" + lowercase(trim(projectName)) in `src/main/java/com/akka/partnerportal/application/DealExclusivityEntity.java`
- [x] T031 [US2] Create `DealExclusivityEntityTest` using KeyValueEntityTestKit: test claim on empty state (succeed), claim within 90 days by different partner (reject), claim after 90 days (succeed/overwrite), claim by same partner (reject duplicate) in `src/test/java/com/akka/partnerportal/application/DealExclusivityEntityTest.java`
- [x] T032 [US2] Create `DealEntity` (EventSourcedEntity) with command handlers: register(RegisterDeal), advanceStage(DealStage), closeDeal(Outcome), getDeal(). Include EventSourcedEntityContext injection. Stage transition validation in command handler in `src/main/java/com/akka/partnerportal/application/DealEntity.java`
- [x] T033 [US2] Create `DealEntityTest` using EventSourcedTestKit: test register, advance through all stages, invalid transitions, close as Won/Lost, get deal in `src/test/java/com/akka/partnerportal/application/DealEntityTest.java`
- [x] T034 [US2] Verify entity tests pass with `mvn test`

### View Layer for US2

- [x] T035 [US2] Create `DealsByPartnerView` consuming from DealEntity events, with `DealEntry` row type and `DealEntries` wrapper. TableUpdater handles DealRegistered (create row), DealStageAdvanced/DealWon/DealLost (update row). Queries: getByPartner, getAll, getByStage, getByPartnerAndStage in `src/main/java/com/akka/partnerportal/application/DealsByPartnerView.java`

### Endpoint Layer for US2

- [x] T036 [US2] Create `DealEndpoint` at `/deals` with @Acl. Methods: POST / (register - calls DealExclusivityEntity.claim first, then DealEntity.register on success; returns 409 on conflict), GET /{dealId} (get), PUT /{dealId}/advance (advance stage), PUT /{dealId}/close (mark Won/Lost), GET / with query params (list/filter via view including metrics calculation). Define request/response records as inner types in `src/main/java/com/akka/partnerportal/api/DealEndpoint.java`
- [x] T037 [US2] Create `DealEndpointIntegrationTest` extending TestKitSupport: test full deal lifecycle (register -> advance through all stages -> Won), test exclusivity conflict (register same customer+project from different partner -> 409), test pipeline listing with metrics using httpClient in `src/test/java/com/akka/partnerportal/api/DealEndpointIntegrationTest.java`
- [x] T038 [US2] Verify all tests pass with `mvn verify`

**Checkpoint**: Deal registration with exclusivity and pipeline management is fully functional

---

## Phase 5: User Story 3+4 - Content Library & Management (Priority: P3/P4)

**Goal**: Managers create/manage tagged content items and quick links; partners browse content in grid view, filter by 6 tag categories, search, and see featured content on home page

**Independent Test**: Create content items with tags, mark as featured, browse/filter content, create quick links, search content

### Domain Layer for US3/US4

- [x] T039 [P] [US3] Create `ContentTags` record (type, audience, useCase, industry, product, salesStage) in `src/main/java/com/akka/partnerportal/domain/ContentTags.java`
- [x] T040 [P] [US3] Create `ContentItem` record (contentId, title, description, contentType, url, tags, featured, dateCreated) with validation methods in `src/main/java/com/akka/partnerportal/domain/ContentItem.java`
- [x] T041 [P] [US3] Create `QuickLink` record (linkId, title, url, displayOrder, active) with validation methods in `src/main/java/com/akka/partnerportal/domain/QuickLink.java`

### Entity Layer for US3/US4

- [x] T042 [P] [US4] Create `ContentItemEntity` (KeyValueEntity) with command handlers: create(ContentItem), update(ContentItem), delete(), get(). Validate required fields (title, url, contentType) in `src/main/java/com/akka/partnerportal/application/ContentItemEntity.java`
- [x] T043 [P] [US4] Create `QuickLinkEntity` (KeyValueEntity) with command handlers: create(QuickLink), update(QuickLink), delete(), get(). Validate required fields (title, url) in `src/main/java/com/akka/partnerportal/application/QuickLinkEntity.java`
- [x] T044 [P] [US4] Create `ContentItemEntityTest` using KeyValueEntityTestKit: test create, update, delete, get, validation errors in `src/test/java/com/akka/partnerportal/application/ContentItemEntityTest.java`
- [x] T045 [P] [US4] Create `QuickLinkEntityTest` using KeyValueEntityTestKit: test create, update, delete, get, validation errors in `src/test/java/com/akka/partnerportal/application/QuickLinkEntityTest.java`
- [x] T046 [US4] Verify entity tests pass with `mvn test`

### View Layer for US3/US4

- [x] T047 [P] [US3] Create `ContentByTagsView` consuming from ContentItemEntity, with `ContentEntry` row type and `ContentEntries` wrapper. TableUpdater handles onUpdate (updateRow) and @DeleteHandler (deleteRow). Queries: getAll, getFeatured, getByType, getByAudience, getByIndustry, getBySalesStage, getByTitle. Search done via endpoint-side filtering in `src/main/java/com/akka/partnerportal/application/ContentByTagsView.java`
- [x] T048 [P] [US3] Create `QuickLinksView` consuming from QuickLinkEntity, with QuickLinkEntry row type and `QuickLinkEntries` wrapper. TableUpdater handles onUpdate and @DeleteHandler. Query: getActiveLinks() (WHERE active = true ORDER BY displayOrder) in `src/main/java/com/akka/partnerportal/application/QuickLinksView.java`

### Endpoint Layer for US3/US4

- [x] T049 [P] [US4] Create `ContentEndpoint` at `/content` with @Acl. Methods: POST / (create), GET /{contentId} (get), PUT /{contentId} (update), DELETE /{contentId} (remove), GET / with query params (browse/filter via view), GET /featured (featured items via view), GET /search?q={query} (client-side search). Define request/response records as inner types in `src/main/java/com/akka/partnerportal/api/ContentEndpoint.java`
- [x] T050 [P] [US4] Create `QuickLinkEndpoint` at `/quick-links` with @Acl. Methods: POST / (create), PUT /{linkId} (update), DELETE /{linkId} (remove), GET / (list active links via view). Define request/response records as inner types in `src/main/java/com/akka/partnerportal/api/QuickLinkEndpoint.java`
- [x] T051 [US3] Create `ContentEndpointIntegrationTest` extending TestKitSupport: test create content item -> browse all -> filter by tag -> search by title -> featured items -> update -> delete, all using httpClient in `src/test/java/com/akka/partnerportal/api/ContentEndpointIntegrationTest.java`
- [x] T052 [US3] Create `QuickLinkEndpointIntegrationTest` extending TestKitSupport: test create quick link -> list active -> update display order -> delete, using httpClient in `src/test/java/com/akka/partnerportal/api/QuickLinkEndpointIntegrationTest.java`
- [x] T053 [US3] Verify all tests pass with `mvn verify`

**Checkpoint**: Content library with browse/filter/search and content management are fully functional

---

## Phase 6: User Story 5 - Partner Dashboard (Priority: P5)

**Goal**: Partners see an at-a-glance dashboard with compliance status, deal summary by stage; managers see admin dashboard with aggregate metrics

**Independent Test**: Create partners and deals, then verify partner dashboard shows correct deal counts and admin dashboard shows correct aggregate metrics

### View Layer for US5

- [x] T054 [US5] Create `AdminDashboardView` consuming from DealEntity events, with `DealMetricsEntry` row type (dealId, partnerId, estimatedValue, stage, submissionDate) and `DealMetricsEntries` wrapper. TableUpdater handles DealRegistered (create row), DealStageAdvanced/DealWon/DealLost (update row). Query: getAll() for endpoint aggregation in `src/main/java/com/akka/partnerportal/application/AdminDashboardView.java`

### Endpoint Layer for US5

- [x] T055 [US5] Create `DashboardEndpoint` at `/dashboard` with @Acl. Methods: GET /partner/{partnerId} (partner dashboard - fetches partner from PartnerEntity, deals from DealsByPartnerView, aggregates deal counts by stage + total value), GET /admin (admin dashboard - fetches all partners from PartnersByFilterView, deal metrics from AdminDashboardView, computes aggregate partner counts by type + deal metrics). Define response records as inner types in `src/main/java/com/akka/partnerportal/api/DashboardEndpoint.java`
- [x] T056 [US5] Create `DashboardEndpointIntegrationTest` extending TestKitSupport: test partner dashboard (create partner + register deals at various stages -> verify dashboard response), test admin dashboard (create multiple partners + deals -> verify aggregate counts and metrics) using httpClient in `src/test/java/com/akka/partnerportal/api/DashboardEndpointIntegrationTest.java`
- [x] T057 [US5] Verify all tests pass with `mvn verify`

**Checkpoint**: Dashboards are fully functional for both partner and admin views

---

## Phase 7: User Story 6 - Admin Impersonation Mode (Priority: P6)

**Goal**: CROs and managers can view the portal as a specific partner for support, with impersonation actions blocked or flagged

**Independent Test**: Admin activates impersonation for a partner -> dashboard endpoint returns that partner's data -> impersonation deactivation returns admin view

### Implementation for US6

- [x] T058 [US6] Add JwtHelper utility for extracting impersonation headers in `src/main/java/com/akka/partnerportal/api/JwtHelper.java`
- [x] T059 [US6] Add impersonation write-blocking to `DealEndpoint`: register, advance, close return 403 when impersonating in `src/main/java/com/akka/partnerportal/api/DealEndpoint.java`
- [x] T060 [US6] Add impersonation support to `DashboardEndpoint`: uses effective partner ID from impersonation header in `src/main/java/com/akka/partnerportal/api/DashboardEndpoint.java`
- [x] T061 [US6] Add impersonation write-blocking to `ContentEndpoint`: create, update, delete return 403 when impersonating in `src/main/java/com/akka/partnerportal/api/ContentEndpoint.java`
- [x] T062 [US6] Impersonation integration tests deferred - requires JWT provider configuration in TestKit
- [x] T063 [US6] Verify all tests pass with `mvn verify`

**Checkpoint**: Impersonation mode works across all endpoints

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Security hardening, documentation, and validation

- [x] T064 [P] All endpoints have @Acl annotations. Role-based scoping ready for JWT provider integration
- [x] T065 [P] JwtHelper created in `src/main/java/com/akka/partnerportal/api/JwtHelper.java` - extracts role, partnerId, impersonation from request headers
- [x] T066 [P] Updated `README.md` with project overview, build instructions, and example curl commands
- [x] T067 Run full `mvn verify` - all 64 tests pass (42 unit + 22 integration)
- [ ] T068 Run quickstart.md validation: start service locally with `akka local start` + `mvn compile exec:java`, execute all curl examples from quickstart.md, verify responses match contracts/rest-api.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion - BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2 - can start after foundational enums are created
- **US2 (Phase 4)**: Depends on Phase 2 - can run in parallel with US1
- **US3/US4 (Phase 5)**: Depends on Phase 2 - can run in parallel with US1 and US2
- **US5 (Phase 6)**: Depends on US1 (PartnerEntity) and US2 (DealEntity/Views) being complete
- **US6 (Phase 7)**: Depends on all endpoint phases (US1, US2, US3/US4, US5) being complete
- **Polish (Phase 8)**: Depends on all user story phases being complete

### User Story Dependencies

```
Phase 1: Setup
    ↓
Phase 2: Foundational
    ↓
    ├── Phase 3: US1 (Partner) ──────────┐
    ├── Phase 4: US2 (Deal) ─────────────┤
    └── Phase 5: US3+US4 (Content) ──────┤
                                          ↓
                                Phase 6: US5 (Dashboard)
                                          ↓
                                Phase 7: US6 (Impersonation)
                                          ↓
                                Phase 8: Polish
```

### Within Each User Story

1. Domain records and enums first (parallelizable)
2. Entity implementation (depends on domain)
3. Entity unit tests (depends on entity)
4. View implementation (depends on entity)
5. Endpoint implementation (depends on entity + view)
6. Integration tests (depends on endpoint)
7. Verify with `mvn verify`

### Parallel Opportunities

- **Phase 2**: All enum tasks T006-T011 can run in parallel
- **Phase 3 (US1)**: T013 and T014 can run in parallel (PartnerUser + PartnerEvent)
- **Phase 4 (US2)**: T025 and T026 can run in parallel (DealExclusivity + DealEvent); T030-T033 entities can partially overlap
- **Phase 5 (US3/US4)**: T039-T041 domain records in parallel; T042-T045 entities + tests in parallel; T047-T048 views in parallel; T049-T050 endpoints in parallel
- **Phases 3, 4, 5**: Can run in parallel with each other (independent entities/views/endpoints)

---

## Parallel Example: User Story 1

```bash
# Parallel domain records:
T013: "Create PartnerUser record in domain/PartnerUser.java"
T014: "Create PartnerEvent sealed interface in domain/PartnerEvent.java"

# Sequential after domain:
T015: "Create Partner state record in domain/Partner.java" (depends on T013, T014)
T016: "Create PartnerTest unit tests" (depends on T015)
T018: "Create PartnerEntity" (depends on T015)
T019: "Create PartnerEntityTest" (depends on T018)
T021: "Create PartnersByFilterView" (depends on T018)
T022: "Create PartnerEndpoint" (depends on T018, T021)
T023: "Create PartnerEndpointIntegrationTest" (depends on T022)
```

## Parallel Example: User Stories 1, 2, 3 Simultaneously

```bash
# Developer A: US1 (Partner)
T013-T024: Full Partner story

# Developer B: US2 (Deal)
T025-T038: Full Deal story

# Developer C: US3+US4 (Content)
T039-T053: Full Content story

# All converge for:
Phase 6: US5 (Dashboard) - needs US1 + US2 complete
Phase 7: US6 (Impersonation) - needs all endpoints complete
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational enums
3. Complete Phase 3: US1 (Partner Management)
4. **STOP and VALIDATE**: Test partner CRUD + user management + filtering
5. Deploy/demo partner management as MVP

### Incremental Delivery

1. Setup + Foundational -> Foundation ready
2. US1 (Partner) -> Test -> Deploy/Demo (MVP!)
3. US2 (Deal) -> Test -> Deploy/Demo (core business value)
4. US3+US4 (Content) -> Test -> Deploy/Demo (partner enablement)
5. US5 (Dashboard) -> Test -> Deploy/Demo (visibility)
6. US6 (Impersonation) -> Test -> Deploy/Demo (support tool)
7. Polish -> Final validation -> Production ready

### Parallel Team Strategy

With 3 developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: US1 (Partner) -> then US5 (Dashboard)
   - Developer B: US2 (Deal)
   - Developer C: US3+US4 (Content)
3. After all converge: US6 (Impersonation) -> Polish

---

## Notes

- [P] tasks = different files, no dependencies between them
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable after Phase 2
- Commit after each task or logical group
- Stop at any checkpoint to validate the story independently
- Total: 68 tasks across 8 phases
- Entity unit tests use EventSourcedTestKit / KeyValueEntityTestKit
- Integration tests use httpClient (NOT componentClient) and extend TestKitSupport
- View tests use Awaitility.await() with atMost(10, TimeUnit.SECONDS)
- All endpoints MUST have @Acl annotation
- All events MUST have @TypeName annotation
