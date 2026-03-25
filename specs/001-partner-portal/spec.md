# Feature Specification: Akka Partner Portal

**Feature Branch**: `001-partner-portal`
**Created**: 2026-03-25
**Status**: Draft
**Input**: User description: "A unified, reactive B2B portal for Akka Partners (Consulting, ISV, Reseller) with partner management, deal registration, and a content library."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Partner Registration & Management (Priority: P1)

An Akka partner manager onboards a new partner organization by entering their company details: company name, account owner, company address, website, and partner type (Consulting, ISV, Reseller). The manager can later update the partner's region, compliance status, and active status. The manager can add users (engineers and sellers) to the partner organization. There is no concept of partner tiers.

**Why this priority**: Every other feature depends on partners existing in the system. Without partner management, there are no users, no deal registrations, and no content access.

**Independent Test**: Can be fully tested by creating a partner, updating its status, and adding users. Delivers the foundational partner directory.

**Acceptance Scenarios**:

1. **Given** no partner exists, **When** a manager creates a partner with company name "Acme Consulting", type "Consulting", and region "APAC-South", **Then** the partner is created with a creation timestamp.
2. **Given** a partner exists, **When** a manager adds a user with name, email, and role (Engineer or Seller), **Then** the user is associated with that partner and can access the portal.
3. **Given** a partner exists, **When** a manager updates the compliance status to "Expired", **Then** the compliance status is updated and the expiry is recorded.
4. **Given** a partner exists, **When** a manager updates the Allbound status, **Then** the status is persisted and visible on the partner profile.

---

### User Story 2 - Deal Registration (Priority: P2)

A partner engineer or seller registers a new deal opportunity through a multi-step form. They provide a deal name, customer name, project name, estimated deal value, close date, registration type, partner contact, group, and relevant notes. The deal enters a pipeline: Submitted -> Partner Manager Review -> Partner Manager Approved -> CRO Review -> Approved -> Won/Lost. Only one partner can register a specific customer name + project name combination within a 90-day window (exclusivity rule). Partners can view and track the status of their registered deals, with filtering by partner company, group, stage, and date range.

**Why this priority**: Deal registration is the primary revenue-generating activity on the portal. It directly drives partner engagement and business outcomes.

**Independent Test**: Can be fully tested by submitting a deal, checking the exclusivity rule, and advancing a deal through the pipeline stages.

**Acceptance Scenarios**:

1. **Given** a partner user is logged in, **When** they submit a deal with deal name "BigCorp - Cloud Migration - Acme", customer "BigCorp", project "Cloud Migration", estimated value $500,000, close date, registration type, partner contact, and group, **Then** the deal is created in "Submitted" stage and the partner can see it in their deal list.
2. **Given** Partner A registered a deal for "BigCorp" + "Cloud Migration" 30 days ago, **When** Partner B tries to register the same customer + project combo, **Then** the registration is rejected with a message indicating an exclusivity conflict.
3. **Given** Partner A registered a deal for "BigCorp" + "Cloud Migration" 91 days ago, **When** Partner B tries to register the same customer + project combo, **Then** the registration succeeds because the 90-day exclusivity window has expired.
4. **Given** a deal is in "Submitted" stage, **When** an Akka manager advances it to "Partner Manager Review", **Then** the deal stage updates and the partner can see the new status.
5. **Given** a deal is in "Partner Manager Review" stage, **When** an Akka partner manager approves it, **Then** the deal moves to "Partner Manager Approved" stage.
6. **Given** a deal is in "Partner Manager Approved" stage, **When** the deal is advanced to CRO Review, **Then** the deal moves to "CRO Review" stage.
7. **Given** a deal is in "CRO Review" stage, **When** an Akka CRO approves it, **Then** the deal moves to "Approved" stage.
8. **Given** a deal is in "Approved" stage, **When** an Akka manager marks it as "Won" or "Lost", **Then** the deal reaches its terminal stage and the outcome is recorded.

---

### User Story 3 - Content Library ("The Locker") (Priority: P3)

