export interface SystemCaseStudy {
  title: string;
  context: string;
  category: string;
  summary: string;
  flow?: string[];
  highlights: string[];
  stack: string[];
  link?: {
    label: string;
    href: string;
  };
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  location: string;
  bullets: string[];
  stack: string[];
}

export interface Endorsement {
  quote: string;
  author: string;
  role: string;
  relationship: string;
}

export const PROFILE = {
  name: 'A Novi Ali Syabani',
  shortName: 'ali.syabani',
  role: 'Data & Automation Engineer',
  headline:
    'I build high-volume production data pipelines and automation workflows that scale without babysitting.',
  subheadline:
    'Remote-proven engineer with Backend (Go) & Machine Learning roots—bridging real-time data infrastructure, Python automation, and practical AI for fast-moving teams.',
  location: 'Yogyakarta, Indonesia (UTC+7)',
  availability: 'Open to Remote Opportunities · US · EU · APAC',
  email: 'alisabani86@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/anovialisyabani/',
    github: 'https://github.com/alisabani86',
    mediumArticle:
      'https://medium.com/p/achieve-a-consistent-and-organized-database-structures-using-alembic-7d9413b460b5',
    githubPortfolioRepo: 'https://github.com/alisabani86/data-analayst-project',
  },
};

export const CASE_STUDIES: SystemCaseStudy[] = [
  {
    title: 'Real-Time Streaming & Analytical Data Platform',
    context: 'Bangunindo · Production Infrastructure',
    category: 'Data Engineering',
    summary:
      'Operating large-scale, high-volume production data pipelines for daily ingestion, real-time event streaming, and fast analytical querying.',
    flow: ['Apache NiFi', 'Kafka / RabbitMQ', 'ClickHouse', 'Grafana & Zabbix'],
    highlights: [
      'Orchestrate and maintain production ingestion pipelines with Apache NiFi.',
      'Manage ClickHouse analytical storage paired with Apache Kafka and RabbitMQ messaging.',
      'Containerize Python validation services on Docker & Linux VMs with Grafana and Zabbix monitoring.',
    ],
    stack: ['Apache NiFi', 'Apache Kafka', 'ClickHouse', 'RabbitMQ', 'Docker', 'Python', 'Grafana', 'Zabbix'],
  },
  {
    title: 'Production Bulk-Validation & Operations Automation',
    context: 'RedAwning · Remote Operations',
    category: 'Automation & AI',
    summary:
      'Built Python automation tools interacting directly with live production databases to eliminate repetitive manual operations for a US hospitality platform.',
    flow: ['Live Prod DB', 'Python Engine', '1,000+ Bulk Checks', 'Ops Automated'],
    highlights: [
      'Automated bulk validation across 1,000+ records, cutting manual operational review time dramatically.',
      'Engineered automated cancellation-policy workflows and end-to-end AI/scraping pipelines.',
      'Analyzed large operational datasets to surface bottlenecks and ship practical workflow improvements.',
    ],
    stack: ['Python', 'SQL', 'Production DBs', 'AI Workflows', 'Data Scraping', 'Linux'],
  },
  {
    title: 'OCR Document Extraction & Search Pipeline',
    context: 'Privy · Machine Learning Engineering',
    category: 'ML & Document AI',
    summary:
      'Designed an automated document parsing and indexing workflow that lets internal teams search document contents without opening files one by one.',
    flow: ['Raw Docs', 'OCR + scikit-learn', 'Indexed Store', 'Instant Search'],
    highlights: [
      'Combined OCR and scikit-learn models in Python to extract structured text from documents.',
      'Indexed extracted content for fast internal lookup across verification workflows.',
      'Built on top of prior Go backend experience supporting user verification tools.',
    ],
    stack: ['Python', 'OCR', 'scikit-learn', 'Flask', 'Go', 'REST APIs'],
  },
  {
    title: 'GetMinBuddy — Multi-Tenant AI WhatsApp SaaS',
    context: 'Indie SaaS · Archived Build',
    category: 'Indie Product',
    summary:
      'End-to-end multi-tenant WhatsApp Business AI assistant platform powered by RAG, PostgreSQL Row-Level Security, and a full containerized observability stack.',
    flow: ['WhatsApp API', 'Flask + RAG', 'Postgres RLS', 'Prometheus / Grafana'],
    highlights: [
      'Designed multi-tenant PostgreSQL schema with Row-Level Security (RLS) and Vector DB retrieval for fast RAG responses.',
      'Built full-stack architecture with Flask backend, Next.js frontend, Nginx reverse proxy, and Docker Compose deployment.',
      'Instrumented production observability using Prometheus, Loki, and Grafana for metrics and centralized logging.',
    ],
    stack: ['Python (Flask)', 'Next.js', 'TypeScript', 'PostgreSQL (RLS)', 'RAG', 'Docker', 'Nginx', 'Prometheus', 'Loki', 'Grafana'],
  },
  {
    title: 'Quiet Reader — Offline Android Book Reader',
    context: 'Indie Product · Closed Beta',
    category: 'Indie Product',
    summary:
      'Ultra-minimalist, 100% offline Android book reader built with Flutter for distraction-free reading—no ads, no accounts, and no bookstore clutter.',
    highlights: [
      'Built offline-first EPUB reading experience with Riverpod state management and local SQLite persistence.',
      'Features a dark-room Extra-Dim Torch Wheel, paper comfort themes, and quick quote pinning—currently in Closed Beta.',
    ],
    stack: ['Flutter', 'Dart', 'Riverpod', 'SQLite', 'Offline-First'],
    link: {
      label: 'Landing Page',
      href: 'https://alisabani86.github.io/quiet-reader-web/',
    },
  },
  {
    title: 'Data Analysis & Engineering Sandbox',
    context: 'Open Source · GitHub',
    category: 'Open Source',
    summary:
      'Public collection of data analysis notebooks, Python scripts, visualization experiments, and automation utilities.',
    highlights: [
      'End-to-end exploratory data analysis, cleaning, and visualization workflows in Python.',
      'Practical scripts and templates for data manipulation and reporting.',
    ],
    stack: ['Python', 'SQL', 'Data Analysis', 'Data Visualization', 'Tableau'],
    link: {
      label: 'View on GitHub',
      href: 'https://github.com/alisabani86/data-analayst-project',
    },
  },
];

