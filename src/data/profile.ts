// All personal content lives here. Edit this file to update the site.
// Source: LinkedIn profile (linkedin.com/in/uniquerajak), December 2026.

export const profile = {
  name: 'Unique Rajak',
  title: 'Healthcare Data Analyst & Data Engineer',
  tagline: 'Every record tells a story.',
  location: 'Kathmandu, Nepal',
  pitch:
    'I turn messy US claims and clinical trial data into audit-ready pipelines, so the numbers people make decisions with can be trusted at scale.',
  // Photos live in public/ as <name>.webp + <name>.jpg
  avatarPhoto: 'avatar',
  portraitPhoto: 'portrait',
  email: 'unique.rajak.p@gmail.com', // shown on the site
  contactFormEmail: 'unique.rajak.p+portfolio@gmail.com', // contact form send target only
  linkedin: 'https://www.linkedin.com/in/uniquerajak',
  github: 'https://github.com/unikrzk911',
};

export const stats = [
  { value: '4+', label: 'Years in data engineering & analytics' },
  { value: '33M', label: 'Member records standardized' },
  { value: '98%+', label: 'Data accuracy across projects' },
  { value: '60%', label: 'Faster processing after rebuilds' },
];

export type Role = {
  company: string;
  title: string;
  start: string;
  end: string; // 'Present' for current roles
  location: string;
  type: string;
  bullets: string[];
  skills: string[];
};

export const experience: Role[] = [
  {
    company: 'IQVIA',
    title: 'Data Analytics Analyst 2',
    start: 'Oct 2025',
    end: 'Present',
    location: 'Lalitpur, Nepal · Hybrid',
    type: 'Full-time',
    bullets: [
      'Own end-to-end delivery for 6 healthcare data projects per quarter, keeping data accuracy above 98% across large claims and clinical datasets.',
      'Rebuilt 4 data workflows and pipelines, cutting processing time by 60%.',
      'Transform and aggregate 60B+ healthcare records into standardized reporting layers.',
      'Lead task distribution across a team of 6, hitting 90% on-time delivery.',
      'Mentor and onboard 4 junior analysts, cutting ramp-up time by 60% with structured training.',
    ],
    skills: ['SQL', 'Snowflake', 'Python', 'Healthcare Analytics'],
  },
  {
    company: 'Cedar Gate Technologies',
    title: 'Data Engineer',
    start: 'Jan 2024',
    end: 'Oct 2025',
    location: 'Lalitpur, Nepal · Hybrid',
    type: 'Full-time',
    bullets: [
      'Standardized schemas, vocabularies and demographics for 33M member records across 300+ data sources.',
      'Reconciled member data across 800+ datasets at over 95% match accuracy.',
      'Optimized 20+ pipelines with cross-functional teams, cutting report turnaround by 80%.',
    ],
    skills: ['Data Engineering', 'ETL/ELT', 'Data Cleaning', 'SQL'],
  },
  {
    company: 'Nimble Clinical Research',
    title: 'Data Analyst',
    start: 'Oct 2022',
    end: 'Jan 2024',
    location: 'New Jersey, US · Remote',
    type: 'Full-time',
    bullets: [
      'Built submission-ready CDISC SDTM/ADaM datasets for 6 clinical trials, with zero FDA-reported issues.',
      'Double-programmed validation of 50+ datasets and TLFs in R and SAS.',
      'Shipped 4 Power BI dashboards that study teams used to track enrollment and safety signals.',
    ],
    skills: ['R', 'SAS', 'CDISC SDTM/ADaM', 'Power BI'],
  },
  {
    company: 'Citytech',
    title: 'Software Engineer',
    start: 'Aug 2022',
    end: 'Oct 2022',
    location: 'Kathmandu, Nepal · On-site',
    type: 'Full-time',
    bullets: [
      'Built backend services for fintech applications in Java/JavaEE (JAX-RS) on a microservices architecture, supporting 100K+ transactions a day.',
      'Implemented RESTful APIs integrating banking systems.',
      'Joined full-time after a 4-month development internship building banking APIs for FinPro.',
    ],
    skills: ['Java', 'REST APIs', 'Microservices', 'Git'],
  },
  {
    company: 'CloudFactory',
    title: 'Data Specialist',
    start: 'Jan 2019',
    end: 'Jan 2024',
    location: 'Kathmandu, Nepal · Remote',
    type: 'Freelance',
    bullets: [
      'Processed 10K client records at 92% accuracy against an 80% target, under strict confidentiality protocols.',
    ],
    skills: ['Data Quality', 'Analytics'],
  },
  {
    company: 'Code for Nepal',
    title: 'Data Fellow',
    start: 'Jan 2022',
    end: 'Mar 2022',
    location: 'Remote',
    type: 'Fellowship',
    bullets: [
      'Completed a 3-month hands-on data science fellowship in Python and SQL.',
      'Cleaned and analysed 3 real-world datasets and built a dashboard to present the findings.',
    ],
    skills: ['Python', 'SQL', 'Data Visualization'],
  },
];

