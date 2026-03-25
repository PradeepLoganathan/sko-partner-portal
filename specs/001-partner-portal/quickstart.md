# Quickstart: Akka Partner Portal

**Branch**: `001-partner-portal` | **Date**: 2026-03-25

## Prerequisites

- Java 21+
- Maven 3.9+
- Akka CLI (`akka`)
- Docker (for container builds)

## Build & Run

```bash
# Compile
mvn compile

# Run tests (unit + integration)
mvn verify

# Run locally
akka local start
mvn compile exec:java
```

## Test the API

### Create a Partner
```bash
curl -X POST http://localhost:9000/partners \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Acme Consulting",
    "accountOwner": "Jane Doe",
    "companyAddress": "123 Main St, Sydney, AU",
    "website": "https://acme-consulting.com",
    "partnerType": "CONSULTING",
    "region": "APAC-South"
  }'
```

### Add a User to Partner
```bash
curl -X POST http://localhost:9000/partners/{partnerId}/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Smith",
    "email": "john@acme.com",
    "role": "ENGINEER"
  }'
```

### Register a Deal
```bash
curl -X POST http://localhost:9000/deals \
  -H "Content-Type: application/json" \
  -d '{
    "dealName": "BigCorp - Cloud Migration - Acme",
    "partnerId": "{partnerId}",
    "customerName": "BigCorp",
    "projectName": "Cloud Migration",
    "estimatedValue": 50000000,
    "closeDate": "2026-09-30",
    "registrationType": "New Business",
    "partnerContact": "John Smith",
    "group": "Enterprise",
    "notes": "Initial discovery"
  }'
```

### Advance a Deal
```bash
curl -X PUT http://localhost:9000/deals/{dealId}/advance \
  -H "Content-Type: application/json" \
  -d '{"toStage": "PARTNER_MANAGER_REVIEW"}'
```

### Create Content
```bash
curl -X POST http://localhost:9000/content \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Akka Platform Overview",
    "description": "Comprehensive platform overview",
    "contentType": "PDF",
    "url": "https://storage.example.com/overview.pdf",
    "tags": {
      "type": "Data Sheet",
      "audience": "Architect",
      "useCase": "Platform",
      "industry": "General",
      "product": "Akka Platform",
      "salesStage": "Discovery"
    },
    "featured": true
  }'
```

### Browse Content
```bash
# All content
curl http://localhost:9000/content

# Filter by tags
curl "http://localhost:9000/content?audience=Architect&salesStage=Discovery"

# Featured only
curl http://localhost:9000/content/featured

# Search
curl "http://localhost:9000/content/search?q=platform"
```

### Create a Quick Link
```bash
curl -X POST http://localhost:9000/quick-links \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Deal Registration",
    "url": "/deals/register",
    "displayOrder": 1
  }'
```

### View Dashboard
```bash
# Partner dashboard
curl http://localhost:9000/dashboard/partner/{partnerId}

# Admin dashboard
curl http://localhost:9000/dashboard/admin
```

### List Partners with Filters
```bash
curl "http://localhost:9000/partners?region=APAC-South&type=CONSULTING&active=true"
```

### View Deal Pipeline
```bash
curl "http://localhost:9000/deals?partnerId={partnerId}&stage=SUBMITTED"
```

## Project Structure

```
src/main/java/com/akka/partnerportal/
├── domain/                          # Domain records and events
│   ├── Partner.java
│   ├── PartnerEvent.java
│   ├── PartnerUser.java
│   ├── Deal.java
│   ├── DealEvent.java
│   ├── DealStage.java
│   ├── DealExclusivity.java
│   ├── ContentItem.java
│   ├── ContentTags.java
│   └── QuickLink.java
├── application/                     # Entities, Views
│   ├── PartnerEntity.java
│   ├── DealEntity.java
│   ├── DealExclusivityEntity.java
│   ├── ContentItemEntity.java
│   ├── QuickLinkEntity.java
│   ├── PartnersByFilterView.java
│   ├── DealsByPartnerView.java
│   ├── ContentByTagsView.java
│   ├── QuickLinksView.java
│   └── AdminDashboardView.java
└── api/                             # HTTP Endpoints
    ├── PartnerEndpoint.java
    ├── DealEndpoint.java
    ├── ContentEndpoint.java
    ├── QuickLinkEndpoint.java
    └── DashboardEndpoint.java

src/test/java/com/akka/partnerportal/
├── domain/
│   ├── PartnerTest.java
│   └── DealTest.java
├── application/
│   ├── PartnerEntityTest.java
│   ├── DealEntityTest.java
│   ├── DealExclusivityEntityTest.java
│   ├── ContentItemEntityTest.java
│   └── QuickLinkEntityTest.java
└── api/
    ├── PartnerEndpointIntegrationTest.java
    ├── DealEndpointIntegrationTest.java
    ├── ContentEndpointIntegrationTest.java
    ├── QuickLinkEndpointIntegrationTest.java
    └── DashboardEndpointIntegrationTest.java
```
