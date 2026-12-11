**URODIN TECH SYSTEMS**

**Corporate Website**

Software Requirements Specification & Technical Architecture Document

---

| **Document Version** | 1.0 |
| --- | --- |
| **Date** | 10 December 2026 |
| **Status** | Final pre-coding architecture and requirements baseline |
| **Project Owner** | Founder / Managing Director, Urodin Tech Systems |
| **Strategic Reference** | UTS Official Corporate Business Plan 2027–2030, Version 2.0 |
| **Project Reference** | UTS Corporate Website Project Plan, Version 1.1 |
| **Repository** | Urodin-Tech-Systems/UTS-Website |
| **Development Directory** | <local-project-directory> |
# PART A — SOFTWARE REQUIREMENTS SPECIFICATION
## 1. Introduction
### 1.1 Purpose
This document defines the functional requirements, non-functional requirements, system architecture, security model, data structure, deployment approach and acceptance conditions for the official Urodin Tech Systems corporate website.

It is the final engineering specification before implementation begins.

It consolidates the approved business and project requirements into a single technical reference so that implementation can proceed in controlled stages without repeatedly reopening decisions that have already been approved.
### 1.2 Project objective
Develop a professional corporate website and advanced content-management platform that:

- Establishes UTS's official digital presence.

- Communicates its corporate identity and business capabilities.

- Presents its services and proprietary technology products.

- Supports customer and partner engagement.

- Provides verified corporate information for procurement and business development.

- Allows authorised administrators to manage website content without modifying application source code.

- Establishes a secure, maintainable and portable application architecture.

- Provides a foundation for future managed hosting and digital services offered by UTS.

### 1.3 Governing principles
The implementation must follow these principles:

1. Business requirements take precedence over technology preferences.

2. Corporate claims must be supported by evidence.

3. CMS functionality is mandatory, not optional.

4. Security and access control must be implemented at the server boundary.

5. Content and media must survive application redeployments.

6. Application and infrastructure must remain portable.

7. Avoid unnecessary services, dependencies and architectural complexity.

8. All material functionality must have testable acceptance criteria.

9. No production release without verification and proprietor approval.

## 2. Scope
### 2.1 Included in the initial release
- Public corporate website.

- Responsive desktop, tablet and mobile interfaces.

- Corporate information pages.

- Services catalogue.

- Proprietary product catalogue.

- Projects and portfolio.

- Innovation and insights content.

- Partnership information.

- Contact and enquiry forms.

- Downloadable approved corporate documents.

- Advanced Payload CMS administration.

- Secure administrator authentication.

- Role-based access control.

- Content drafts, review and publication controls.

- Navigation management, including nested dropdowns.

- Media management using external object storage.

- SEO and metadata management.

- Database migrations and backup procedures.

- Automated testing and CI/CD.

- Production deployment and operational documentation.

### 2.2 Excluded from the initial release
The following are explicitly outside initial implementation scope:

- Public customer registration.

- Customer account dashboards.

- Partner account portals.

- Online payment processing.

- E-commerce checkout.

- Subscription billing.

- Full CRM functionality.

- Full helpdesk or ticketing platform.

- Native mobile applications.

- Multi-language publishing unless specifically approved during implementation.

- Advanced marketing automation.

- Client hosting billing and automated provisioning.

- Hosting reseller marketplace.

- Customer-specific application deployments as an automated product.

These may be introduced through future approved requirements.
### 2.3 Scope control
Any request outside the agreed scope must be evaluated for business value, security impact, cost, complexity and delivery implications.

A feature must not be added merely because a framework or plugin makes it available.
## 3. User Classes and Permissions
### 3.1 Public visitor
A person accessing the corporate website without authentication.

**Permissions:**

- View published public content.

- Navigate public pages.

- View product and service information.

- Submit approved public forms.

- Download public corporate documents.

**Restrictions:**

- Cannot access CMS administration.

- Cannot view unpublished content.

- Cannot access administrative records.

- Cannot modify website content.

### 3.2 Proprietor / Super Administrator
The primary authorised owner of the website.

**Permissions:**

- Full CMS administration.

- Administrator account management.

- Role and permission management.

- Content creation, review and publication.

- Media management.

- Enquiry administration.

- Website configuration.

- Audit history access.

- Approval of sensitive corporate content.

This role must be restricted to the proprietor or explicitly authorised personnel.
### 3.3 Administrator
An authorised user responsible for technical or operational CMS administration.

Permissions depend on assigned responsibilities.

Administrative privileges must not automatically imply unrestricted access to every business record or security-sensitive setting.
### 3.4 Editor
A user responsible for preparing and maintaining corporate content.

**Permissions:**

- Create and edit assigned content.

- Manage drafts.

- Submit content for review.

- Edit approved content within permitted collections.

- Manage permitted media.

Publication and administrative privileges must be configurable separately.
### 3.5 Author / Content Contributor
A user who prepares articles, updates or other assigned content.

**Permissions:**

- Create content.

- Edit own permitted drafts.

- Submit content for review.

- View appropriate publication status.

### 3.6 Enquiry Manager
An authorised user responsible for reviewing and managing website enquiries.

**Permissions:**

- View permitted enquiry records.

- Update enquiry status.

- Record follow-up notes where authorised.

- Manage assigned enquiries.

**Restrictions:**

- Cannot administer website users.

- Cannot change corporate website configuration.

- Cannot access unrelated sensitive CMS information.

### 3.7 Access-control rule
Permissions must be enforced on the server through Payload access-control functions.

Hiding an administrative button or menu item is not a substitute for authorization.
## 4. Functional Requirements
The following requirements are mandatory unless explicitly labelled as future scope.
### 4.1 Public website