export const STACK_GROUPS = [
  {
    title: 'Data & Streaming',
    description: 'Ingestion, event streaming, orchestration, and fast analytical storage.',
    items: ['Apache NiFi', 'Apache Kafka', 'ClickHouse', 'Apache Airflow', 'SQL', 'RabbitMQ'],
  },
  {
    title: 'Automation & Backend',
    description: 'Production services, containerized scripts, and reliable delivery.',
    items: ['Python', 'Go (Golang)', 'Docker', 'CI/CD', 'Linux', 'Shell Scripting', 'REST APIs', 'Flask'],
  },
  {
    title: 'ML & Observability',
    description: 'Document extraction, applied ML, and proactive infrastructure monitoring.',
    items: ['Grafana', 'Zabbix', 'scikit-learn', 'OCR', 'PyTorch', 'NLP', 'Computer Vision', 'Git'],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    role: 'Data Engineer',
    company: 'Bangunindo',
    period: 'Jul 2026 — Present',
    location: 'Jakarta, Indonesia · Remote',
    bullets: [
      'Operate and maintain large-scale, high-volume production data pipelines using Apache NiFi for daily ingestion and orchestration.',
      'Manage ClickHouse for high-speed analytical data storage and querying.',
      'Integrate Apache Kafka and RabbitMQ for real-time event streaming and asynchronous service messaging.',
      'Containerize and run Python data-validation functions on Docker and Linux VMs to ensure pipeline data quality.',
      'Monitor system health, pipeline reliability, and infrastructure metrics using Grafana and Zabbix.',
    ],
    stack: ['Apache NiFi', 'ClickHouse', 'Apache Kafka', 'RabbitMQ', 'Docker', 'Python', 'Grafana', 'Zabbix'],
  },
  {
    role: 'Automation Programmer',
    company: 'RedAwning',
    period: 'Jun 2024 — Jun 2026',
    location: 'Remote (US Hospitality Platform)',
    bullets: [
      'Built Python automation tools connected to live production databases to validate 1,000+ records in bulk, significantly cutting manual operational review time.',
      'Developed automated cancellation-policy workflows and end-to-end AI/automation scripts to accelerate day-to-day operations.',
      'Created Python scripts for data scraping, data manipulation, listing optimization, and search engine emulation.',
      'Analyzed patterns across large datasets to identify operational bottlenecks and ship practical automation improvements.',
    ],
    stack: ['Python', 'SQL', 'AI Automation', 'Data Scraping', 'Linux'],
  },
  {
    role: 'Machine Learning Engineer',
    company: 'Privy',
    period: 'Aug 2022 — Apr 2023',
    location: 'Yogyakarta, Indonesia',
    bullets: [
      'Built OCR and machine learning (scikit-learn, Python) document-extraction pipelines to parse and index documents automatically.',
      'Enabled internal teams to search document contents directly without manually opening files one by one.',
    ],
    stack: ['Python', 'OCR', 'scikit-learn', 'PyTorch', 'NLP', 'Flask'],
  },
  {
    role: 'Back End Engineer (Full-time & Intern)',
    company: 'Privy',
    period: 'Dec 2021 — Aug 2022',
    location: 'Yogyakarta, Indonesia',
    bullets: [
      'Started as an engineering intern building fullstack/backend features across Go and Vue.js, earning a full-time conversion offer after 3 months.',
      'Developed and maintained internal Go backend tools supporting user data verification workflows.',
    ],
    stack: ['Go', 'Vue.js', 'REST APIs', 'Git'],
  },
];

