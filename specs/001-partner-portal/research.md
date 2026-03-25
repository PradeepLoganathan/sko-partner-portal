# Research: Akka Partner Portal

**Branch**: `001-partner-portal` | **Date**: 2026-03-25

## R-001: Deal Exclusivity Enforcement Strategy

**Decision**: Use a dedicated Key Value Entity (`DealExclusivityEntity`) keyed by normalized `customerName|projectName` to enforce the 90-day exclusivity window.

**Rationale**: Views are eventually consistent, meaning two concurrent deal registrations for the same customer+project could both pass a view-based check before either is indexed. A Key Value Entity keyed by the normalized combo serializes all operations for a given customer+project pair, guaranteeing first-write-wins semantics.

**Alternatives considered**:
- **View-based check**: Query a view before creating the deal. Rejected because eventual consistency could allow race conditions.
- **Workflow orchestration**: Use a Workflow to coordinate the check and creation. Rejected as over-engineered for a two-step operation that the endpoint can handle directly.

**Pattern**:
1. Endpoint receives deal registration request
2. Endpoint calls `DealExclusivityEntity.claim(partnerId)` with entity ID = `lowercase(trim(customerName)) + "|" + lowercase(trim(projectName))`
3. Entity checks: if no existing claim or claim expired (>90 days) -> update state and allow; otherwise reject
4. If claim succeeds, endpoint creates the deal via `DealEntity`
5. If claim fails, endpoint returns exclusivity conflict error

## R-002: Entity Type Selection

**Decision**: Use Event Sourced Entities for Partner and Deal; Key Value Entities for Content, QuickLink, and DealExclusivity.

**Rationale**:
- **Partner (ESE)**: Need audit trail for compliance changes, user additions/removals, and status changes. Events enable views to react to specific changes (e.g., compliance expiry notifications).
- **Deal (ESE)**: Need audit trail for stage transitions through the pipeline. Events like `DealStageAdvanced` carry the from/to stages, enabling pipeline analytics.
- **ContentItem (KVE)**: Simple CRUD with no audit trail requirement. Content is created, updated, or deleted. No need to track change history.
- **QuickLink (KVE)**: Simple CRUD. No audit trail needed.
- **DealExclusivity (KVE)**: Stores latest claim only (partnerId + date). Previous claims are irrelevant once expired.

**Alternatives considered**:
- Making ContentItem an ESE: Rejected because there's no business requirement to track content change history.
- Using a single PartnerEntity for users and partner data: Chosen because users are a small collection (typically <50 per partner) and managing them within the partner entity keeps the data model simple.

## R-003: View Architecture

**Decision**: Six views covering all query requirements.

| View | Source | Purpose |
|------|--------|---------|
| PartnersByFilterView | PartnerEntity (ESE) | Query partners by region, type, compliance, active status |
| DealsByPartnerView | DealEntity (ESE) | Query deals by partner, group, stage, date range + metrics |
| ContentByTagsView | ContentItemEntity (KVE) | Browse/filter content by 6 tag categories, featured flag |
| ContentSearchView | ContentItemEntity (KVE) | Full-text search across title, description, tags |
| QuickLinksView | QuickLinkEntity (KVE) | List active quick links ordered by display order |
| AdminDashboardView | DealEntity (ESE) | Aggregate deal metrics (count, avg value, total value) across all partners |

**Rationale**: Each view has a focused purpose matching a specific UI requirement. ContentSearchView is separate from ContentByTagsView because search and tag-filtering have different query patterns.

**Alternatives considered**:
- Combining ContentByTagsView and ContentSearchView: Rejected because combining search and structured filtering in one view complicates the query logic.
- A separate DealSummaryView for dashboard: Merged into DealsByPartnerView (partner-level) and AdminDashboardView (global-level) to avoid redundancy.

## R-004: Package and Naming Convention

**Decision**: Use `com.akka.partnerportal` as the base package with `domain`, `application`, and `api` sub-packages.

**Rationale**: The existing skeleton uses `com.example` which is a placeholder. `com.akka.partnerportal` aligns with the Akka naming conventions and the project name.

**Entity naming**: Follow the Akka convention of `{DomainName}Entity`, `{DomainName}Event`, `{Purpose}View`, `{DomainName}Endpoint`.

## R-005: Frontend Serving Strategy

**Decision**: Serve the Angular frontend as static content from the Akka service.

**Rationale**: Akka SDK supports serving static resources via `HttpResponses.staticResource()`. Bundling the Angular build output (`dist/`) into the service's classpath allows a single deployment unit. This simplifies deployment and avoids CORS configuration.

**Alternatives considered**:
- Separate frontend deployment (CDN/S3): Viable for large-scale production but adds deployment complexity. Can migrate later if needed.
- Server-side rendering: Not applicable for Angular SPA architecture.

**Implementation**: Place Angular build output in `src/main/resources/static/` and serve via a catch-all endpoint.

## R-006: Authentication & Authorization

**Decision**: Use JWT claims for role-based access. Roles extracted from JWT token claims.

**Rationale**: The spec states JWT tokens are issued by an external identity provider. Akka SDK supports JWT validation and claim extraction via `requestContext()` in `AbstractHttpEndpoint`.

**Role mapping**:
- `role=partner_user` + `partner_id=<id>` + `user_role=engineer|seller` -> Partner user scoped to their organization
- `role=manager` -> Akka partner manager with full access
- `role=cro` -> Akka CRO with deal approval authority
- Impersonation: `impersonate_partner_id=<id>` claim (set by auth provider when impersonation is active)

## R-007: File Upload Strategy

**Decision**: Store file metadata in ContentItemEntity; actual files stored externally. The content URL points to the external storage location.

**Rationale**: The spec assumption states "File uploads (PDFs, slide decks) are stored in an external object store; the system stores a reference/URL." Akka entities are optimized for structured data, not binary blobs.

**Implementation**: The ContentEndpoint accepts multipart form data, uploads the file to the configured object store (e.g., S3), and stores the resulting URL in the ContentItemEntity. For MVP, files can be stored on the local filesystem or a simple object store.