| **ID** | **Requirement** | **Priority** |
| --- | --- | --- |
| PUB-001 | The system shall provide a public corporate homepage. | Must |
| PUB-002 | The system shall provide an About UTS section. | Must |
| PUB-003 | The system shall provide a manageable services catalogue. | Must |
| PUB-004 | The system shall provide a manageable product catalogue. | Must |
| PUB-005 | The system shall provide a projects and portfolio section. | Must |
| PUB-006 | The system shall provide innovation and insights content. | Must |
| PUB-007 | The system shall provide partnership information. | Must |
| PUB-008 | The system shall provide contact information and enquiry functionality. | Must |
| PUB-009 | The system shall support approved downloadable corporate documents. | Must |
| PUB-010 | Public pages shall display only published content. | Must |
| PUB-011 | The public website shall provide appropriate loading, error and empty states. | Must |
| PUB-012 | The website shall support future additional sections without architectural redesign. | Should |
### 4.2 Navigation


| **ID** | **Requirement** | **Priority** |
| --- | --- | --- |
| NAV-001 | Navigation items shall be manageable through the CMS. | Must |
| NAV-002 | Navigation shall support nested menu items. | Must |
| NAV-003 | Desktop navigation shall support accessible dropdown interaction. | Must |
| NAV-004 | Mobile navigation shall support touch-friendly menu interaction. | Must |
| NAV-005 | Keyboard users shall be able to operate navigation. | Must |
| NAV-006 | Navigation shall provide visible focus states. | Must |
| NAV-007 | Menu labels, destinations and ordering shall be configurable. | Must |
| NAV-008 | Invalid or unpublished destinations shall be handled safely. | Must |
### 4.3 Content management


| **ID** | **Requirement** | **Priority** |
| --- | --- | --- |
| CMS-001 | Administrators shall authenticate before accessing the CMS. | Must |
| CMS-002 | Authorised users shall create and edit pages. | Must |
| CMS-003 | Content shall support drafts and publication status. | Must |
| CMS-004 | The CMS shall support review and approval responsibilities. | Must |
| CMS-005 | Administrators shall manage services. | Must |
| CMS-006 | Administrators shall manage products. | Must |
| CMS-007 | Administrators shall manage portfolio entries. | Must |
| CMS-008 | Administrators shall manage articles and announcements. | Must |
| CMS-009 | Administrators shall manage navigation. | Must |
| CMS-010 | Administrators shall manage approved media and documents. | Must |
| CMS-011 | Administrators shall manage SEO metadata. | Must |
| CMS-012 | The CMS shall support administrator roles and permissions. | Must |
| CMS-013 | Material administrative activities shall be auditable. | Must |
| CMS-014 | Routine content changes shall not require source-code modifications. | Must |
| CMS-015 | The CMS shall support content preview before publication. | Must |
| CMS-016 | The CMS shall support content retirement or archival. | Must |
### 4.4 Product management


| **ID** | **Requirement** | **Priority** |
| --- | --- | --- |
| PRD-001 | Administrators shall create and edit product entries. | Must |
| PRD-002 | Products shall have a name, description, slug and associated media. | Must |
| PRD-003 | Products shall support features and intended customer segments. | Must |
| PRD-004 | Products shall have a controlled publication and availability status. | Must |
| PRD-005 | Products shall support enquiry calls to action. | Must |
| PRD-006 | Product maturity and availability shall be represented accurately. | Must |
The initial product catalogue may include OpsPilot and MOVA, but their public status must reflect their actual development and release maturity.

A product page must not imply general availability without formal approval.
### 4.5 Service management


| **ID** | **Requirement** | **Priority** |
| --- | --- | --- |
| SVC-001 | Administrators shall create and edit service categories. | Must |
| SVC-002 | Services shall have descriptions and defined scope. | Must |
| SVC-003 | Services shall support associated media and calls to action. | Must |
| SVC-004 | Services shall support ordering and publication controls. | Must |
| SVC-005 | Services shall be linkable from relevant pages. | Should |
### 4.6 Portfolio and case studies


| **ID** | **Requirement** | **Priority** |
| --- | --- | --- |
| POR-001 | Administrators shall create and edit portfolio records. | Must |
| POR-002 | Portfolio records shall support descriptions and media. | Must |
| POR-003 | Portfolio records shall support publication controls. | Must |
| POR-004 | Case studies shall support documented outcomes where verified. | Must |
| POR-005 | Customer names and logos shall only be published with appropriate permission. | Must |
### 4.7 Enquiry management


| **ID** | **Requirement** | **Priority** |
| --- | --- | --- |
| ENQ-001 | Public visitors shall submit general enquiries. | Must |
| ENQ-002 | The system shall validate submissions on the server. | Must |
| ENQ-003 | The system shall protect forms against automated abuse. | Must |
| ENQ-004 | Enquiries shall be stored in a protected CMS collection. | Must |
| ENQ-005 | Authorised users shall review enquiries. | Must |
| ENQ-006 | Enquiries shall support defined statuses. | Must |
| ENQ-007 | Enquiry access shall be restricted by role. | Must |
| ENQ-008 | The system shall avoid exposing enquiry records through public APIs. | Must |
| ENQ-009 | The system shall provide appropriate submission confirmation. | Must |
| ENQ-010 | Enquiry retention and deletion shall follow an approved policy. | Must |
Initial enquiry categories:

- General business enquiry.

- Service request.

- Product enquiry.

- Partnership enquiry.

- Procurement or tender enquiry.

- Other.

Email notifications may be introduced as a controlled integration, but email must not become the only record of an enquiry.
### 4.8 Media and downloads


