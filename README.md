# Akka Partner Portal

A B2B partner portal backend built with Akka SDK, providing partner management, deal registration with 90-day exclusivity enforcement, a tagged content library, and role-based dashboards.

## Build & Run

```shell
# Compile
mvn compile

# Run unit tests
mvn test

# Run all tests (unit + integration)
mvn verify

# Start locally
mvn compile exec:java
```

## API Endpoints

### Partners (`/partners`)

```shell
# Create a partner
curl -X POST http://localhost:9000/partners/ \
  -H "Content-Type: application/json" \
  -d '{"companyName":"Acme Consulting","accountOwner":"Jane Doe","companyAddress":"123 Main St","website":"https://acme.com","partnerType":"CONSULTING","region":"APAC-South"}'

# Get partner
curl http://localhost:9000/partners/{partnerId}

# Update partner
curl -X PUT http://localhost:9000/partners/{partnerId} \
  -H "Content-Type: application/json" \
  -d '{"companyName":"Acme Updated","accountOwner":"Jane","companyAddress":"456 St","website":"https://acme.com","region":"EMEA"}'

# Add user to partner
curl -X POST http://localhost:9000/partners/{partnerId}/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Smith","email":"john@acme.com","role":"ENGINEER"}'

# List/filter partners
curl "http://localhost:9000/partners/?region=APAC-South"
curl "http://localhost:9000/partners/?type=CONSULTING"
```

### Deals (`/deals`)

```shell
# Register a deal (enforces 90-day exclusivity)
curl -X POST http://localhost:9000/deals/ \
  -H "Content-Type: application/json" \
  -d '{"dealName":"BigCorp - Migration","partnerId":"{partnerId}","customerName":"BigCorp","projectName":"Cloud Migration","estimatedValue":50000000,"closeDate":"2026-09-30","registrationType":"New Business","partnerContact":"John","group":"Enterprise","notes":"Initial discovery"}'

# Advance deal stage
curl -X PUT http://localhost:9000/deals/{dealId}/advance \
  -H "Content-Type: application/json" \
  -d '{"toStage":"PARTNER_MANAGER_REVIEW"}'

# Close deal
curl -X PUT http://localhost:9000/deals/{dealId}/close \
  -H "Content-Type: application/json" \
  -d '{"outcome":"WON"}'

# List deals with metrics
curl "http://localhost:9000/deals/?partnerId={partnerId}"
```

**Deal Pipeline**: Submitted -> Partner Manager Review -> Partner Manager Approved -> CRO Review -> Approved -> Won/Lost

### Content (`/content`)

```shell
# Create content item
curl -X POST http://localhost:9000/content/ \
  -H "Content-Type: application/json" \
  -d '{"title":"Akka Overview","description":"Platform overview","contentType":"PDF","url":"https://storage.example.com/overview.pdf","tags":{"type":"Data Sheet","audience":"Architect","useCase":"Platform","industry":"General","product":"Akka Platform","salesStage":"Discovery"},"featured":true}'

# Browse/filter content
curl "http://localhost:9000/content/?audience=Architect"
curl http://localhost:9000/content/featured
curl "http://localhost:9000/content/search?q=overview"
```

### Quick Links (`/quick-links`)

```shell
# Create quick link
curl -X POST http://localhost:9000/quick-links/ \
  -H "Content-Type: application/json" \
  -d '{"title":"Deal Registration","url":"/deals/register","displayOrder":1}'

# List active links
curl http://localhost:9000/quick-links/
```

### Dashboard (`/dashboard`)

```shell
# Partner dashboard
curl http://localhost:9000/dashboard/partner/{partnerId}

# Admin dashboard
curl http://localhost:9000/dashboard/admin
```

## Architecture

| Component | Type | Count |
|-----------|------|-------|
| Event Sourced Entities | PartnerEntity, DealEntity | 2 |
| Key Value Entities | DealExclusivityEntity, ContentItemEntity, QuickLinkEntity | 3 |
| Views | PartnersByFilter, DealsByPartner, ContentByTags, QuickLinks, AdminDashboard | 5 |
| HTTP Endpoints | Partner, Deal, Content, QuickLink, Dashboard | 5 |

## Deployment

```shell
# Build container image
mvn clean install -DskipTests

# Deploy to Akka platform
akka service deploy akka-partner-portal akka-partner-portal:tag-name --push
```
