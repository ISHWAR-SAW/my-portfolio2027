/**
 * Isolated editorial portfolio data for Ishwar Saw.
 * Edit text, metrics, dates, links, or chapter entries here to update the portfolio.
 */
export const portfolioData = {
  chapters: [
    { id: 'chapter-00', num: '00', label: 'Intro' },
    { id: 'chapter-01', num: '01', label: 'Craft' },
    { id: 'chapter-02', num: '02', label: 'MERN' },
    { id: 'chapter-03', num: '03', label: 'AI' },
    { id: 'chapter-04', num: '04', label: 'Safety' },
    { id: 'chapter-05', num: '05', label: 'Track Record' },
    { id: 'chapter-06', num: '06', label: 'Contact' },
  ],

  hero: {
    name: 'Ishwar Saw',
    subline: 'Engineering full-stack systems, applied AI, and safety automation.',
    status: 'OPEN TO INTERNSHIPS & FULL-TIME ROLES',
    location: 'Ranchi, Jharkhand, India',
    primaryCta: 'Begin the Story',
    secondaryCta: 'Download Resume',
    resumeUrl: '', // Add verified PDF resume URL when ready; triggers print-ready resume view otherwise
  },

  foundation: {
    objective:
      'Aspiring Full Stack & MERN Stack Developer combining end-to-end JavaScript architecture, strong computer science fundamentals (C, C++, JavaScript), and structured AI prompt engineering to build reliable, human-centered software and real-world safety automation.',
    stackMatrix: [
      {
        category: 'MERN Stack',
        tag: 'FULL-STACK',
        items: ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
      },
      {
        category: 'Frontend',
        tag: 'INTERFACE',
        items: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'Responsive UI'],
      },
      {
        category: 'Core Languages',
        tag: 'SYSTEMS',
        items: ['C', 'C++', 'JavaScript'],
      },
      {
        category: 'AI & Workflow',
        tag: 'INTELLIGENCE',
        items: ['AI Prompt Engineering', 'REST APIs', 'Git', 'GitHub', 'VS Code'],
      },
    ],
  },

  mernSystems: [
    {
      id: 'mern-ops',
      code: 'SYS-01',
      title: 'Operations & Task Control Plane',
      tag: 'MERN · REST API · AUTH',
      problem:
        'Distributed teams lose velocity when task ownership, status transitions, and audit logs live across disconnected spreadsheets.',
      architecture:
        'Normalized MongoDB schemas with Express.js REST endpoints, JWT/session authentication, and optimistic React state updates.',
      outcome:
        'Sub-100ms UI interactions with role-scoped permissions and clean API boundaries.',
      stack: ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
      liveUrl: '', // Editable slot
      repoUrl: '', // Editable slot
      previewMetrics: [
        { label: 'API Latency', value: '< 85ms' },
        { label: 'Auth', value: 'HttpOnly Session' },
        { label: 'UI', value: 'Responsive Grid' },
      ],
    },
    {
      id: 'nikhil-food-hub',
      code: 'SYS-02',
      title: 'Nikhil Food Hub — Ordering Platform',
      tag: 'REACT · COMMERCE · WHATSAPP',
      problem:
        'Local food businesses need a zero-friction mobile ordering flow without heavy marketplace commissions.',
      architecture:
        'Modular React menu catalog, persistent cart state, and structured WhatsApp order payload generator.',
      outcome:
        'Live mobile-first storefront enabling instant itemized customer orders.',
      stack: ['React.js', 'JavaScript (ES6+)', 'CSS3', 'HTML5'],
      liveUrl: 'https://lnkd.in/dkZBb3nJ',
      repoUrl: '', // Editable slot
      previewMetrics: [
        { label: 'Checkout', value: 'WhatsApp API' },
        { label: 'Viewport', value: 'Mobile-First' },
        { label: 'Status', value: 'Live' },
      ],
    },
  ],

  expenseGuard: {
    title: 'ExpenseGuard AI',
    tagline: 'Applied AI · Smart Expense Intelligence & Anomaly Pipeline',
    acts: [
      {
        act: 'ACT I — THE PROBLEM',
        heading: 'Blind spots in everyday spending and manual tracking fatigue.',
        body: 'Most personal finance tools fail because manual entry breaks habit loops—leaving recurring leaks, uncategorized micro-transactions, and budget drift unnoticed until month-end.',
      },
      {
        act: 'ACT II — THE INTELLIGENCE',
        heading: 'AI-powered smart categorization, structured prompt workflows, and anomaly detection.',
        body: 'ExpenseGuard AI normalizes raw transaction strings through structured prompt pipelines, assigns deterministic categories, and flags unusual spend spikes against rolling baselines.',
      },
      {
        act: 'ACT III — THE INTERFACE',
        heading: 'Budget alerts, spending insights dashboard, and a clean MERN + AI pipeline.',
        body: 'Surface-level clarity meets backend rigor: real-time threshold alerts, category breakdowns, and an auditable MongoDB + Express + React pipeline.',
      },
    ],
    caseStudy: {
      summary:
        'End-to-end MERN + AI architecture turning noisy expense logs into categorized insights and proactive budget alerts.',
      metrics: [
        { label: 'Categorization', value: 'Structured Prompt Pipeline' },
        { label: 'Alerting', value: 'Threshold + Anomaly Checks' },
        { label: 'Stack', value: 'MERN + AI' },
      ],
      liveUrl: '', // Editable slot
      repoUrl: '', // Editable slot
    },
  },

  safetyAutomation: {
    flowSteps: [
      { step: '01', title: 'Input Signal', detail: 'Camera / Sensor / Threshold Telemetry' },
      { step: '02', title: 'Rule / AI Check', detail: 'YOLO PPE Inference & Policy Rules' },
      { step: '03', title: 'Automated Alert', detail: 'Instant Escalation & Incident Log' },
    ],
    projects: [
      {
        code: 'SAF-01',
        title: 'SafeFactory AI — PPE & Hazard Monitoring',
        context: 'Industrial Training · Jindal Steel Ltd., Patratu',
        problem:
          'Manual safety supervision across active industrial zones cannot continuously verify helmet, safety shoe, and jacket compliance.',
        trigger:
          'Real-time OpenCV + YOLO detection pipeline flags missing PPE classes in camera frames.',
        outcome:
          'Automated Flask alert dispatch paired with a worker compliance registry for immediate intervention.',
        stack: ['Python', 'Flask', 'OpenCV', 'YOLO'],
      },
      {
        code: 'SAF-02',
        title: 'ThresholdGuard — Automated Incident Alerting',
        context: 'Safety Automation Concept',
        problem:
          'Silent system anomalies and threshold breaches often go unreported until downstream failures occur.',
        trigger:
          'Continuous rule engine evaluates incoming telemetry against configurable safety bounds.',
        outcome:
          'Zero-delay emergency notification workflow with structured incident timestamps and escalation trails.',
        stack: ['Node.js', 'Express.js', 'Webhooks', 'MongoDB'],
      },
    ],
  },

  trackRecord: {
    experience: [
      {
        role: 'AI Prompt Engineering Intern',
        org: 'InAmigos Foundation',
        period: 'Aug 2026 – Sep 2026',
        mode: 'Remote, India',
        summary:
          'Designing structured prompts, optimizing AI output consistency, and supporting foundation initiatives through repeatable evaluation workflows.',
      },
      {
        role: 'HR Executive Intern',
        org: 'Maincrafts',
        period: '2026 (Editable)',
        mode: 'Internship',
        summary:
          'Candidate coordination, screening workflows, structured documentation, and cross-functional communication.',
      },
      {
        role: 'Information Technology Intern',
        org: 'Jindal Steel Ltd., Patratu',
        period: 'Oct 2026 – Nov 2026',
        mode: 'On-site · Jharkhand',
        summary:
          'Built SafeFactory AI PPE detection and safety-monitoring workflows using Python, Flask, OpenCV, and YOLO.',
      },
    ],
    leadership: [
      {
        badge: 'SPOTLIGHT',
        title: 'Google Student Ambassador 2026',
        detail:
          'Campus leadership, developer community building, and technology advocacy across student cohorts.',
      },
      {
        badge: 'COMPETITIVE',
        title: 'Hackathons & Rapid Prototyping',
        detail:
          'Collaborative 24–48h sprint builds focusing on full-stack MVPs, AI integrations, and pitch-ready demos. (Editable slot for finalist/award placements)',
      },
    ],
    education: {
      degree: 'Diploma in Computer Science Engineering',
      institution: 'RKDF University, Ranchi',
      year: '2nd Year · Currently Enrolled (Editable)',
      cgpa: 'CGPA: Editable Slot',
      coursework: ['Data Structures', 'DBMS', 'Web Development', 'OOP'],
    },
  },

  contact: {
    closingStatement: "Let's build resilient software together.",
    email: 'ishwar.saw.dev@example.com', // Replace with verified email in /admin or here
    linkedin: 'https://www.linkedin.com/in/ishwar-kumar-saw-a50b84381/',
    github: '', // Add verified GitHub URL when ready
  },
};