| **ID** | **Requirement** | **Priority** |
| --- | --- | --- |
| MED-001 | Administrators shall upload approved media through the CMS. | Must |
| MED-002 | Uploaded media shall be stored outside the application container. | Must |
| MED-003 | Media storage shall use an S3-compatible object-storage integration. | Must |
| MED-004 | The system shall support image optimisation. | Must |
| MED-005 | Uploaded files shall undergo file-type and size validation. | Must |
| MED-006 | Media metadata shall be manageable through the CMS. | Must |
| MED-007 | Approved public documents shall be downloadable. | Must |
| MED-008 | Private or restricted files shall not be exposed through public URLs. | Must |
### 4.9 SEO and metadata


| **ID** | **Requirement** | **Priority** |
| --- | --- | --- |
| SEO-001 | Pages shall support configurable titles and descriptions. | Must |
| SEO-002 | The website shall generate an XML sitemap. | Must |
| SEO-003 | The website shall provide robots controls. | Must |
| SEO-004 | Canonical URLs shall be supported. | Must |
| SEO-005 | Social-sharing metadata shall be supported. | Must |
| SEO-006 | Public content shall use meaningful URLs. | Must |
| SEO-007 | Published pages shall use appropriate heading structure. | Must |
### 4.10 Authentication and administration


| **ID** | **Requirement** | **Priority** |
| --- | --- | --- |
| AUTH-001 | CMS access shall require authentication. | Must |
| AUTH-002 | The CMS shall support role-based authorization. | Must |
| AUTH-003 | Public visitors shall not be able to create administrator accounts. | Must |
| AUTH-004 | Administrator creation shall be controlled. | Must |
| AUTH-005 | Sensitive administrative actions shall be restricted. | Must |
| AUTH-006 | Session handling shall follow secure practices. | Must |
| AUTH-007 | Administrator account suspension and removal shall be supported. | Must |
## 5. Non-Functional Requirements
### 5.1 Performance
- Public pages should render efficiently.

- Static and infrequently changing content should use appropriate caching.

- Images should use optimised formats and responsive sizing.

- Database queries should avoid unnecessary retrieval and excessive relationships.

- Heavy media should be delivered from object storage or a suitable CDN.

- Administrative operations should not unnecessarily block public page delivery.

Initial performance targets, subject to realistic production testing:

| **Measure** | **Initial target** |
| --- | --- |
| Lighthouse Performance | 85+ on representative public pages |
| Lighthouse Accessibility | 90+ |
| Lighthouse Best Practices | 90+ |
| Lighthouse SEO | 90+ |
| Largest Contentful Paint | Target ≤2.5 seconds under suitable test conditions |
| Cumulative Layout Shift | Target ≤0.1 |
| Interaction to Next Paint | Target ≤200 ms where measurable |
These are engineering targets, not uptime or performance guarantees to customers.
### 5.2 Availability
The application should be designed for reliable operation.

Availability commitments must not be advertised until the hosting, monitoring, recovery and support arrangements have been tested.
### 5.3 Maintainability
- Use TypeScript throughout the application.

- Maintain modular code organisation.

- Avoid unnecessary duplicated logic.

- Keep configuration outside application source where appropriate.

- Document non-obvious implementation decisions.

- Maintain dependency and licence awareness.

- Use automated checks before merging and deployment.

### 5.4 Scalability
The initial architecture must support future growth in:

- Website content.

- Public traffic.

- CMS administrators.

- Media volume.

- Enquiry volume.

- Additional corporate sections.

- Future integrations.

Scaling must not require a fundamental replacement of the selected application architecture.
### 5.5 Accessibility
The website should follow WCAG 2.2 AA as the target accessibility standard.

Requirements include:

- Keyboard navigation.

- Semantic HTML.

- Appropriate labels.

- Accessible forms.

- Meaningful alternative text.

- Sufficient contrast.

- Visible focus indicators.

- Accessible dropdown behaviour.

- Responsive layouts.

### 5.6 Browser support
The website should support current stable versions of major browsers, including:

- Google Chrome.

- Microsoft Edge.

- Mozilla Firefox.

- Safari.

Testing must cover desktop and mobile layouts.
# PART B — TECHNICAL ARCHITECTURE DOCUMENT
## 6. Approved Technology Stack
The following stack is the approved implementation baseline.

| **Layer** | **Technology** | **Purpose** |
| --- | --- | --- |
| Framework | Next.js App Router | Application framework and routing |
| UI | React | Component-based interfaces |
| Language | TypeScript | Primary application language |
| CMS | Payload CMS | Content management and administration |
| Database | PostgreSQL | Persistent application data |
| Database integration | Payload PostgreSQL adapter / Drizzle | Database access and migrations |
| Styling | Tailwind CSS | Responsive interface styling |
| Rich text | Payload Lexical | Content authoring |
| Validation | Zod | Runtime validation |
| Forms and server operations | Next.js Server Actions and Route Handlers | Server-side workflows |
| Image processing | Sharp | Image processing |
| Media storage | S3-compatible object storage | Persistent media |
| Testing | Vitest | Unit and integration testing |
| Browser testing | Playwright | End-to-end testing |
| Code quality | ESLint and Prettier | Code quality and formatting |
| Package management | pnpm | Dependency management |
| Version control | GitHub | Source control |
| CI/CD | GitHub Actions | Automated checks and deployment |
### 6.1 Technology exclusions
The initial implementation will not introduce:

- Django.

- FastAPI.

- Express as a separate backend.

- Prisma alongside Payload's database adapter.

- Redis without an established requirement.

- Elasticsearch without an established requirement.

- A separate microservices architecture.

- Kubernetes.

- A separate frontend/backend deployment architecture.

Additional infrastructure must be introduced only when a documented requirement justifies it.
### 6.2 Dependency management
Implementation must:

- Use mutually compatible stable package versions.

- Verify compatibility between Next.js, React, Payload and supporting packages.

- Maintain a committed pnpm-lock.yaml.

- Avoid unnecessary dependency duplication.

- Review package security and maintenance status.

- Use reproducible installation and build procedures.