export const EDUCATION = {
  institution: 'Universitas Ahmad Dahlan',
  degree: "Bachelor's Degree in Information Systems",
  period: '2018 — 2022',
  honors: 'Cum Laude · GPA 3.73 / 4.00',
  certifications: [
    {
      name: 'Creating a Streaming Data Pipeline With Apache Kafka',
      issuer: 'Google Cloud (Coursera)',
      year: '2025',
    },
    {
      name: 'Intro to Deep Learning',
      issuer: 'Kaggle',
      year: '2025',
    },
    {
      name: 'Foundations: Data, Data, Everywhere',
      issuer: 'Google (Coursera)',
      year: '2023',
    },
  ],
};

export const WRITING = [
  {
    title: 'Achieve a Consistent and Organized Database Structures Using Alembic',
    platform: 'Medium',
    summary:
      'A practical guide to database schema versioning and clean migration workflows in Python projects using Alembic.',
    href: 'https://medium.com/p/achieve-a-consistent-and-organized-database-structures-using-alembic-7d9413b460b5',
    tags: ['Python', 'Alembic', 'Database Migrations', 'SQL'],
  },
];

export const ENDORSEMENTS: Endorsement[] = [
  {
    quote:
      'Strong analytical mind with the ability to simplify complex coding challenges into clean, efficient solutions. Great communicator and always open to feedback.',
    author: 'Gilang Sukma Wijaya',
    role: 'Backend Engineer',
    relationship: 'Worked together on the same team',
  },
  {
    quote:
      'Stands out for efficiency, sharp problem-solving, curiosity, and composure under pressure—adapts quickly to new technical challenges.',
    author: 'Arief Catur',
    role: 'Software Engineer',
    relationship: 'Teammate at Privy',
  },
  {
    quote:
      'Highly recommended for big data and analytical work—combines strong technical execution with clear, reliable delivery.',
    author: 'Prastha Adyatma, S.M., M.Sc',
    role: 'Academic & Researcher',
    relationship: 'Client',
  },
];
