export const kpiStats = [
  {
    id: 'users',
    label: 'Total Users',
    value: '2,840',
    delta: '+14.2%',
    positive: true,
    spark: [32, 38, 35, 44, 49, 54, 62, 68],
  },
  {
    id: 'internships',
    label: 'Active Internships',
    value: '18',
    delta: '+3',
    positive: true,
    spark: [10, 12, 11, 14, 15, 16, 17, 18],
  },
  {
    id: 'courses',
    label: 'Enrolled Courses',
    value: '1,426',
    delta: '+9.8%',
    positive: true,
    spark: [80, 88, 95, 92, 110, 118, 130, 142],
  },
  {
    id: 'certs',
    label: 'Certificates Issued',
    value: '612',
    delta: '-2.1%',
    positive: false,
    spark: [52, 58, 61, 59, 56, 54, 53, 51],
  },
];

export const growthSeriesByRange = {
  '7D': [
    { name: 'Mon', signups: 42, completions: 24 },
    { name: 'Tue', signups: 56, completions: 31 },
    { name: 'Wed', signups: 49, completions: 29 },
    { name: 'Thu', signups: 68, completions: 41 },
    { name: 'Fri', signups: 74, completions: 46 },
    { name: 'Sat', signups: 61, completions: 38 },
    { name: 'Sun', signups: 82, completions: 52 },
  ],
  '30D': [
    { name: 'W1', signups: 210, completions: 120 },
    { name: 'W2', signups: 285, completions: 164 },
    { name: 'W3', signups: 340, completions: 198 },
    { name: 'W4', signups: 412, completions: 265 },
  ],
  '90D': [
    { name: 'Oct', signups: 640, completions: 380 },
    { name: 'Nov', signups: 810, completions: 490 },
    { name: 'Dec', signups: 980, completions: 612 },
  ],
  '1Y': [
    { name: 'Q1', signups: 1240, completions: 720 },
    { name: 'Q2', signups: 1680, completions: 990 },
    { name: 'Q3', signups: 2190, completions: 1340 },
    { name: 'Q4', signups: 2840, completions: 1790 },
  ],
};

export const cohortPerformance = [
  { cohort: 'MERN-26', completion: 86, active: 142 },
  { cohort: 'AI-PROMPT', completion: 92, active: 118 },
  { cohort: 'CV-YOLO', completion: 74, active: 84 },
  { cohort: 'CLOUD-101', completion: 68, active: 96 },
];

export const aiInsights = [
  {
    id: 'ins-1',
    severity: 'warning',
    title: '14 Stalled Learners in Module 3',
    detail: 'Completion velocity dropped 18% on MERN Authentication Lab.',
    action: 'Follow up with 14 stalled learners',
  },
  {
    id: 'ins-2',
    severity: 'positive',
    title: 'AI Prompt Engineering Cohort +24% Surge',
    detail: 'Highest 7-day retention across all active cohorts.',
    action: 'Promote cohort template',
  },
  {
    id: 'ins-3',
    severity: 'info',
    title: '2 Pending Certificate Verifications',
    detail: 'Industrial training batch ready for cryptographic ID issuance.',
    action: 'Review issuance queue',
  },
];

export const initialUsers = [
  {
    id: 'USR-1041',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@rkdf.edu.in',
    role: 'Learner',
    status: 'Active',
    joined: '2026-11-12',
    enrollments: ['MERN Stack Systems', 'AI Prompt Engineering'],
    certs: ['CERT-2026-8841'],
    timeline: ['Completed Express REST Lab', 'Joined Cohort MERN-26'],
  },
  {
    id: 'USR-1042',
    name: 'Priya Verma',
    email: 'priya.verma@inamigos.org',
    role: 'Reviewer',
    status: 'Active',
    joined: '2026-11-18',
    enrollments: ['Applied AI & Safety'],
    certs: ['CERT-2026-8842'],
    timeline: ['Reviewed 8 internship submissions', 'Issued 3 certificates'],
  },
  {
    id: 'USR-1043',
    name: 'Rohan Das',
    email: 'rohan.das@devmail.io',
    role: 'Learner',
    status: 'Pending',
    joined: '2026-12-02',
    enrollments: ['Computer Vision YOLO'],
    certs: [],
    timeline: ['Awaiting email verification'],
  },
  {
    id: 'USR-1044',
    name: 'Neha Kumari',
    email: 'neha.k@rkdf.edu.in',
    role: 'Editor',
    status: 'Active',
    joined: '2026-12-10',
    enrollments: ['MERN Stack Systems'],
    certs: ['CERT-2026-9012'],
    timeline: ['Updated SafeFactory AI case study'],
  },
  {
    id: 'USR-1045',
    name: 'Vikram Singh',
    email: 'vikram.s@patratu.in',
    role: 'Learner',
    status: 'Inactive',
    joined: '2026-10-21',
    enrollments: ['Cloud Computing 101'],
    certs: [],
    timeline: ['Inactive for 19 days'],
  },
];