Exact package versions must be selected and verified at implementation time rather than copied from an unverified example.
## 7. System Architecture
### 7.1 Architecture overview
The system will use an integrated application architecture.

Next.js and Payload CMS run within one TypeScript application. PostgreSQL and object storage remain external persistence services.

The application must maintain clear internal boundaries even though the public website and CMS share one application deployment.
### 7.2 Logical architecture
*Diagram source (Mermaid syntax). Render in any Mermaid-enabled viewer, e.g. mermaid.live, GitHub or Markdown tools.*

```mermaid
flowchart TB
    V[Public Visitors]
    A[Authorised CMS Users]
    subgraph APP["UTS Website Application"]
        N[Next.js App Router]
        R[React UI and Design System]
        P[Payload CMS]
        AC[Authentication and Access Control]
        S[Server Actions and Route Handlers]
        C[Content and Application Services]
    end
    DB[(PostgreSQL)]
    OBJ[(S3-Compatible Object Storage)]
    CDN[CDN and Media Delivery]
    V --> N
    A --> P
    N --> R
    N --> P
    P --> AC
    N --> S
    S --> C
    C --> P
    P --> DB
    P --> OBJ
    OBJ --> CDN
    CDN --> V
```

### 7.3 Architectural responsibilities
**Next.js**

- Public routing.

- Server-side rendering.

- Static generation where appropriate.

- Public page delivery.

- Server-side form processing.

- Metadata and SEO.

- Application-level route handling.

**Payload CMS**

- Content administration.

- Administrator authentication.

- Collection and global management.

- Access control.

- Rich-text authoring.

- Content publication.

- Media management integration.

- CMS API functionality.

**PostgreSQL**

- CMS records.

- Administrator records.

- Enquiry records.

- Navigation and global configuration.

- Product, service, article and portfolio records.

**Object storage**

- Images.

- Corporate PDFs.

- Approved downloadable documents.

- Other supported media assets.

### 7.4 Application boundary rules
- Public content retrieval must be read-only.

- Public visitors must never receive unrestricted CMS access.

- Enquiry submission must pass through controlled server-side operations.

- Administrative writes must be authenticated and authorised.

- Database access must remain server-side.

- Secrets must never be exposed to browser code.

- Public APIs must return only explicitly permitted fields.

- Internal CMS collections must not become publicly readable by default.

## 8. Application Structure
The implementation should use a modular structure similar to the following:

```text
UTS-Website/
│
├── src/
│   ├── app/
│   │   ├── (frontend)/
│   │   │   ├── page.tsx
│   │   │   ├── about/
│   │   │   ├── services/
│   │   │   ├── products/
│   │   │   ├── projects/
│   │   │   ├── insights/
│   │   │   ├── partnerships/
│   │   │   └── contact/
│   │   │
│   │   ├── (payload)/
│   │   ├── api/
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   └── layout.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── navigation/
│   │   ├── sections/
│   │   └── forms/
│   │
│   ├── collections/
│   ├── globals/
│   ├── access/
│   ├── hooks/
│   ├── services/
│   ├── utilities/
│   ├── validation/
│   ├── types/
│   └── payload.config.ts
│
├── public/
├── tests/
├── scripts/
├── docs/
├── docker/
│
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── next.config.ts
└── README.md
```

This is the intended logical structure. Exact file placement may follow the current supported Payload and Next.js conventions, provided the separation of responsibilities is preserved.
## 9. CMS Data Model
### 9.1 Collections
The following collections form the initial content model.

| **Collection** | **Purpose** | **Public access** |
| --- | --- | --- |
| Users | Administrator identities and roles | No |
| Pages | Corporate pages and flexible page content | Published only |
| Navigation | Menu items and nested navigation | Published configuration only |
| Services | UTS service catalogue | Published only |
| Products | UTS product catalogue | Published only |
| Projects | Portfolio and case studies | Published only |
| Posts | News, announcements and insights | Published only |
| Media | Images and downloadable assets | Explicitly approved public assets |
| Enquiries | Website enquiries | No public read access |
| Redirects | Controlled URL redirects | Public resolution only |
### 9.2 Global configuration
The CMS should also provide manageable global records for:

- Company identity.

- Header configuration.

- Footer configuration.

- Main navigation.

- Contact information.

- Social links.

- Website-wide SEO defaults.

- Homepage configuration.

Global configuration must not be used as a substitute for properly structured collections.
### 9.3 Common content fields
Where appropriate, content collections should support:

- Title.

- Slug.

- Summary.

- Rich-text body.

- Featured image.

- Status.

- Publication date.

- SEO title.

- SEO description.

- Social-sharing image.

- Created date.

- Updated date.

### 9.4 Publication model
Content should support:

- Draft.

- In review.

- Published.

- Archived.

The implementation should use Payload's supported versioning and draft capabilities where appropriate.

The final publication authority must be restricted to authorised roles.
### 9.5 Product status model
Products must support the following controlled business statuses:

- Concept.

- In Development.

- Pilot.

- Release Candidate.

- Available.

- Enterprise Deployment.

- Maintenance.

These statuses are corporate communication controls. They must not be treated as proof of technical release readiness without supporting product evidence.
### 9.6 Navigation model
Navigation records must support:

- Label.

- Link destination.

- Link type.

- Parent item.

- Ordering.

- Visibility.

- Open-in-new-tab setting where appropriate.

The rendering logic must handle nested items safely and avoid invalid or inaccessible menu structures.
### 9.7 Enquiry data model
Enquiry records should include:

- Reference identifier.

- Name.

- Organisation, where supplied.

- Email.

- Telephone, where supplied.

- Enquiry category.

- Subject.

- Message.

- Submission timestamp.

- Status.

- Assigned user, where applicable.

- Internal notes, with restricted access.

Possible statuses:

- New.

- In Review.