Partners browse and discover content resources (slide decks, PDFs, and links to external sites such as GitHub repos). Content is tagged by type (training material, case study, data sheet, etc.), audience (architect, marketing, etc.), use case, industry, product, and sales stage. The home page features curated "featured content." Partners can filter content by tags to find relevant resources for their sales and technical activities.

**Why this priority**: Content distribution is a key value proposition for partner enablement. Partners need easy access to sales and technical materials to be effective.

**Independent Test**: Can be fully tested by browsing the content library, filtering by tags, and verifying featured content appears on the home page.

**Acceptance Scenarios**:

1. **Given** a partner user visits the content library, **When** they load the home page, **Then** they see featured content items prominently displayed, a Quick Links sidebar with curated links to key resources (e.g., Deal Registration, Documentation, Trust Center), and a search bar.
2. **Given** a partner user is on the home page, **When** they type a search query into the search bar, **Then** they see matching content items, resources, and quick links.
3. **Given** content is tagged with use case "AI/ML" and industry "Healthcare", **When** a partner filters by use case "AI/ML", **Then** only content tagged with "AI/ML" appears in the grid card view.
4. **Given** content is tagged with sales stage "Discovery", **When** a partner filters by sales stage "Discovery" and industry "Financial Services", **Then** only content matching both tags appears.
5. **Given** a content item is a link to a GitHub repo, **When** a partner clicks on it, **Then** they are directed to the external URL.
6. **Given** a content item is a PDF or slide deck, **When** a partner clicks on it, **Then** they can download or view the file.

---

### User Story 4 - Content Management (Priority: P4)

Akka partner managers upload and manage content available to partners. They can add new content items (PDFs, slide decks, or external links), tag them with use case, industry, and sales stage metadata, and mark items as "featured" for the home page. Managers can also update or remove existing content.

**Why this priority**: Content management is the admin counterpart to the content library. Without it, there is no content for partners to consume. It's ranked below the library because initial content can be seeded directly.

**Independent Test**: Can be fully tested by uploading a content item, tagging it, marking it as featured, and verifying it appears correctly in the content library.

**Acceptance Scenarios**:

1. **Given** a manager is logged in, **When** they upload a PDF with title "Akka Platform Overview", tags (use case: "Platform", industry: "General", sales stage: "Discovery"), **Then** the content item is created and visible in the library.
2. **Given** a manager is logged in, **When** they add an external link to "https://github.com/akka/akka-samples" with appropriate tags, **Then** the link is available as a content item in the library.
3. **Given** a content item exists, **When** a manager marks it as "featured", **Then** it appears in the featured section on the content library home page.
4. **Given** a content item exists, **When** a manager updates its tags or title, **Then** the changes are reflected immediately in the library.
5. **Given** a content item exists, **When** a manager removes it, **Then** it is no longer visible to partners in the library.

---

### User Story 5 - Partner Dashboard (Priority: P5)

Partners see an "at-a-glance" dashboard when they log in showing their organization's compliance status, active status, number of active deals by stage, and recently accessed content. Akka partner managers see an admin dashboard with aggregate metrics across all partners.

**Why this priority**: The dashboard is a convenience/engagement feature that aggregates data from other features. It requires partners, deals, and content to already exist.

**Independent Test**: Can be fully tested by creating partners and deals, then verifying the dashboard accurately reflects the current state.

**Acceptance Scenarios**:

1. **Given** a partner user logs in, **When** they view their dashboard, **Then** they see their organization's compliance status, active status, and region.
2. **Given** a partner has 3 deals in "Submitted", 2 in "Partner Manager Review", and 1 in "Approved", **When** they view the dashboard, **Then** they see a summary of deals by stage.
3. **Given** an Akka manager logs in, **When** they view the admin dashboard, **Then** they see aggregate partner counts by type, total active deals, and recent deal activity.

---

### User Story 6 - Admin Impersonation Mode (Priority: P6)

Akka CROs and partner managers can activate "Impersonation Mode" to view the portal exactly as a specific partner sees it. This allows them to troubleshoot issues and provide support without requiring the partner to share their screen.

**Why this priority**: This is a support and operational tool. While valuable, the portal must be functional first before impersonation becomes useful.

