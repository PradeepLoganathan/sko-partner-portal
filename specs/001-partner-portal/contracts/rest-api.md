# REST API Contracts: Akka Partner Portal

**Branch**: `001-partner-portal` | **Date**: 2026-03-25

## Partner Endpoint (`/partners`)

### POST /partners
Create a new partner organization.

**Request Body**:
```json
{
  "companyName": "Acme Consulting",
  "accountOwner": "Jane Doe",
  "companyAddress": "123 Main St, Sydney, AU",
  "website": "https://acme-consulting.com",
  "partnerType": "CONSULTING",
  "region": "APAC-South"
}
```

**Response**: `201 Created`
```json
{
  "partnerId": "uuid"
}
```

### GET /partners/{partnerId}
Get partner details including users.

**Response**: `200 OK`
```json
{
  "partnerId": "uuid",
  "companyName": "Acme Consulting",
  "accountOwner": "Jane Doe",
  "companyAddress": "123 Main St, Sydney, AU",
  "website": "https://acme-consulting.com",
  "partnerType": "CONSULTING",
  "region": "APAC-South",
  "complianceStatus": "COMPLIANT",
  "allboundStatus": "ACTIVE",
  "active": true,
  "users": [
    { "name": "John Smith", "email": "john@acme.com", "role": "ENGINEER" }
  ],
  "dateCreated": "2026-03-25T10:00:00Z"
}
```

### PUT /partners/{partnerId}
Update partner details (companyName, accountOwner, companyAddress, website, region).

**Request Body**:
```json
{
  "companyName": "Acme Consulting Updated",
  "accountOwner": "Jane Doe",
  "companyAddress": "456 New St, Sydney, AU",
  "website": "https://acme-consulting.com",
  "region": "APAC-South"
}
```

**Response**: `200 OK`

### PUT /partners/{partnerId}/compliance-status
Update compliance status.

**Request Body**:
```json
{
  "status": "EXPIRED"
}
```

**Response**: `200 OK`

### PUT /partners/{partnerId}/allbound-status
Update Allbound status.

**Request Body**:
```json
{
  "status": "INACTIVE"
}
```

**Response**: `200 OK`

### PUT /partners/{partnerId}/active-status
Update active status.

**Request Body**:
```json
{
  "active": false
}
```

**Response**: `200 OK`

### POST /partners/{partnerId}/users
Add a user to the partner organization.

**Request Body**:
```json
{
  "name": "John Smith",
  "email": "john@acme.com",
  "role": "ENGINEER"
}
```

**Response**: `200 OK`

### DELETE /partners/{partnerId}/users/{email}
Remove a user from the partner organization.

**Response**: `200 OK`

### GET /partners?region={r}&type={t}&compliance={c}&active={a}
List partners with optional filters. All query parameters are optional.

**Response**: `200 OK`
```json
{
  "partners": [
    {
      "partnerId": "uuid",
      "companyName": "Acme Consulting",
      "accountOwner": "Jane Doe",
      "partnerType": "CONSULTING",
      "region": "APAC-South",
      "complianceStatus": "COMPLIANT",
      "allboundStatus": "ACTIVE",
      "active": true,
      "userCount": 3,
      "dateCreated": "2026-03-25T10:00:00Z"
    }
  ]
}
```

---

## Deal Endpoint (`/deals`)

### POST /deals
Register a new deal. Enforces 90-day exclusivity rule.

**Request Body**:
```json
{
  "dealName": "BigCorp - Cloud Migration - Acme",
  "partnerId": "partner-uuid",
  "customerName": "BigCorp",
  "projectName": "Cloud Migration",
  "estimatedValue": 50000000,
  "closeDate": "2026-09-30",
  "registrationType": "New Business",
  "partnerContact": "John Smith",
  "group": "Enterprise",
  "notes": "Initial discovery completed"
}
```

**Response**: `201 Created`
```json
{
  "dealId": "uuid"
}
```

**Error**: `409 Conflict` (exclusivity violation)
```json
{
  "error": "Exclusivity conflict: customer+project combination already registered by another partner within the 90-day window"
}
```

### GET /deals/{dealId}
Get deal details.

**Response**: `200 OK`
```json
{
  "dealId": "uuid",
  "dealName": "BigCorp - Cloud Migration - Acme",
  "partnerId": "partner-uuid",
  "customerName": "BigCorp",
  "projectName": "Cloud Migration",
  "estimatedValue": 50000000,
  "closeDate": "2026-09-30",
  "registrationType": "New Business",
  "partnerContact": "John Smith",
  "group": "Enterprise",
  "stage": "SUBMITTED",
  "notes": "Initial discovery completed",
  "submissionDate": "2026-03-25T10:00:00Z",
  "lastUpdatedDate": "2026-03-25T10:00:00Z"
}
```

### PUT /deals/{dealId}/advance
Advance deal to the next pipeline stage.

**Request Body**:
```json
{
  "toStage": "PARTNER_MANAGER_REVIEW"
}
```