- In Progress.

- Responded.

- Closed.

- Spam.

Sensitive enquiry information must not appear in public API responses, analytics payloads or publicly accessible logs.
## 10. Authentication and Authorization Architecture
### 10.1 Authentication
Payload authentication will be used for CMS administrators.

No separate public user authentication system will be introduced initially.
### 10.2 Authorization
Access policies must be defined centrally and applied consistently.

Expected role structure:

| **Role** | **Main authority** |
| --- | --- |
| Super Administrator | Full control |
| Administrator | Approved technical and operational administration |
| Editor | Content management and review |
| Author | Content creation and submission |
| Enquiry Manager | Enquiry administration |
### 10.3 Security enforcement
- Use server-side Payload access functions.

- Restrict collection read and write operations.

- Restrict global configuration updates.

- Restrict user administration.

- Prevent public user registration.

- Protect administrative routes.

- Validate all sensitive actions.

- Apply least-privilege access.

### 10.4 Initial administrator provisioning
The first administrator must be created through a controlled setup procedure.

Initial account creation must not remain exposed as a public registration feature.

Provisioning procedures must be documented and must not place default passwords or credentials in source control.
## 11. Media Storage Architecture
### 11.1 Mandatory decision
The production media architecture will use **S3-compatible object storage from the beginning of implementation**.

Cloudflare R2 is the preferred initial candidate, subject to account availability, configuration, cost and testing.

The Payload S3 storage adapter will be used for R2 through its S3-compatible API.
### 11.2 Why external media storage
Application containers can be rebuilt, replaced or redeployed.

Media must remain available independently of the application container lifecycle.

The following files must not depend on disposable application storage:

- Company logos.

- Product images.

- Portfolio images.

- Corporate PDFs.

- Downloadable documents.

- Uploaded content.

### 11.3 Storage requirements
- Separate development and production buckets.

- Secure access credentials.

- Appropriate public and private asset policies.

- Restrict write access to authorised application operations.

- Configure CORS appropriately where browser uploads are used.

- Use a custom media domain where appropriate.

- Apply caching to public media.

- Avoid exposing private files.

- Include storage recovery considerations in operational procedures.

### 11.4 Storage portability
Storage integration must be isolated through the Payload storage adapter.

The system should be capable of moving between supported S3-compatible providers without redesigning the content model.

The application must not assume that media URLs are permanently tied to one provider.
## 12. Database Architecture
### 12.1 Database technology
PostgreSQL is the approved database.

Payload's PostgreSQL adapter, based on Drizzle, will manage the CMS database integration.
### 12.2 Database requirements
- Use a dedicated application database.

- Use controlled database credentials.

- Restrict network access.

- Maintain database migrations.

- Avoid manual production schema modifications.

- Maintain indexes for relevant query patterns.

- Use connection management appropriate to the deployment environment.

- Maintain backups independent of the application server.

- Test restoration.

### 12.3 Migration policy
Database changes must be controlled through versioned migrations.

Production deployment must not depend on uncontrolled schema changes.

Migration execution must be considered part of the release procedure.
### 12.4 Database portability
The application must use standard PostgreSQL capabilities and avoid unnecessary provider-specific database dependencies.

The database must be exportable and restorable using documented procedures.
## 13. Hosting and Deployment Architecture
### 13.1 Approved hosting decision
**Initial production direction: Rented cloud VPS with Coolify-managed application deployment.**

UTS will not host its production website on its founder's personal workstation or local development hardware.

The VPS will be procured from an established infrastructure provider after confirming:

- Availability and acceptable service terms.

- Geographic location and latency.

- RAM and CPU.

- Storage.

- Network capacity.

- Backup options.

- Security controls.

- Monthly cost.

- Support and operational requirements.

Hetzner Cloud is a candidate for initial evaluation, not an irrevocable provider commitment.
### 13.2 Vercel decision
Vercel remains an approved alternative platform for future deployment or selected projects.

The free Hobby plan will not be used as the production foundation for UTS's commercial website because its terms restrict use to personal or non-commercial purposes.

Vercel Pro may be considered when its managed deployment capabilities justify the recurring cost.

The application must not depend on Vercel-only services or proprietary behaviour without a documented decision.
### 13.3 Initial deployment topology
*Diagram source (Mermaid syntax). Render in any Mermaid-enabled viewer, e.g. mermaid.live, GitHub or Markdown tools.*

```mermaid
flowchart TB
    G[GitHub Repository]
    CI[GitHub Actions]
    REG[Container Image Registry]
    CF[Cloudflare DNS and CDN]
    VPS[Cloud VPS]
    COOL[Coolify]
    APP[Next.js + Payload Container]
    DB[(PostgreSQL)]
    R2[(Cloudflare R2)]
    BK[Off-site Backups]
    USERS[Website Visitors and CMS Users]
    G --> CI
    CI --> REG
    REG --> COOL
    COOL --> APP
    USERS --> CF
    CF --> VPS
    VPS --> COOL
    APP --> DB
    APP --> R2
    DB --> BK
```

This is a logical deployment model. Exact network routing and proxy configuration will be established during deployment implementation.
### 13.4 Deployment approach
- Build and test container images through CI.

- Store approved images in a container registry.

- Deploy approved images through Coolify.

- Keep the database persistent.

- Keep media external.

- Use environment-specific secrets.

- Configure HTTPS.

- Maintain backup and restoration procedures.

- Record deployed image versions.

- Support controlled rollback.

### 13.5 Resource sizing
The production VPS must be sized through testing rather than marketing estimates.

A 4 GB RAM instance is a possible initial baseline for a low-traffic deployment, but it must not be treated as guaranteed capacity.

If the application and PostgreSQL share one VPS, memory and CPU contention must be measured.

The production build should occur in CI rather than requiring the server to compile the application.