**Independent Test**: Can be fully tested by an admin activating impersonation for a partner and verifying they see the same dashboard, deals, and content as that partner.

**Acceptance Scenarios**:

1. **Given** an Akka manager is logged in, **When** they activate impersonation mode for partner "Acme Consulting", **Then** they see the portal exactly as an Acme Consulting user would, including their dashboard, deals, and content.
2. **Given** a manager is in impersonation mode, **When** they deactivate impersonation, **Then** they return to their normal admin view.
3. **Given** a manager is in impersonation mode, **When** they attempt to modify data (e.g., register a deal), **Then** the action is blocked or clearly flagged as an impersonated action.

---

### Edge Cases

- What happens when a partner's compliance expires while they have active deals? Deals remain active but the partner profile shows expired compliance; managers receive a notification.
- What happens when a deal's 90-day exclusivity window expires while the deal is still in review? The exclusivity only governs new registrations. Existing deals in progress are unaffected.
- What happens when a manager tries to delete a partner that has active deals? The deletion is blocked until all deals reach a terminal state (Won/Lost) or are manually closed.
- What happens when content is removed while a partner has it bookmarked or recently accessed? The content disappears from their view; any bookmarks show "Content no longer available."
- What happens when two partners try to register the same customer + project at the exact same time? The system enforces first-write-wins; the second submission receives an exclusivity conflict error.
- What happens when a partner user is removed from a partner organization? Their portal access is revoked, but any deals they registered remain associated with the partner organization.

## Requirements *(mandatory)*

### Functional Requirements

**Partner Management**

- **FR-001**: System MUST allow Akka managers to create partner organizations with company name, account owner, company address, website, partner type (Consulting/ISV/Reseller), and region.
- **FR-002**: System MUST record the creation date for newly created partners and set them as active by default.
- **FR-003**: System MUST allow managers to update a partner's active status, compliance status, and Allbound status.
- **FR-004**: System MUST allow managers to add, remove, and list users within a partner organization, each with a name, email, and role (Engineer or Seller).
- **FR-005**: System MUST support querying partners by region, compliance status, active status, and partner type.

**Deal Registration**

- **FR-006**: System MUST allow authenticated partner users to register deals with deal name, customer name, project name, estimated value, close date, registration type, partner contact, group, and notes.
- **FR-007**: System MUST enforce a 90-day exclusivity window: only one partner can register a given customer name + project name combination within any rolling 90-day period. Matching is case-insensitive with trimmed whitespace.
- **FR-008**: System MUST support a deal pipeline with stages: Submitted, Partner Manager Review, Partner Manager Approved, CRO Review, Approved, Won, Lost. Won and Lost are terminal stages.
- **FR-009**: System MUST allow Akka partner managers to advance deals from Submitted through Partner Manager Approved, and Akka CROs to advance deals from CRO Review to Approved. Managers can mark Approved deals as Won or Lost.
- **FR-010**: System MUST allow partners to view all deals associated with their organization in a paginated table, with filtering by partner company, group, stage, and date range. The pipeline view MUST show summary metrics: number of deals, average deal size, and total value.
- **FR-011**: System MUST associate each deal with the registering partner organization and record the submission timestamp.

**Content Library & Home Page**

- **FR-012**: System MUST store content items with a title, description, content type (PDF, slide deck, external link), URL or file reference, and metadata tags across six categories: type (training material, case study, data sheet, etc.), audience (architect, marketing, etc.), use case, industry, product, and sales stage.
- **FR-013**: System MUST support marking content items as "featured" for prominent display on the home page.
- **FR-014**: System MUST provide a Quick Links section on the home page with manager-curated links to key resources (e.g., Deal Registration, Documentation, Trust Center).
- **FR-015**: System MUST provide a search bar that searches across content items and quick links by title, description, and tags.
- **FR-016**: System MUST allow partners to browse all available content in a grid card view and filter by any combination of tag categories (type, audience, use case, industry, product, sales stage).
- **FR-017**: System MUST allow Akka managers to create, update, and remove content items.
- **FR-018**: System MUST support both file uploads (PDFs, slide decks) and external URLs (e.g., GitHub repositories) as content items.

