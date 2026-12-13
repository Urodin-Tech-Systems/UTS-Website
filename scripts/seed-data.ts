export type Block = { p: string } | { h: string; level?: 2 | 3 } | { ul: string[] }

function textNode(text: string) {
  return { type: 'text', version: 1, text, format: 0, detail: 0, mode: 'normal', style: '' }
}
function para(text: string) {
  return {
    type: 'paragraph',
    version: 1,
    format: '',
    indent: 0,
    direction: 'ltr',
    textFormat: 0,
    children: [textNode(text)],
  }
}
function heading(text: string, level: 2 | 3) {
  return {
    type: 'heading',
    version: 1,
    tag: `h${level}`,
    format: '',
    indent: 0,
    direction: 'ltr',
    children: [textNode(text)],
  }
}
function list(items: string[]) {
  return {
    type: 'list',
    version: 1,
    listType: 'bullet',
    start: 1,
    tag: 'ul',
    format: '',
    indent: 0,
    direction: 'ltr',
    children: items.map((item, i) => ({
      type: 'listitem',
      version: 1,
      value: i + 1,
      format: '',
      children: [textNode(item)],
    })),
  }
}

export function toLexical(blocks: Block[]) {
  return {
    root: {
      type: 'root',
      version: 1,
      format: '',
      indent: 0,
      direction: 'ltr',
      children: blocks.map((b) =>
        'p' in b ? para(b.p) : 'ul' in b ? list(b.ul) : heading(b.h, b.level ?? 2),
      ),
    },
  }
}

export interface SeedDoc {
  collection: 'services' | 'products' | 'projects' | 'pages'
  slug: string
  data: Record<string, unknown>
}