Upgrade to a larger instance or separate database infrastructure when measurements justify it.
### 13.6 Database hosting model
The initial deployment may use a separate PostgreSQL container with persistent storage on the same VPS, provided the backup, access-control and recovery requirements are met.

This is an economical initial arrangement, not a high-availability database architecture.

Future growth may justify:

- A separate database VPS.

- Managed PostgreSQL.

- Database replication.

- More advanced recovery arrangements.

The database must not be exposed directly to the public internet.
### 13.7 Domain and DNS
Cloudflare is the preferred candidate for DNS management and CDN integration, subject to domain ownership and account verification.

The intended corporate domain is urodintechsystems.com; its ownership, DNS and current configuration must be verified before production activation.
### 13.8 Backups
Production backups must cover:

- PostgreSQL data.

- Relevant application configuration.

- Deployment configuration.

- Critical operational records.

Media must be protected through object-storage policies and appropriate recovery arrangements.

Backups must be stored independently of the VPS where possible.

A backup is not considered reliable until restoration has been tested.
## 14. Future UTS Managed Hosting Services
### 14.1 Business direction
UTS may offer managed website and application hosting as part of its IT Infrastructure & Systems service pillar.

The company does not need to own physical servers.

It can procure infrastructure from established cloud providers and provide managed operational services to customers.

The commercial offering should be based on managed hosting rather than simply reselling raw server capacity.
### 14.2 Potential service components
Subject to actual operational capability, UTS may offer:

- Website hosting.

- Application hosting.

- Domain and DNS coordination.

- SSL/TLS configuration.

- Managed deployments.

- Application updates.

- Database administration.

- Backup and restoration.

- Uptime monitoring.

- Security maintenance.

- Technical support.

- Hosting migration.

- Infrastructure assessment.

### 14.3 Initial operating model
UTS should begin with a small number of carefully selected customer deployments.

Each client engagement must have:

- Defined application scope.

- Hosting specification.

- Infrastructure cost.

- Backup arrangement.

- Support responsibilities.

- Security responsibilities.

- Payment terms.

- Service limitations.

- Exit and migration arrangements.

### 14.4 Customer isolation
Customer workloads must not be combined carelessly.

At minimum:

- Separate application deployments.

- Separate environment variables and secrets.

- Separate database credentials.

- Separate databases or appropriately isolated database instances.

- Restricted network access.

- Customer-specific backups.

- Customer-specific operational records.

A shared VPS may host multiple isolated customer applications only after capacity, security and recovery implications have been assessed.

Higher-risk or higher-value customers may require dedicated infrastructure.
### 14.5 Hosting service levels
UTS must not advertise uptime guarantees, 24/7 support or recovery times unless it has the monitoring, staffing, provider commitments and tested procedures necessary to deliver them.

Service-level agreements must define:

- Availability measurement.

- Support hours.

- Response times.

- Maintenance windows.

- Backup frequency.

- Recovery objectives.

- Exclusions.

- Third-party provider dependencies.

- Incident communication.

- Customer responsibilities.

### 14.6 Commercial model
Potential packages may include:

**Managed Website Hosting**

- Website deployment.

- Domain/DNS coordination.

- SSL.

- Routine updates.

- Defined backup arrangements.

**Managed Application Hosting**

- Application and database deployment.

- Monitoring.

- Backup and restoration.

- Maintenance.

- Defined technical support.

**Managed Infrastructure Operations**

- Infrastructure administration.

- Monitoring and alerting.

- Security maintenance.

- Deployment support.

- Capacity and performance reviews.

Pricing must account for infrastructure, storage, backups, software, support time, payment fees, taxes, risk and sustainable margin.

UTS should retain ownership of its customer relationship and service processes while making infrastructure-provider dependencies transparent.
### 14.7 Hosting governance
Before accepting customer hosting engagements, UTS must establish:

- Hosting service terms.

- Customer responsibility matrix.

- Data-processing and privacy terms where applicable.

- Backup and recovery policy.

- Incident response procedure.

- Acceptable-use requirements.

- Support and escalation process.

- Infrastructure and subscription register.

- Customer exit and data-export procedure.

The initial UTS corporate website will serve as an internal reference deployment for this future service capability.

It does not automatically establish that UTS is ready to host critical customer systems.
## 15. Security Architecture
### 15.1 Application security
The application must implement:

- Server-side authorization.

- Secure administrator authentication.

- Input validation.

- Secure session management.

- Protected environment secrets.

- Appropriate security headers.

- Rate limiting.

- Spam protection.

- Dependency vulnerability checks.

- Controlled file uploads.

- Safe error handling.

- Appropriate logging.

### 15.2 Data protection
- Collect only necessary personal information.

- Restrict enquiry data to authorised users.

- Define retention and deletion procedures.

- Protect database credentials.

- Use HTTPS for production traffic.

- Apply suitable storage access policies.

- Avoid logging sensitive user-submitted content unnecessarily.

### 15.3 Administrative security
- No public administrator registration.

- No default production passwords.

- Restricted administrator provisioning.

- Least-privilege roles.

- Auditable administrative operations.

- Controlled account removal.

- Documented recovery of administrative access.

### 15.4 Operational security
- Keep dependencies updated.

- Protect SSH and infrastructure administration.

- Restrict database network access.

- Use secure backups.

- Monitor application errors.

- Maintain deployment rollback capability.

- Review access to Cloudflare, hosting and GitHub accounts.

### 15.5 Secrets management
The following must never be committed to Git:

- Database passwords.

- Payload secret.

- R2 access keys.

- Production API tokens.

- SMTP credentials.

- SSH private keys.

- Authentication secrets.

A .env.example file may document required variable names and descriptions, but must contain no real credentials.
## 16. External Integrations
The initial system should keep external integrations limited.

Potential integrations include:

- Cloudflare DNS and CDN.