export const education = [
  { school: 'Coventry University', degree: 'MSc Data Science and Computational Intelligence', graduated: 'Ongoing' },
  { school: 'Prime College', degree: "Bachelor's degree, Computer Science", graduated: '2022' },
];

export type Certification = { name: string; issuer: string; year: string; url?: string };

export const certifications: Certification[] = [
  { name: 'Become a Python Master', issuer: 'Programiz', year: '2025', url: 'https://programiz.pro/certificates/detail/5E06F2B00140' },
  { name: 'Data Analytics with Google Cloud BigQuery and Looker Studio', issuer: 'LinkedIn Learning', year: '2025', url: 'https://www.linkedin.com/learning/certificates/2916443b838f83d721e269eac7b4e6091975c897d9be800916b63010fd3b5b6f?u=190667273' },
  { name: 'Complete Guide to Power BI for Data Analysts', issuer: 'LinkedIn Learning', year: '2025', url: 'https://www.linkedin.com/learning/certificates/e6867f583bccd1ab8e583ac234dae396c0b4901f45cfb84874805014bd63cc24?u=190667273' },
  { name: 'System Design in Cloud', issuer: 'LinkedIn Learning', year: '2025' },
  { name: 'Associate Data Engineer in SQL', issuer: 'DataCamp', year: '2024', url: 'https://www.datacamp.com/completed/statement-of-accomplishment/track/5c4164056fb26fe5771a9ed870fbedc1842f52a7' },
  { name: 'Data Analyst with R', issuer: 'DataCamp', year: '2024', url: 'https://www.datacamp.com/completed/statement-of-accomplishment/track/def8df77f36115803f8376828e15f4fed000e8d4' },
  { name: 'Data Engineer in Python', issuer: 'DataCamp', year: '2024' },
  { name: 'Building a HIPAA Compliance Program', issuer: 'LinkedIn Learning', year: '2024', url: 'https://www.linkedin.com/learning/certificates/1a3cb2c72120198e8fdd87fbc40a9c512d465fef367abceec241a8443841e410?u=190667273' },
  { name: 'The Data Science of Healthcare, Medicine, and Public Health', issuer: 'LinkedIn Learning', year: '2024', url: 'https://www.linkedin.com/learning/certificates/d7c70937510b1cd3aed02db11fecfb11e4cbc3f688cd015938bc6056db87e7f7?u=190667273' },
  { name: 'Data Engineer', issuer: 'DataCamp', year: '2023', url: 'https://www.datacamp.com/completed/statement-of-accomplishment/track/c795781531c9a9fd85c9b94922dcf7636dc5f801' },
  { name: 'SAS Programmer Specialization', issuer: 'Coursera', year: '2022', url: 'https://www.coursera.org/account/accomplishments/specialization/certificate/W8XPAY9BWAZF' },
  { name: 'Microsoft Office Specialist: Word 2013', issuer: 'Microsoft', year: '2016', url: 'https://www.credly.com/badges/a0497e6e-4d7f-4b95-9d55-c6d51e0bdf6b/linked_in_profile' },
];

export const strengths = [
  {
    title: 'Healthcare data',
    body: 'US claims, member and clinical trial data. CDISC SDTM/ADaM, HIPAA-aware handling, and the domain sense to spot when a number is wrong.',
  },
  {
    title: 'Data engineering',
    body: 'Pipelines built as systems, not one-off scripts: SQL, Snowflake, Python and ETL/ELT that scale to billions of rows.',
  },
  {
    title: 'Analytics & reporting',
    body: 'Standardized reporting layers and Power BI dashboards that study and business teams actually use.',
  },
];

export const skillGroups = [
  { group: 'Data & warehousing', items: ['SQL', 'Snowflake', 'BigQuery', 'Amazon Redshift', 'MySQL'] },
  { group: 'Programming', items: ['Python', 'R', 'SAS', 'Java'] },
  { group: 'Healthcare & clinical', items: ['CDISC SDTM/ADaM', 'US claims data', 'HIPAA', 'TLF validation'] },
  { group: 'Pipelines & BI', items: ['ETL/ELT', 'Data quality', 'Power BI', 'Looker Studio'] },
];

export const projects = [
  {
    name: 'UniqueDiff',
    description:
      'Web-based text comparison tool in Python and Streamlit. Highlights differences at line, word or character level, with toggles for whitespace, case, blank lines and line endings, and diff export.',
    tech: ['Python', 'Streamlit'],
    links: [{ label: 'Live app', href: 'https://uniquediff.streamlit.app/' }],
  },
  {
    name: 'ImgStego',
    description: 'Conceals a secret message inside an ordinary image for covert communication, with separate encode and decode steps.',
    tech: ['Python', 'Steganography'],
    links: [{ label: 'GitHub', href: 'https://github.com/unikrzk911/ImgStego' }],
  },
];