export const SEED_DOCS: SeedDoc[] = [
  // ---------- SERVICES ----------
  {
    collection: 'services',
    slug: 'business-management-systems',
    data: {
      title: 'Business Management Systems',
      slug: 'business-management-systems',
      order: 1,
      status: 'published',
      summary:
        'Structured systems for managing everyday business operations and financial records.',
      linkLabel: 'Explore Business Management Systems',
      note: 'These are possible solution areas, not a promise that every system includes every feature. Each engagement is scoped to the actual requirements.',
      seo: {
        metaTitle: 'Business Management Systems | Urodin Tech Systems',
        metaDescription:
          'Structured Excel-based and digital business management systems for sales, purchases, stock, expenses, cashbook and management reporting in Malawi.',
      },
      body: toLexical([
        {
          p: 'Many businesses rely on separate spreadsheets, manual registers and disconnected records to manage their daily activities. We develop business management solutions that bring important operational information into a more structured and manageable system.',
        },
        {
          p: 'Depending on the requirement, solutions can include product and SKU records, purchasing, sales, inventory, expenses, cashbook management, customer and supplier records, costing, reconciliation and management reporting.',
        },
        {
          p: 'Our experience includes automated Excel-based business management systems designed around the actual operating requirements of individual businesses.',
        },
        { h: 'Typical solution areas' },
        {
          ul: [
            'Product and SKU management.',
            'Purchasing and sales records.',
            'Inventory and stock valuation.',
            'Weighted-average costing and cost of goods sold.',
            'Cashbook and payment-channel records.',
            'Expense and financial tracking.',
            'Customer and supplier records.',
            'Management reports and dashboards.',
            'Monthly and annual management accounts.',
          ],
        },
      ]),
    },
  },
  {
    collection: 'services',
    slug: 'software-development',
    data: {
      title: 'Custom Software Development',
      slug: 'software-development',
      order: 2,
      status: 'published',
      summary: 'Purpose-built applications and digital systems for specific business requirements.',
      linkLabel: 'Explore Software Development',
      seo: {
        metaTitle: 'Custom Software Development | Urodin Tech Systems',
        metaDescription:
          'Purpose-built software applications, business platforms, backend services and APIs designed around specific operational requirements.',
      },
      body: toLexical([
        {
          p: 'We develop software applications and digital platforms designed around defined operational requirements. This includes requirements analysis, application architecture, user-interface development, backend services, database design, API development, testing and technical documentation.',
        },
        {
          p: 'The objective is to produce maintainable software that addresses the intended problem rather than adding unnecessary complexity.',
        },
        { h: 'Typical areas' },
        {
          ul: [
            'Business applications.',
            'Web-based management platforms.',
            'Backend services and APIs.',
            'Database-driven applications.',
            'Workflow and process digitisation.',
            'Application improvements and integration.',
          ],
        },
      ]),
    },
  },
  {
    collection: 'services',
    slug: 'web-development',
    data: {
      title: 'Website Development and Digital Platforms',
      slug: 'web-development',
      order: 3,
      status: 'published',
      summary: 'Professional websites and digital platforms for organisations and businesses.',
      linkLabel: 'Explore Web Development',
      seo: {
        metaTitle: 'Website Development | Urodin Tech Systems',
        metaDescription:
          'Professional, responsive websites and digital platforms with content management, domain and hosting configuration and basic search optimisation.',
      },
      body: toLexical([
        {
          p: 'We develop websites and digital experiences that help organisations communicate their services, establish an online presence and support their digital activities.',
        },
        {
          p: 'Work may include website design and development, content management, responsive interfaces, domain and hosting configuration, basic search optimisation and ongoing website improvements.',
        },
        { h: 'Typical areas' },
        {
          ul: [
            'Corporate and business websites.',
            'Content-managed websites.',
            'Responsive web interfaces.',
            'Website maintenance and updates.',
            'Domain and hosting configuration.',
            'Basic search engine optimisation.',
          ],
        },
      ]),
    },
  },
  {
    collection: 'services',
    slug: 'it-infrastructure',
    data: {
      title: 'IT Infrastructure and Systems',
      slug: 'it-infrastructure',
      order: 4,
      status: 'published',
      summary: 'Practical support for the systems and infrastructure organisations rely on.',
      linkLabel: 'Explore IT Infrastructure',
      seo: {
        metaTitle: 'IT Infrastructure and Systems | Urodin Tech Systems',
        metaDescription:
          'Practical IT systems and infrastructure support: system configuration, networking, deployment assistance, troubleshooting and operations.',
      },
      body: toLexical([
        {
          p: 'We support technology environments through system configuration, deployment assistance, troubleshooting and infrastructure-related technical work.',
        },
        {
          p: 'Depending on the engagement, this can include operating systems, servers, networking, connectivity, application environments, backup arrangements and system administration.',
        },
        { h: 'Typical areas' },
        {
          ul: [
            'Linux and Windows systems.',
            'Server and application configuration.',
            'Network and connectivity support.',
            'Deployment and environment configuration.',
            'System troubleshooting.',
            'Backup and recovery planning.',
            'Infrastructure documentation.',
          ],
        },
      ]),
    },
  },
  {
    collection: 'services',
    slug: 'systems-integration',
    data: {
      title: 'Systems Integration and Automation',
      slug: 'systems-integration',
      order: 5,
      status: 'published',
      summary: 'Connecting information systems and improving repetitive processes.',
      linkLabel: 'Explore Integration and Automation',
      seo: {
        metaTitle: 'Systems Integration and Automation | Urodin Tech Systems',
        metaDescription:
          'APIs, integrations and automation that connect systems, structure information flows and reduce repetitive manual processes.',
      },
      body: toLexical([
        {
          p: 'Organisations often work with multiple systems that do not exchange information effectively. We help assess integration requirements and develop practical ways to improve information flow between applications and services.',
        },
        { h: 'Typical areas' },
        {
          ul: [
            'API development and integration.',
            'Data exchange between applications.',
            'Workflow automation.',
            'Structured data processing.',
            'Reporting and information flows.',
            'Integration planning and technical support.',
          ],
        },
      ]),
    },
  },
  {
    collection: 'services',
    slug: 'technology-advisory',
    data: {
      title: 'Technology Advisory',
      slug: 'technology-advisory',
      order: 6,
      status: 'published',
      summary: 'Practical guidance for technology decisions and digital improvement.',
      linkLabel: 'Explore Technology Advisory',
      seo: {
        metaTitle: 'Technology Advisory | Urodin Tech Systems',
        metaDescription:
          'Practical technical input to assess technology needs, understand options and plan improvements aligned with operational requirements.',
      },
      body: toLexical([
        {
          p: "Technology decisions should be based on the organisation's needs, available resources and long-term operating requirements. We provide practical technical input to help organisations assess their current environment and identify appropriate improvements.",
        },
        { h: 'Typical areas' },
        {
          ul: [
            'Technology needs assessment.',
            'Systems and software selection guidance.',
            'Digital transformation planning.',
            'Infrastructure and application planning.',
            'Solution requirements analysis.',
            'Technical documentation and recommendations.',
          ],
        },
      ]),
    },
  },
  // ---------- PRODUCTS ----------
  {
    collection: 'products',
    slug: 'opspilot',
    data: {
      title: 'UTS OpsPilot',
      slug: 'opspilot',
      status: 'published',
      availabilityStatus: 'in-development',
      productCategory: 'IT Operations & Infrastructure Management Platform',
      summary:
        'A multi-tenant IT operations and infrastructure management platform in development, helping organisations manage IT assets, sites and infrastructure resources with improved visibility and accountability.',
      seo: {
        metaTitle: 'OpsPilot — IT Operations Platform in Development | UTS',
        metaDescription:
          'UTS OpsPilot is an in-development multi-tenant IT operations and infrastructure management platform with tenant isolation, access control and inventory foundations. Not yet commercially available.',
      },
      features: [
        'Multi-tenant architecture with PostgreSQL row-level security tenant isolation.',
        'OIDC authentication with database-backed sessions and server-enforced permissions.',
        'Inventory Core: organisation-scoped sites and assets, including archive and restore.',
        'Member administration with invite, role-change and suspend/remove controls.',
        'Asset custodians and a controlled transfer lifecycle between people.',
        'Append-only audit events for accountable operational changes.',
      ].join('\n'),
      developmentPosition:
        'Implemented and verified in the development repository: the multi-tenant platform foundation, OIDC session and access-control engineering, Inventory Core for organisation sites and assets, member administration, asset custodianship with controlled transfers, and audit-event foundations. An audit viewer is in progress on the development branch. Monitoring, incident management, AI-assisted operations and automated remediation are deferred roadmap items, not implemented features. OpsPilot is not production-ready and has no production deployments.',
      technologyFoundation: 'Next.js, TypeScript, FastAPI and PostgreSQL.',
      importantNote:
        'OpsPilot has not been commercially released. Live infrastructure monitoring, incident management and automated remediation are not currently available. Screenshots shown on this page are from a development build using demonstration data.',
      body: toLexical([
        {
          p: 'Organisations depend on IT assets, sites and infrastructure resources that must be identified, assigned and accounted for. OpsPilot is being developed as a multi-tenant platform to give operations teams structured visibility over those resources and progressively establish disciplined IT operations workflows.',
        },
        {
          p: 'Its engineering emphasises secure tenancy: identity and access control, database-enforced tenant isolation, permission-aware interfaces and auditable changes to assets, custodians and membership.',
        },
      ]),
    },
  },
  {
    collection: 'products',
    slug: 'mova',
    data: {
      title: 'MOVA',
      slug: 'mova',
      status: 'published',
      availabilityStatus: 'in-development',
      productCategory: 'Management & Operations Value Application',
      summary:
        'An enterprise management and operations platform in development, designed to help organisations structure operations, manage organisational information and progressively support configurable workflows, approvals and resource accountability.',
      seo: {
        metaTitle: 'MOVA — Operations & Workflow Platform in Development | UTS',
        metaDescription:
          'MOVA (Management & Operations Value Application) is an in-development enterprise operations platform. Organisation profile management is implemented; further business modules are planned. Not yet commercially available.',
      },
      features: [
        'Implemented: organisation profile management, including identity, contact, address, localisation and financial configuration.',
        'Implemented: server-resolved organisation context with deny-by-default permissions and tenant isolation.',
        'Implemented: changed-field audit trail and a permission-aware application shell.',
        'Planned: department hierarchy and organisational structures beyond the core profile.',
        'Planned: sites, stores, procurement and stock management.',
        'Planned: finance, asset and resource management modules.',
        'Planned: configurable approval workflows with correction and resubmission.',
        'Planned: operational reporting and offline-ready synchronisation.',
      ].join('\n'),
      designPrinciples: [
        'Configuration over unnecessary custom coding.',
        'Modular architecture.',
        'Workflow-first design.',
        'Role-driven access.',
        'Accountability and auditability.',
        'Mobile-first usability.',
        'Offline-ready architectural direction.',
        'Reusable forms, approvals and workflow components.',
      ].join('\n'),
      developmentPosition:
        'Implemented and merged to the MOVA repository main branch: the application foundation, authentication, server-verified tenant and organisation context, and organisation profile management (Slice C), with automated backend, PostgreSQL row-level-security and frontend tests passing in hosted CI. MOVA has not been deployed or commercially released, and the business modules listed as planned are not yet implemented.',
      technologyFoundation:
        'Next.js, React, TypeScript, Tailwind CSS, Python, Django REST Framework and PostgreSQL.',
      importantNote:
        'MOVA is not a completed ERP and is not deployed. Features marked as planned describe the direction of development, not available functionality. Screenshots shown on this page are from a development build using demonstration data.',
      body: toLexical([
        {
          p: 'Many organisations still manage internal activities through paper forms, spreadsheets, emails and separate departmental records, which makes responsibilities, progress and decision history hard to follow. MOVA is being developed to structure organisational information and operations in one accountable platform.',
        },
        {
          p: 'Its defining principle is configurability: organisations should be able to adapt appropriate parts of the platform to their structures, roles, policies and requirements without source-code changes for every routine variation. Work so far has established the secure foundation and organisation profile management; the wider business modules remain under development.',
        },
      ]),
    },
  },
  // ---------- PROJECTS ----------
  {
    collection: 'projects',
    slug: 'stacks-trading',
    data: {
      title: 'Stacks Trading — Excel Business Management System',
      slug: 'stacks-trading',
      status: 'published',
      projectCategory: 'Business Information Systems | Completed',
      projectStatusLabel: 'Completed solution',
      technology: 'Microsoft Excel',
      clientName: 'Stacks Trading',
      clientPermissionConfirmed: true,
      summary:
        'An automated Excel-based business management solution covering product records, purchasing, sales, stock control, costing, cashbook management and financial reporting.',
      outcomeSummary:
        'Automated Excel-based business management system for a retail trading business, covering purchasing, sales, stock, costing, cashbook and management reporting.',
      seo: {
        metaTitle: 'Stacks Trading — Excel Business Management System | UTS',
        metaDescription:
          'Completed automated Excel business management system for Stacks Trading: products, purchasing, sales, stock control, weighted-average costing, cashbook and reporting.',
      },
      body: toLexical([
        { h: 'Overview' },
        {
          p: 'An automated Excel-based business management system developed to support the day-to-day operations and management reporting needs of a retail trading business.',
        },
        { h: 'Solution details' },
        {
          p: 'The system was structured around a 48-product master register and supports purchasing, sales, stock management and financial tracking. It was designed with capacity for up to 6,000 sales records.',
        },
        { h: 'Key functionality', level: 3 },
        {
          ul: [
            'Product master and SKU records.',
            'Purchasing and sales registers.',
            'Opening stock and stock movement tracking.',
            'Reorder levels and physical stock controls.',
            'SKU-based weighted-average costing.',
            'Inventory valuation and cost-of-goods-sold calculations.',
            'Cashbook covering cash, Airtel Money, TNM Mpamba and bank transactions.',
            'Debtor and supplier records.',
            'Payments and transfers.',
            'Expense and payroll records.',
            'Bank reconciliation.',
            'Monthly closing and annual summaries.',
            'Profit-and-loss and management reporting.',
            'Management dashboard and operational alerts.',
            'Protected formulas, validation and user guidance.',
          ],
        },
      ]),
    },
  },
  {
    collection: 'projects',
    slug: 'fs-collection',
    data: {
      title: 'F&S Collection — Excel Business Management System',
      slug: 'fs-collection',
      status: 'published',
      projectCategory: 'Business Information Systems | Completed',
      projectStatusLabel: 'Completed solution',
      technology: 'Microsoft Excel',
      clientName: 'F&S Collection',
      clientPermissionConfirmed: true,
      summary:
        'A tailored Excel-based business management solution supporting retail operations, SKU-level stock costing, purchasing, sales, cashbook records and monthly and annual management reporting.',
      outcomeSummary:
        'Tailored Excel-based business management and accounts system supporting retail operations, stock management and management reporting across 19 interconnected worksheets.',
      seo: {
        metaTitle: 'F&S Collection — Excel Business Management System | UTS',
        metaDescription:
          'Completed tailored Excel business management system for F&S Collection: 19 interconnected worksheets covering purchases, sales, SKU costing, cashbook, reconciliation and management accounts.',
      },
      body: toLexical([
        { h: 'Overview' },
        {
          p: 'A tailored Excel-based business management and accounts system developed to support retail operations, stock management and partnership financial oversight.',
        },
        { h: 'Solution details' },
        {
          p: 'The workbook uses interconnected worksheets to organise product information, purchasing, sales, customer demand, inventory costing and financial records. The system is structured around 19 interconnected worksheets, from business setup and product master through monthly SKU-level costing to monthly management accounts and an annual summary.',
        },
        { h: 'Key functionality', level: 3 },
        {
          ul: [
            'Live operational dashboard.',
            'Product master and permanent SKU records.',
            'Purchase orders and goods-received tracking.',
            'Sales register.',
            'Customer inquiries and demand signals.',
            'Demand and reorder planning.',
            'Optional customer directory.',
            'Supplier register.',
            'Partner capital contribution records.',
            'Partner drawings.',
            'Operating expense records.',
            'Cashbook with separate account tracking.',
            'Bank reconciliation.',
            'Stock adjustments.',
            'SKU-specific weighted-average costing.',
            'Monthly stock costing engine.',
            'Monthly management accounts.',
            'Annual performance and partner summaries.',
            'Structured data-entry guidance and formula controls.',
          ],
        },
        { h: 'Management reporting', level: 3 },
        {
          p: 'The system supports reporting on revenue, cost of goods sold, gross profit, operating expenses, net profit, stock balances, retained profit, distributable profit and partner allocations.',
        },
      ]),
    },
  },
  {
    collection: 'projects',
    slug: 'anek-construction',
    data: {
      title: 'Anek Construction — Corporate Website',
      slug: 'anek-construction',
      status: 'published',
      projectCategory: 'Website Development | Historical Reference',
      projectStatusLabel: 'Historical project reference',
      technology: 'WordPress',
      clientName: 'Anek Construction',
      clientPermissionConfirmed: true,
      summary:
        'A WordPress website project involving website development, domain and hosting configuration, content management and basic search engine optimisation. This is a historical project reference; the website is no longer operational.',
      outcomeSummary:
        'WordPress corporate website developed to establish an online presence. Historical reference only — the website is no longer operational.',
      seo: {
        metaTitle: 'Anek Construction — Corporate Website (Historical) | UTS',
        metaDescription:
          'Historical reference project: a WordPress corporate website for Anek Construction covering development, domain and hosting configuration, content management and basic SEO. No longer operational.',
      },
      body: toLexical([
        { h: 'Overview' },
        {
          p: "A WordPress website developed to establish an online business presence and support the organisation's digital communication.",
        },
        { h: 'Scope of work', level: 3 },
        {
          ul: [
            'WordPress website development.',
            'Domain and hosting configuration.',
            'Website content management.',
            'Website maintenance and updates.',
            'Basic search engine optimisation.',
            'Practical ICT support and technical guidance.',
          ],
        },
        {
          p: 'Historical project reference. The website is no longer operational, so no live-site link is provided and it should not be presented as an active website.',
        },
      ]),
    },
  },
  // ---------- PAGES ----------
  {
    collection: 'pages',
    slug: 'home',
    data: {
      title: 'Home',
      slug: 'home',
      status: 'published',
      summary:
        'Urodin Tech Systems — practical business systems, software development, websites and IT infrastructure from Lilongwe, Malawi.',
      body: toLexical([
        {
          p: 'Technology should solve real operational problems. At Urodin Tech Systems, we focus on understanding how organisations work and developing solutions that make their processes more organised, efficient and manageable.',
        },
        {
          p: 'Our work spans business management systems, custom software, web platforms and IT infrastructure. We also develop our own software products around operational needs that extend beyond individual projects.',
        },
      ]),
    },
  },
  {
    collection: 'pages',
    slug: 'about',
    data: {
      title: 'About Urodin Tech Systems',
      slug: 'about',
      status: 'published',
      summary: 'Building practical technology solutions for business and organisational needs.',
      seo: {
        metaTitle: 'About Urodin Tech Systems',
        metaDescription:
          'UTS is a Malawi-based technology and software engineering business building practical digital solutions and proprietary products. Innovating Tomorrow. Empowering Business Today.',
      },
      body: toLexical([
        { h: 'Who We Are' },
        {
          p: 'Urodin Tech Systems (UTS) is a Malawi-based technology and software engineering business focused on developing practical digital solutions and providing technology services.',
        },
        {
          p: 'We work across business information systems, software development, web platforms and IT infrastructure. Our interest is not simply in introducing technology, but in making it useful within the way organisations actually operate.',
        },
        {
          p: 'Our work combines solution design, application development, business process understanding and practical technology implementation.',
        },
        {
          p: 'As an emerging business, we are building our service capability and proprietary product portfolio through focused development, real project work and continuous technical improvement.',
        },
        { h: 'Our Vision' },
        {
          p: 'To become a recognised technology business delivering useful software products and dependable digital solutions that contribute to business and institutional development.',
        },
        { h: 'Our Mission' },
        {
          p: 'To design, develop and deliver reliable, practical and cost-conscious technology products and services that help businesses and institutions improve operations, manage resources, connect systems and achieve sustainable digital transformation.',
        },
        { h: 'Our Approach' },
        { h: 'Understand the requirement', level: 3 },
        {
          p: 'We begin by understanding the organisation, its existing processes and the problem that needs to be addressed.',
        },
        { h: 'Design for practical use', level: 3 },
        {
          p: 'We consider the people, resources, systems and operational environment in which the solution will be used.',
        },
        { h: 'Develop and implement', level: 3 },
        {
          p: 'We build or configure solutions with attention to functionality, usability, security and maintainability.',
        },
        { h: 'Test and refine', level: 3 },
        {
          p: 'We verify important functionality and address issues before considering a solution complete.',
        },
        { h: 'Support effective use', level: 3 },
        {
          p: 'We value clear documentation and user guidance so that technology can be understood and used effectively.',
        },
        { h: 'Our Strategic Focus' },
        { h: 'Software Engineering & Digital Solutions', level: 3 },
        {
          p: 'Developing applications, platforms, websites, integrations and digital tools that address specific requirements.',
        },
        { h: 'IT Infrastructure & Systems', level: 3 },
        {
          p: 'Supporting the technology environments, infrastructure and systems that organisations depend on.',
        },
        { h: 'Proprietary Technology Products', level: 3 },
        {
          p: 'Building UTS-owned products that address broader operational and technology challenges.',
        },
        { h: 'Technology Innovation & Advisory', level: 3 },
        {
          p: 'Exploring practical applications of technology and helping organisations make informed technology decisions.',
        },
        { h: 'Closing statement' },
        {
          p: 'We believe useful technology starts with understanding the problem. Our goal is to build solutions that are practical today while creating room for better systems and new possibilities tomorrow.',
        },
      ]),
    },
  },
  {
    collection: 'pages',
    slug: 'services',
    data: {
      title: 'Technology Services',
      slug: 'services',
      status: 'published',
      summary: 'Technology solutions shaped around your operational needs.',
      body: toLexical([
        {
          p: 'UTS provides software, business systems and IT services for organisations seeking practical ways to improve their operations and make better use of technology.',
        },
        {
          p: 'Our services cover the assessment, design, development, implementation and improvement of technology solutions.',
        },
      ]),
    },
  },
  {
    collection: 'pages',
    slug: 'products',
    data: {
      title: 'UTS Products',
      slug: 'products',
      status: 'published',
      summary: 'Developing software for operational challenges.',
      body: toLexical([
        {
          p: 'UTS develops proprietary software products with a focus on practical organisational and technology needs. Each product has a distinct purpose and development direction.',
        },
        {
          p: 'Our products are being developed progressively, with attention to architecture, security, usability and long-term maintainability.',
        },
      ]),
    },
  },
  {
    collection: 'pages',
    slug: 'projects',
    data: {
      title: 'Projects & References',
      slug: 'projects',
      status: 'published',
      summary: 'Practical solutions built around real requirements.',
      body: toLexical([
        {
          p: 'Our project work demonstrates how we approach business systems, digital platforms and practical technology requirements. The references below distinguish completed solutions from ongoing proprietary product development.',
        },
      ]),
    },
  },
  {
    collection: 'pages',
    slug: 'insights',
    data: {
      title: 'Insights & Updates',
      slug: 'insights',
      status: 'published',
      summary: 'Ideas, developments and practical technology perspectives.',
      body: toLexical([
        {
          p: 'This is where UTS shares selected updates on its products, technology projects, business systems and practical approaches to digital improvement. Content may include product development updates, business information systems, software engineering, IT infrastructure, practical digital transformation, and company announcements and project updates.',
        },
      ]),
    },
  },
]
