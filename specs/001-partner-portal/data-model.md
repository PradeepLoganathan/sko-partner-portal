# Data Model: Akka Partner Portal

**Branch**: `001-partner-portal` | **Date**: 2026-03-25

## Entities

### Partner (Event Sourced Entity)

**Entity ID**: UUID (generated on creation)

**State**: `Partner` record

| Field | Type | Description |
|-------|------|-------------|
| partnerId | String | Entity ID |
| companyName | String | Partner organization name |
| accountOwner | String | Account owner name |
| companyAddress | String | Physical address |
| website | String | Company website URL |
| partnerType | PartnerType enum | CONSULTING, ISV, RESELLER |
| region | String | Geographic region (e.g., "APAC-South") |
| complianceStatus | ComplianceStatus enum | COMPLIANT, EXPIRED, PENDING |
| allboundStatus | AllboundStatus enum | ACTIVE, INACTIVE, PENDING |
| active | boolean | Whether partner is active |
| users | List\<PartnerUser\> | Users belonging to this partner |
| dateCreated | Instant | Creation timestamp |

**Nested Record**: `PartnerUser`

| Field | Type | Description |
|-------|------|-------------|
| name | String | User full name |
| email | String | User email (unique within partner) |
| role | UserRole enum | ENGINEER, SELLER |

**Events**: `PartnerEvent` sealed interface

| Event | TypeName | Fields |
|-------|----------|--------|
| PartnerCreated | "partner-created" | companyName, accountOwner, companyAddress, website, partnerType, region, dateCreated |
| PartnerUpdated | "partner-updated" | companyName, accountOwner, companyAddress, website, region |
| ComplianceStatusChanged | "compliance-status-changed" | newStatus, changedAt |
| AllboundStatusChanged | "allbound-status-changed" | newStatus, changedAt |
| ActiveStatusChanged | "active-status-changed" | active, changedAt |
| UserAdded | "user-added" | name, email, role |
| UserRemoved | "user-removed" | email |

**Validation Rules**:
- companyName: required, non-empty
- email: must be valid format, unique within partner's user list
- partnerType: must be one of CONSULTING, ISV, RESELLER
- Cannot add duplicate user (same email)
- Cannot remove non-existent user

---

### Deal (Event Sourced Entity)

**Entity ID**: UUID (generated on creation)

**State**: `Deal` record

| Field | Type | Description |
|-------|------|-------------|
| dealId | String | Entity ID |
| dealName | String | Descriptive deal name |
| partnerId | String | ID of registering partner |
| customerName | String | Customer organization name |
| projectName | String | Project name |
| estimatedValue | long | Deal value in cents |
| closeDate | LocalDate | Expected close date |
| registrationType | String | Type of registration |
| partnerContact | String | Contact person at partner |
| group | String | Deal grouping category |
| stage | DealStage enum | Current pipeline stage |
| notes | String | Additional notes |
| submissionDate | Instant | When deal was submitted |
| lastUpdatedDate | Instant | Last stage change timestamp |

**Enum**: `DealStage`

```
SUBMITTED -> PARTNER_MANAGER_REVIEW -> PARTNER_MANAGER_APPROVED -> CRO_REVIEW -> APPROVED -> WON | LOST
```

| Value | Terminal | Transitions To |
|-------|----------|----------------|
| SUBMITTED | No | PARTNER_MANAGER_REVIEW |
| PARTNER_MANAGER_REVIEW | No | PARTNER_MANAGER_APPROVED |
| PARTNER_MANAGER_APPROVED | No | CRO_REVIEW |
| CRO_REVIEW | No | APPROVED |
| APPROVED | No | WON, LOST |
| WON | Yes | (none) |
| LOST | Yes | (none) |

**Events**: `DealEvent` sealed interface

| Event | TypeName | Fields |
|-------|----------|--------|
| DealRegistered | "deal-registered" | dealName, partnerId, customerName, projectName, estimatedValue, closeDate, registrationType, partnerContact, group, notes, submissionDate |
| DealStageAdvanced | "deal-stage-advanced" | fromStage, toStage, advancedAt |
| DealWon | "deal-won" | wonAt |
| DealLost | "deal-lost" | lostAt |

**Validation Rules**:
- dealName: required, non-empty
- customerName: required, non-empty
- projectName: required, non-empty
- estimatedValue: must be > 0
- Stage transitions must follow the defined order (cannot skip stages)
- Terminal stages (WON, LOST) cannot be advanced further

---

### DealExclusivity (Key Value Entity)

**Entity ID**: `lowercase(trim(customerName)) + "|" + lowercase(trim(projectName))`

**State**: `DealExclusivity` record

| Field | Type | Description |
|-------|------|-------------|
| partnerId | String | Partner who holds the exclusivity |
| dealId | String | Associated deal ID |
| registrationDate | Instant | When the claim was made |