**Dashboard**

- **FR-019**: System MUST provide partners with a dashboard showing their compliance status, active status, and deal summary by stage.
- **FR-020**: System MUST provide Akka managers with an admin dashboard showing aggregate partner and deal metrics.

**Security & Access Control**

- **FR-021**: System MUST authenticate users via JWT tokens.
- **FR-022**: System MUST enforce role-based access: partner users can only view their own organization's data; managers and CROs can view and manage all data.
- **FR-023**: System MUST support an impersonation mode allowing authorized CROs and managers to view the portal as a specific partner.
- **FR-024**: System MUST log all impersonation sessions for audit purposes.

### Key Entities

- **Partner**: Represents a partner organization. Key attributes: company name, account owner, company address, website, partner type (Consulting/ISV/Reseller), region, compliance status, Allbound status, active status, list of users, date created.
- **Deal**: Represents a registered deal/opportunity. Key attributes: deal ID, deal name, partner ID, customer name, project name, estimated value, close date, registration type, partner contact, group, stage (Submitted/Partner Manager Review/Partner Manager Approved/CRO Review/Approved/Won/Lost), notes, submission date, last updated date. Subject to 90-day exclusivity rule on customer name + project name (case-insensitive, trimmed whitespace).
- **Content Item**: Represents a resource in the content library. Key attributes: title, description, content type (PDF/Slide Deck/External Link), file reference or URL, tags (type, audience, use case, industry, product, sales stage), featured flag, created date.
- **Quick Link**: A curated link on the home page. Key attributes: title, URL, display order, active flag. Managed by Akka managers.
- **Partner User**: A user belonging to a partner organization. Key attributes: name, email, role (Engineer/Seller), associated partner ID.

## Clarifications

### Session 2026-03-25

- Q: What are the exact deal pipeline stages? → A: 6 stages: Submitted -> Partner Manager Review -> Partner Manager Approved -> CRO Review -> Approved -> Won/Lost
- Q: How should customer+project names be matched for exclusivity? → A: Case-insensitive with trimmed whitespace
- Q: Which additional deal fields from the existing system should be included? → A: All - Deal Name, Close Date, Registration Type, Partner Contact, and Group
- Q: Which home page features from the existing system to include? → A: Quick Links + Search (no personalized Pins for now)
- Q: Content and deal display patterns? → A: Grid card view for content + paginated table for deals (matches existing system)

## Assumptions

- **Allbound status** is a simple text/enum field on the partner profile (e.g., "Active", "Inactive", "Pending") and does not require integration with the Allbound PRM platform. If integration is needed in the future, it can be added as a separate feature.
- **Partner onboarding** is manager-driven: Akka partner managers create partner organizations and add users. Partners do not self-register.
- **Deal stage transitions** are linear and manager-controlled. Partners submit deals; managers advance them through the pipeline.
- **Content storage**: File uploads (PDFs, slide decks) are stored in an external object store; the system stores a reference/URL. The content entity itself does not store binary data.
- **Authentication**: JWT tokens are issued by an external identity provider. The portal validates tokens but does not manage user credentials directly.
- **Single region deployment** initially; multi-region can be added later.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Partners can register a new deal in under 3 minutes through the multi-step form.
- **SC-002**: The 90-day exclusivity check returns a result (accepted or conflict) within 2 seconds of deal submission.
- **SC-003**: Content library search and filtering returns results within 1 second for libraries with up to 1,000 content items.
- **SC-004**: Partners can find relevant content using tag filters with no more than 2 filter selections on average.
- **SC-005**: 95% of partner users can successfully submit a deal registration on their first attempt without support.
- **SC-006**: Akka managers can onboard a new partner organization (including adding at least one user) in under 5 minutes.
- **SC-007**: The partner dashboard loads in under 2 seconds, showing up-to-date deal and status information.
- **SC-008**: System supports 500 concurrent partner users without performance degradation.
- **SC-009**: Impersonation mode accurately reflects the target partner's view with 100% fidelity (same data, same permissions).