- Cloudflare R2 object storage.

- SMTP or transactional email provider.

- Analytics platform.

- GitHub Actions.

- Container image registry.

- Hosting and deployment platform.

Each integration must have:

- A documented purpose.

- A named configuration owner.

- Secure credential handling.

- Failure handling.

- Appropriate logging.

- A replacement or exit consideration where practical.

Email delivery failure must not cause a successfully stored enquiry to disappear.
## 17. Testing and Quality Assurance
### 17.1 Testing layers
**Unit tests**

- Validation functions.

- Utility functions.

- Content transformations.

- Access-control helper logic.

**Integration tests**

- Payload collection access.

- CMS operations.

- Database persistence.

- Enquiry creation and authorization.

- Media configuration.

- Content publication behaviour.

**End-to-end tests**

- Public navigation.

- Responsive navigation.

- Public page rendering.

- Enquiry submission.

- Administrator authentication.

- CMS content creation and publication.

- Permission restrictions.

**Security tests**

- Unauthorized collection access.

- Public API exposure.

- Role escalation.

- Input validation.

- Upload restrictions.

- Secret exposure.

- Rate limiting.

- Administrative route protection.

**Operational tests**

- Production build.

- Container startup.

- Database migration.

- Backup.

- Restoration.

- Deployment rollback.

### 17.2 Required test evidence
Tests must be reproducible and documented.

A passing development test is not sufficient evidence that production deployment and recovery are reliable.
### 17.3 Release quality gate
A production release must not proceed if:

- A critical security defect remains unresolved.

- Public users can access restricted CMS records.

- Enquiry data is exposed.

- Database migrations are unverified.

- Media disappears on application redeployment.

- Backup restoration has not been demonstrated.

- Production configuration contains unprotected secrets.

- The approved acceptance criteria remain unmet.

## 18. CI/CD and Source Control
### 18.1 GitHub repository
Repository:

Urodin-Tech-Systems/UTS-Website
### 18.2 Branching approach
The project should begin with:

- main — stable, reviewed and deployable code.

- Feature branches — isolated implementation work.

- Fix branches — controlled corrections.

Direct unreviewed changes to production code should be avoided.
### 18.3 Automated checks
GitHub Actions should perform appropriate checks such as:

1. Dependency installation using the lockfile.

2. TypeScript type checking.

3. ESLint.

4. Unit and integration tests.

5. Production build verification.

6. Container image build.

7. Dependency or security checks where configured.

Deployment must only use approved code and images.
### 18.4 Commit discipline
Commits should be meaningful and traceable.

Large unrelated changes should not be combined into a single commit merely for convenience.
## 19. Environment Configuration
The application must support separate development, test and production configuration.

An initial environment variable inventory should include:

| **Variable** | **Purpose** |
| --- | --- |
| DATABASE_URL | PostgreSQL connection |
| PAYLOAD_SECRET | Payload authentication and cryptographic secret |
| NEXT_PUBLIC_SERVER_URL | Public application URL where required |
| R2_BUCKET | Object-storage bucket |
| R2_ACCESS_KEY_ID | Object-storage access identifier |
| R2_SECRET_ACCESS_KEY | Object-storage secret |
| R2_ENDPOINT | S3-compatible endpoint |
| R2_PUBLIC_URL | Public media URL |
| EMAIL_SERVER | Email service configuration, if enabled |
| EMAIL_FROM | Approved sender identity, if enabled |
Actual values must be supplied through the appropriate secure environment.

The final variable names must be aligned with the selected Payload and integration package configurations during implementation.
## 20. Monitoring and Operations
Production operation must include:

- Application health checks.

- Error logging.

- Deployment records.

- Database monitoring.

- Storage monitoring.

- Resource usage monitoring.

- SSL certificate monitoring.

- Backup status.

- Security updates.

A simple, documented operational model is preferred initially.

Monitoring complexity should increase only as actual service requirements grow.
# PART C — IMPLEMENTATION AND ACCEPTANCE
## 21. Implementation Sequence
Development will proceed in the following controlled engineering stages.
### Stage 0 — Repository and development foundation
- Create the official GitHub repository.

- Establish the local project directory.

- Initialise Git.

- Establish project conventions.

- Create the initial README.

- Establish environment configuration examples.

- Confirm development tooling.

**Exit condition:** Clean repository, reproducible local environment and approved baseline.
### Stage 1 — Application foundation
- Initialise Next.js with TypeScript.

- Configure App Router.

- Configure Tailwind CSS.

- Integrate Payload CMS.

- Configure PostgreSQL.

- Establish the application directory structure.

- Establish environment configuration.

- Confirm successful local startup.

**Exit condition:** Next.js and Payload run together with PostgreSQL and the initial CMS administrator workflow.
### Stage 2 — CMS and data architecture
- Implement user roles.

- Implement access controls.

- Create the approved collections.

- Create global configuration.

- Implement content publication.

- Configure navigation.

- Configure media collections.

- Integrate S3-compatible storage.

- Implement database migrations.

**Exit condition:** CMS collections, permissions, publication workflow and media persistence are verified.
### Stage 3 — Corporate website foundation
- Establish design tokens.

- Build shared components.

- Implement global header and footer.

- Implement desktop and mobile navigation.

- Implement homepage.

- Implement corporate pages.

- Implement responsive layouts.

**Exit condition:** Core public website structure is functional and connected to CMS-managed content.
### Stage 4 — Business functionality
- Services catalogue.

- Product catalogue.

- Portfolio and case studies.

- Insights and news.

- Partnerships.

- Contact and enquiry workflows.

- Approved downloadable documents.

- SEO and metadata.

**Exit condition:** All required business-facing functionality is implemented and tested.
### Stage 5 — Security and quality assurance
- Test authentication.

- Test role-based access.