export const initialInternships = [
  {
    id: 'INT-201',
    title: 'AI Prompt Engineering Intern',
    org: 'InAmigos Foundation',
    mentor: 'Ishwar Saw',
    cohort: 'Winter 2026',
    status: 'Open',
    applicants: 42,
  },
  {
    id: 'INT-202',
    title: 'MERN Full-Stack Intern',
    org: 'SkillBridge Studio',
    mentor: 'Ishwar Saw',
    cohort: 'Spring 2027',
    status: 'Review',
    applicants: 29,
  },
  {
    id: 'INT-203',
    title: 'Computer Vision Safety Trainee',
    org: 'Jindal Steel IT Lab',
    mentor: 'Plant IT Lead',
    cohort: 'Q1 2027',
    status: 'Draft',
    applicants: 0,
  },
  {
    id: 'INT-204',
    title: 'HR & Operations Coordinator',
    org: 'Maincrafts',
    mentor: 'Operations Lead',
    cohort: 'Autumn 2026',
    status: 'Closed',
    applicants: 64,
  },
];

export const initialCourses = [
  {
    id: 'CRS-01',
    title: 'MERN Stack Systems Architecture',
    tier: 'Free',
    enrolled: 540,
    completionRate: 84,
    status: 'Published',
    modules: ['MongoDB Modeling', 'Express REST APIs', 'React State & Router', 'Deployment'],
  },
  {
    id: 'CRS-02',
    title: 'Applied AI & Prompt Engineering',
    tier: 'Pro',
    enrolled: 412,
    completionRate: 91,
    status: 'Published',
    modules: ['Structured Prompts', 'Evaluation Loops', 'ExpenseGuard Pipeline'],
  },
  {
    id: 'CRS-03',
    title: 'Industrial Safety Vision (YOLO + OpenCV)',
    tier: 'Cohort',
    enrolled: 218,
    completionRate: 72,
    status: 'Draft',
    modules: ['OpenCV Frames', 'YOLO PPE Classes', 'Flask Alert Hooks'],
  },
];

export const initialCertificates = [
  {
    id: 'CERT-2026-8841',
    recipient: 'Aarav Sharma',
    program: 'MERN Stack Systems Architecture',
    issuedAt: '2026-12-14',
    status: 'Valid',
  },
  {
    id: 'CERT-2026-8842',
    recipient: 'Priya Verma',
    program: 'AI Prompt Engineering Internship',
    issuedAt: '2026-12-18',
    status: 'Valid',
  },
  {
    id: 'CERT-2026-7910',
    recipient: 'Karan Mehta',
    program: 'Industrial Training Safety Lab',
    issuedAt: '2026-11-29',
    status: 'Revoked',
  },
];

export const initialTickets = [
  {
    id: 'TKT-409',
    subject: 'Certificate verification link returning 404 for batch #12',
    requester: 'aarav.sharma@rkdf.edu.in',
    priority: 'High',
    status: 'Open',
    sla: '2h remaining',
    body: 'Hello, my verification ID CERT-2026-8841 works in preview but shows pending on public check.',
  },
  {
    id: 'TKT-410',
    subject: 'Requesting Editor role for SkillBridge curriculum updates',
    requester: 'neha.k@rkdf.edu.in',
    priority: 'Medium',
    status: 'In Progress',
    sla: '6h remaining',
    body: 'Need permissions to publish Module 4 lessons under Applied AI.',
  },
  {
    id: 'TKT-411',
    subject: 'Resume PDF export formatting on Safari',
    requester: 'rohan.das@devmail.io',
    priority: 'Low',
    status: 'Resolved',
    sla: 'Met',
    body: 'Print stylesheet margins look great now after the latest update.',
  },
];