**Validation Rules**:
- If no existing claim -> allow
- If existing claim and registrationDate > 90 days ago -> allow (expired, overwrite)
- If existing claim and registrationDate <= 90 days ago and different partnerId -> reject (exclusivity conflict)
- If existing claim and registrationDate <= 90 days ago and same partnerId -> reject (duplicate registration)

---

### ContentItem (Key Value Entity)

**Entity ID**: UUID (generated on creation)

**State**: `ContentItem` record

| Field | Type | Description |
|-------|------|-------------|
| contentId | String | Entity ID |
| title | String | Display title |
| description | String | Brief description |
| contentType | ContentType enum | PDF, SLIDE_DECK, EXTERNAL_LINK |
| url | String | File URL or external link |
| tags | ContentTags | Metadata tags across 6 categories |
| featured | boolean | Whether shown on home page |
| dateCreated | Instant | Creation timestamp |

**Nested Record**: `ContentTags`

| Field | Type | Description |
|-------|------|-------------|
| type | String | Content type tag (training material, case study, data sheet, etc.) |
| audience | String | Target audience (architect, marketing, etc.) |
| useCase | String | Use case tag |
| industry | String | Industry tag |
| product | String | Product tag |
| salesStage | String | Sales stage tag |

**Validation Rules**:
- title: required, non-empty
- url: required, non-empty, valid URL format
- contentType: must be one of PDF, SLIDE_DECK, EXTERNAL_LINK
- At least one tag category should be populated

---

### QuickLink (Key Value Entity)

**Entity ID**: UUID (generated on creation)

**State**: `QuickLink` record

| Field | Type | Description |
|-------|------|-------------|
| linkId | String | Entity ID |
| title | String | Display title |
| url | String | Link URL |
| displayOrder | int | Ordering position |
| active | boolean | Whether currently displayed |

**Validation Rules**:
- title: required, non-empty
- url: required, non-empty, valid URL format
- displayOrder: must be >= 0

---

## Views

### PartnersByFilterView

**Source**: PartnerEntity (Event Sourced)
**Row Type**: `PartnerEntry`

| Field | Type |
|-------|------|
| partnerId | String |
| companyName | String |
| accountOwner | String |
| partnerType | String |
| region | String |
| complianceStatus | String |
| allboundStatus | String |
| active | boolean |
| userCount | int |
| dateCreated | Instant |

**Queries**:
- `getByRegion(String region)` -> `PartnerEntries`
- `getByType(String partnerType)` -> `PartnerEntries`
- `getByFilters(PartnerFilter filter)` -> `PartnerEntries` (combined filters)
- `getAll()` -> `PartnerEntries`

### DealsByPartnerView

**Source**: DealEntity (Event Sourced)
**Row Type**: `DealEntry`

| Field | Type |
|-------|------|
| dealId | String |
| dealName | String |
| partnerId | String |
| customerName | String |
| projectName | String |
| estimatedValue | long |
| closeDate | String |
| registrationType | String |
| partnerContact | String |
| group | String |
| stage | String |
| submissionDate | Instant |
| lastUpdatedDate | Instant |

**Queries**:
- `getByPartner(String partnerId)` -> `DealEntries`
- `getByFilters(DealFilter filter)` -> `DealEntries` (partner, group, stage, date range)

### ContentByTagsView

**Source**: ContentItemEntity (Key Value)
**Row Type**: `ContentEntry`

| Field | Type |
|-------|------|
| contentId | String |
| title | String |
| description | String |
| contentType | String |
| url | String |
| tagType | String |
| tagAudience | String |
| tagUseCase | String |
| tagIndustry | String |
| tagProduct | String |
| tagSalesStage | String |
| featured | boolean |
| dateCreated | Instant |

**Queries**:
- `getFeatured()` -> `ContentEntries`
- `getByFilters(ContentFilter filter)` -> `ContentEntries` (any tag combination)
- `search(String query)` -> `ContentEntries` (text search on title, description)

### QuickLinksView

**Source**: QuickLinkEntity (Key Value)
**Row Type**: `QuickLink` (same as entity state)

**Queries**:
- `getActiveLinks()` -> `QuickLinkEntries` (ordered by displayOrder)

### AdminDashboardView

**Source**: DealEntity (Event Sourced)
**Row Type**: `DealMetricsEntry`

| Field | Type |
|-------|------|
| dealId | String |
| partnerId | String |
| estimatedValue | long |
| stage | String |
| submissionDate | Instant |

**Queries**:
- `getMetrics()` -> `DealMetricsEntries` (all non-terminal deals for aggregation in endpoint)

## Relationships

```
Partner 1---* PartnerUser     (embedded in Partner state)
Partner 1---* Deal            (via partnerId field)
Deal 1---1 DealExclusivity    (via normalized customerName|projectName key)
ContentItem (standalone)
QuickLink (standalone)
```