- Test public data exposure.

- Test forms and anti-spam protection.

- Test media uploads.

- Test responsive behaviour.

- Test accessibility.

- Test performance.

- Verify database and backup procedures.

**Exit condition:** All critical acceptance tests pass and unresolved defects are documented and assessed.
### Stage 6 — Production deployment
- Procure and configure hosting.

- Configure DNS and HTTPS.

- Configure PostgreSQL.

- Configure object storage.

- Configure deployment pipeline.

- Deploy approved application image.

- Run migrations.

- Configure monitoring.

- Verify backups and recovery.

- Publish approved corporate content.

- Obtain proprietor release approval.

**Exit condition:** Production acceptance and formal release approval.
### Stage 7 — Operational handover
- Document hosting and deployment.

- Document CMS administration.

- Document backup and recovery.

- Document incident response.

- Verify account ownership and access recovery.

- Record release version.

- Establish maintenance responsibilities.

**Exit condition:** UTS can operate and maintain the website without depending on undocumented developer knowledge.
## 22. Final Acceptance Checklist
The website is ready for launch only when the following requirements are satisfied.
### Corporate website
☐ All required public sections are implemented.

☐ Corporate content is approved.

☐ Product status is accurate.

☐ No unsupported corporate claims are published.

☐ Responsive layouts are verified.

☐ Desktop and mobile navigation work.

☐ Public enquiry workflows function.

☐ SEO configuration is complete.
### CMS
☐ Administrator authentication works.

☐ Roles and permissions are verified.

☐ Pages are manageable without source-code edits.

☐ Products and services are manageable.

☐ Portfolio and insights are manageable.

☐ Navigation is manageable.

☐ Media is manageable.

☐ Publication workflow works.

☐ Enquiries are protected and manageable.

☐ Audit history is available.
### Infrastructure
☐ PostgreSQL is configured.

☐ Database migrations are controlled.

☐ Media uses external object storage.

☐ Application redeployment does not remove media.

☐ Production secrets are protected.

☐ HTTPS is active.

☐ Database backups are configured.

☐ Restoration has been tested.

☐ Monitoring is available.

☐ Deployment rollback is documented.
### Engineering
☐ Type checking passes.

☐ Linting passes.

☐ Automated tests pass.

☐ Production build succeeds.

☐ Container build succeeds.

☐ Critical security findings are resolved.

☐ Documentation is complete.

☐ Release approval is recorded.
## 23. Risks and Mitigation


| **Risk** | **Mitigation** |
| --- | --- |
| Hosting cost increases | Maintain provider portability and review actual usage. |
| Provider outage | Maintain backups, recovery procedures and deployment portability. |
| Media loss | Use external object storage and independent recovery controls. |
| Database loss | Maintain off-site backups and test restoration. |
| CMS privilege escalation | Enforce server-side access policies and test role boundaries. |
| Poor performance | Measure real application behaviour and scale resources when justified. |
| Overengineering | Keep initial architecture integrated and introduce services only when required. |
| AI-generated implementation defects | Require review, tests and acceptance evidence. |
| Uncontrolled content publication | Enforce editorial roles and approval processes. |
| Future customer hosting risks | Introduce customer isolation, service terms and operational controls before commercial delivery. |
## 24. Architecture Decisions Register
The following decisions are approved for implementation.

| **Decision** | **Approved position** |
| --- | --- |
| Application architecture | Integrated Next.js and Payload CMS |
| Frontend framework | Next.js App Router and React |
| Primary language | TypeScript |
| CMS | Payload CMS |
| Database | PostgreSQL |
| Database adapter | Payload PostgreSQL adapter / Drizzle |
| Styling | Tailwind CSS |
| Validation | Zod |
| Package manager | pnpm |
| Testing | Vitest and Playwright |
| Media storage | S3-compatible object storage |
| Initial object-storage candidate | Cloudflare R2 |
| Initial hosting model | Rented cloud VPS |
| Deployment management | Coolify |
| Production build | GitHub Actions / container image workflow |
| DNS/CDN candidate | Cloudflare |
| Vercel Hobby | Not approved for commercial production use |
| Vercel Pro | Retained as an alternative |
| Public registration | Not included |
| Customer portal | Future scope |
| Microservices | Not required initially |
| Physical server ownership | Not required |
## 25. Governance and Change Control
This document is the final approved pre-coding engineering baseline.

The proprietor retains authority over:

- Business scope.

- Corporate identity and public claims.

- Material architecture changes.

- Hosting expenditure.

- Security risk acceptance.

- Production release.

The implementation team must not silently change approved architectural decisions.

A material change must include:

- The reason for the change.

- The requirement it addresses.

- The technical and commercial impact.

- Security and operational implications.

- Alternatives considered.

- The approving authority.

Minor implementation choices that do not change the approved architecture may be made during development and recorded in the project documentation.
## 26. Final Project Direction
The UTS corporate website will be built as a professional, CMS-driven corporate platform using:

**Next.js + React + TypeScript + Payload CMS + PostgreSQL.**

It will use external S3-compatible object storage, portable container deployment, controlled CI/CD and a rented cloud infrastructure model.

The project will begin with the corporate website itself. Future managed hosting services will build on the experience, deployment procedures, documentation and operational controls established through this implementation.

The objective is not simply to publish a website. It is to establish a maintainable technology platform that UTS can operate confidently and use as a foundation for its future digital services.

**Project Owner:** Founder / Managing Director, Urodin Tech Systems

**Final Approval:** ______________________________

**Approval Date:** ______________________________

**Document Control:** UTS Corporate Website Software Requirements Specification & Technical Architecture Document, Version 1.0.

**Governing Business Reference:** UTS Official Corporate Business Plan 2027–2030, Version 2.0.

**Project Reference:** UTS Corporate Website Project Plan, Version 1.1.