**Response**: `200 OK`

**Error**: `400 Bad Request` (invalid transition)

### PUT /deals/{dealId}/close
Mark deal as Won or Lost.

**Request Body**:
```json
{
  "outcome": "WON"
}
```

**Response**: `200 OK`

### GET /deals?partnerId={p}&group={g}&stage={s}&startDate={d1}&endDate={d2}
List deals with filters. `partnerId` is required for partner users (enforced by auth); optional for managers.

**Response**: `200 OK`
```json
{
  "deals": [ ... ],
  "metrics": {
    "totalDeals": 22,
    "averageDealSize": 26170500,
    "totalValue": 575750000
  }
}
```

---

## Content Endpoint (`/content`)

### POST /content
Create a new content item (manager only).

**Request Body**:
```json
{
  "title": "Akka Platform Overview",
  "description": "Comprehensive overview of the Akka platform",
  "contentType": "PDF",
  "url": "https://storage.example.com/akka-overview.pdf",
  "tags": {
    "type": "Data Sheet",
    "audience": "Architect",
    "useCase": "Platform",
    "industry": "General",
    "product": "Akka Platform",
    "salesStage": "Discovery"
  },
  "featured": true
}
```

**Response**: `201 Created`
```json
{
  "contentId": "uuid"
}
```

### GET /content/{contentId}
Get content item details.

**Response**: `200 OK`

### PUT /content/{contentId}
Update a content item (manager only).

**Request Body**: Same structure as POST.

**Response**: `200 OK`

### DELETE /content/{contentId}
Remove a content item (manager only).

**Response**: `200 OK`

### GET /content?type={t}&audience={a}&useCase={u}&industry={i}&product={p}&salesStage={s}
Browse content with optional tag filters.

**Response**: `200 OK`
```json
{
  "items": [
    {
      "contentId": "uuid",
      "title": "Akka Platform Overview",
      "description": "...",
      "contentType": "PDF",
      "url": "...",
      "tags": { ... },
      "featured": false,
      "dateCreated": "2026-03-25T10:00:00Z"
    }
  ]
}
```

### GET /content/featured
Get featured content items for the home page.

**Response**: `200 OK`
```json
{
  "items": [ ... ]
}
```

### GET /content/search?q={query}
Search content by title, description, and tags.

**Response**: `200 OK`
```json
{
  "items": [ ... ]
}
```

---

## Quick Links Endpoint (`/quick-links`)

### POST /quick-links
Create a quick link (manager only).

**Request Body**:
```json
{
  "title": "Deal Registration",
  "url": "/deals/register",
  "displayOrder": 1
}
```

**Response**: `201 Created`
```json
{
  "linkId": "uuid"
}
```

### PUT /quick-links/{linkId}
Update a quick link.

**Response**: `200 OK`

### DELETE /quick-links/{linkId}
Remove a quick link.

**Response**: `200 OK`

### GET /quick-links
List all active quick links, ordered by displayOrder.

**Response**: `200 OK`
```json
{
  "links": [
    { "linkId": "uuid", "title": "Deal Registration", "url": "/deals/register", "displayOrder": 1, "active": true }
  ]
}
```

---

## Dashboard Endpoint (`/dashboard`)

### GET /dashboard/partner/{partnerId}
Get partner dashboard data. Partners can only access their own; managers can access any.

**Response**: `200 OK`
```json
{
  "partner": {
    "companyName": "Acme Consulting",
    "complianceStatus": "COMPLIANT",
    "active": true,
    "region": "APAC-South"
  },
  "dealSummary": {
    "submitted": 3,
    "partnerManagerReview": 2,
    "partnerManagerApproved": 1,
    "croReview": 0,
    "approved": 1,
    "won": 5,
    "lost": 2,
    "totalActive": 7,
    "totalValue": 350000000
  }
}
```

### GET /dashboard/admin
Get admin dashboard data (managers and CROs only).

**Response**: `200 OK`
```json
{
  "partnerCounts": {
    "consulting": 15,
    "isv": 8,
    "reseller": 5
  },
  "dealMetrics": {
    "totalActive": 22,
    "averageDealSize": 26170500,
    "totalValue": 575750000
  },
  "recentDeals": [ ... ]
}
```

---

## Common Patterns

### Authentication
All endpoints require JWT authentication. The JWT must contain:
- `role`: `partner_user`, `manager`, or `cro`
- `partner_id`: (for partner_user role) the partner organization ID
- `user_role`: (for partner_user role) `engineer` or `seller`
- `impersonate_partner_id`: (optional) for impersonation mode

### Error Responses
```json
{
  "error": "Description of the error"
}
```

Standard HTTP status codes:
- `400` Bad Request (validation errors, invalid transitions)
- `401` Unauthorized (missing/invalid JWT)
- `403` Forbidden (insufficient role)
- `404` Not Found
- `409` Conflict (exclusivity violation, duplicate)
