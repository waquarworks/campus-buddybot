/**
 * BuddyBot Knowledge Base — Mumbai University (MU) Syllabus, Study Notes,
 * Campus Events, and 10-Second Break content.
 */

export const QUICK_MENU_OPTIONS = [
  {
    id: 'timetable',
    number: '1',
    emoji: '📅',
    label: '1. Daily Timetable',
    hint: "Check today's or tomorrow's classes",
    prompt: '1'
  },
  {
    id: 'exams',
    number: '2',
    emoji: '📝',
    label: '2. Exams & Syllabus',
    hint: 'Upcoming dates and syllabus links',
    prompt: '2'
  },
  {
    id: 'notes',
    number: '3',
    emoji: '📚',
    label: '3. Study Notes',
    hint: 'Subject-wise notes and resources',
    prompt: '3'
  },
  {
    id: 'events',
    number: '4',
    emoji: '🎉',
    label: '4. Campus Events',
    hint: 'Workshops, fests, and hackathons',
    prompt: '4'
  },
  {
    id: 'break',
    number: '5',
    emoji: '☕',
    label: '5. Take a 10-Sec Break',
    hint: 'A quick joke or motivational boost',
    prompt: '5'
  }
];

export const MU_GENERAL_COMPARISON = {
  previous: {
    title: "Previous Syllabus (CBCS / Rev-2019 'C' Scheme)",
    bullets: [
      'Standard 3-year UG degree (120 credits) or 4-year Engineering degree.',
      'Fixed subject baskets with Foundation Course (FC) in FY/SY for Arts, Commerce, and Science.',
      'Limited cross-faculty subject choice.',
      'Applicable to senior batches (TY/BE students) and KT/Repeater students registered under older schemes.'
    ]
  },
  nep: {
    title: 'New Syllabus (NEP 2020)',
    bullets: [
      'Implemented by Mumbai University in phases from AY 2023-24 / 2024-25 onwards.',
      'Flexible 3-Year UG Degree or 4-Year UG Honours / Honours with Research.',
      'Multiple Entry & Exit: Year 1 (2 Sem) UG Certificate • Year 2 (4 Sem) UG Diploma • Year 3 (6 Sem) UG Degree • Year 4 (8 Sem) UG Honours / Research.',
      'Components: Major (DSC), Minor, Open Elective (OE), VSC, SEC, AEC, VEC, IKS, CEP, Field Project (FP), and On-Job Training (OJT).'
    ]
  }
};

export const MU_STREAMS = [
  {
    id: 'science-it',
    label: 'Science & IT',
    emoji: '💻',
    keywords: ['science', 'it', 'cs', 'data science', 'bsc', 'b.sc', 'physics', 'chemistry', 'maths', 'biotech', 'computer science'],
    programmes: 'B.Sc. Data Science, IT, CS, Physics, Chemistry, Maths, Biotech',
    previous: [
      '3-Year (6 Semesters), 120 Credits with Core theory papers, Practical labs, and Foundation Course (Sem 1–2).',
      'Exam Pattern: Mostly 75 Marks External + 25 Marks Internal (or 60:40 / 100 marks for specific subjects) + Practical Exams.',
      'B.Sc. IT / CS / Data Science focus on Programming (Python, Java, C++), DBMS, OS, Networking, Statistics, ML, and Final Year Project.'
    ],
    nep: [
      'Major (DSC) core science/IT subjects + Minor subject + Open Elective from other faculties.',
      'Mandatory VSC/SEC (hands-on coding, data tools, lab skills), IKS, AEC (Communication), and CEP / Internship (OJT).',
      '4th Year option for Honours / Research dissertation.'
    ]
  },
  {
    id: 'engineering',
    label: 'Engineering & Tech',
    emoji: '⚙️',
    keywords: ['engineering', 'be', 'b.e', 'btech', 'b.tech', 'extc', 'mechanical', 'civil', 'electrical', 'ai&ds', 'ai&ml', 'c scheme', 'rev-2019', 'rev-2016', 'fe', 'se', 'te'],
    programmes: 'B.E. / B.Tech — Computer, IT, AI&DS, AI&ML, Mechanical, Civil, EXTC, Electrical',
    previous: [
      "Rev-2019 'C' Scheme & Rev-2016 (4-Year, 8 Semesters).",
      'FE (Sem 1–2): Common to all branches (Engg Maths I & II, Physics, Chemistry, Mechanics, Basic Electrical, C Programming, Engg Graphics, Workshop).',
      'SE & TE (Sem 3–6): Core branch subjects, labs, and Mini Projects (1A, 1B, 2A, 2B).',
      'BE (Sem 7–8): Department Level Optional Courses (DLOC), Institute Level Optional Courses (ILOC), and Major Project.',
      'Exam Pattern: 80 Marks End Semester Exam (ESE) + 20 Marks Internal Assessment (IA) + Term Work / Oral / Practical.'
    ],
    nep: [
      'Multidisciplinary structure: Major in core branch + Minor/Honours in emerging areas (AI, Data Science, Cyber Security, Management).',
      'Includes IKS, Vocational & Skill Enhancement Labs, Open Electives, and structured Industry Internship / OJT credits.'
    ]
  },
  {
    id: 'commerce',
    label: 'Commerce & Mgmt',
    emoji: '📊',
    keywords: ['commerce', 'bcom', 'b.com', 'baf', 'bms', 'bbi', 'bfm', 'mcom', 'm.com', 'management', 'accounting'],
    programmes: 'B.Com, BAF, BMS, BBI, BFM, M.Com',
    previous: [
      'B.Com: 100-mark semester-end exams for most subjects (Accountancy, Commerce, Business Economics, Business Law, Foundation Course).',
      'Self-Financed (BMS, BAF, BBI, BFM): 75 Marks External + 25 Marks Internal (class test, project, attendance).'
    ],
    nep: [
      'Major in Commerce/Accounting/Management + Minor + Open Electives.',
      'Skill-focused VSC/SEC (Financial Modeling, Excel, Tally, Digital Marketing), IKS, CEP, and mandatory OJT / Internship in higher semesters.'
    ]
  },
  {
    id: 'arts-media',
    label: 'Arts & Media',
    emoji: '🎭',
    keywords: ['arts', 'ba', 'b.a', 'economics', 'psychology', 'english', 'history', 'pol sci', 'sociology', 'bammc', 'bmm', 'media', 'journalism'],
    programmes: 'B.A. (Economics, Psychology, English, History, Pol Sci, Sociology); BAMMC / BMM',
    previous: [
      'B.A.: 3 core subjects in FY/SY, 1 Major (6 papers) or 2 subjects (3+3) in TY, plus Foundation Course.',
      'BAMMC (earlier BMM): 75:25 pattern covering Mass Communication, Journalism, Advertising, and Media Projects.'
    ],
    nep: [
      'Major + Minor + Open Electives across faculties (e.g., Psychology Major with Data/Economics Minor).',
      'Includes AEC (English/Regional Languages), SEC (Content Writing, Media Tools), IKS, CEP, and 4th Year Honours with Research.'
    ]
  },
  {
    id: 'law',
    label: 'Law',
    emoji: '⚖️',
    keywords: ['law', 'llb', 'll.b', 'bls', 'llm', 'll.m', 'bci', 'bns', 'bnss', 'bsa', 'moot court'],
    programmes: '3-Year LL.B., 5-Year B.A. LL.B. / BLS LL.B., LL.M.',
    previous: [
      'Core subjects: Constitutional Law, Law of Contracts, Torts, Criminal Law (IPC/CrPC), Family Law, Jurisprudence, Property Law, Civil Procedure, Evidence.',
      'Practical Training papers: Drafting, Pleading, Conveyancing, and Moot Court.'
    ],
    nep: [
      'Updated BCI + NEP-Aligned Credit Structure with updated criminal laws (BNS, BNSS, BSA alongside foundational concepts).',
      'Includes interdisciplinary electives, clinical legal aid, legal tech skills, and structured internship credits.'
    ]
  },
  {
    id: 'pharmacy-edu',
    label: 'Pharmacy & Education',
    emoji: '🧪',
    keywords: ['pharmacy', 'bpharm', 'b.pharm', 'mpharm', 'm.pharm', 'education', 'bed', 'b.ed', 'med', 'm.ed', 'pci', 'ncte'],
    programmes: 'B.Pharm, M.Pharm, B.Ed., M.Ed.',
    previous: [
      'B.Pharm: Pharmaceutics, Pharmaceutical Chemistry, Pharmacology, Pharmacognosy, Industrial Pharmacy, and Practical Labs.',
      'B.Ed.: Childhood & Growing Up, Pedagogy of School Subjects, Assessment for Learning, and School Practice Teaching.'
    ],
    nep: [
      'Updated PCI / NCTE + NEP 2020 outcome-based credit system with digital lab/teaching skills.',
      'Includes multidisciplinary electives, IKS integration, and extended practical/school/industry internships.'
    ]
  }
];

export const MU_SYLLABUS_STEPS = [
  'Visit the official Mumbai University portal: https://mu.ac.in',
  'Go to "Academics" → "Syllabus".',
  'For New Syllabus: Click "NEP 2020 Syllabus" → Select Faculty → Programme & Semester.',
  'For Previous Syllabus: Click "CBCS Syllabus" or "Revised Syllabus (Rev-2019 \'C\' Scheme)" → Select Faculty → Download PDF.'
];

export const STUDY_NOTES_CATALOG = [
  {
    id: 'programming',
    title: 'Programming (Python, Java, C++)',
    emoji: '🐍',
    keywords: ['programming', 'python', 'java', 'c++', 'c', 'coding', 'code', 'dsa', 'oop'],
    summary: 'Focus on OOP pillars (Encapsulation, Inheritance, Polymorphism, Abstraction), recursion, file handling, and time complexity of core data structures.',
    topics: [
      'Python: Lists/Dicts, comprehensions, decorators, NumPy/Pandas basics',
      'Java/C++: Classes, interfaces, exception handling, STL / Collections',
      'DSA: Stacks, Queues, Linked Lists, Trees, Sorting & Searching'
    ],
    resources: [
      { label: 'Python Official Docs & Tutorial', url: 'https://docs.python.org/3/tutorial/' },
      { label: 'GeeksforGeeks DSA & OOP Guide', url: 'https://www.geeksforgeeks.org/data-structures/' }
    ]
  },
  {
    id: 'statistics',
    title: 'Statistics & Engineering Maths',
    emoji: '📈',
    keywords: ['statistics', 'stats', 'maths', 'math', 'probability', 'regression', 'calculus', 'hypothesis'],
    summary: 'Master probability distributions, Bayes theorem, hypothesis testing (z, t, chi-square), correlation/regression, and matrices.',
    topics: [
      'Descriptive Stats: Mean, variance, skewness, box plots',
      'Distributions: Binomial, Poisson, Normal distribution & z-scores',
      'Inference: p-values, confidence intervals, ANOVA, linear regression'
    ],
    resources: [
      { label: 'Khan Academy Statistics & Probability', url: 'https://www.khanacademy.org/math/statistics-probability' },
      { label: 'MIT OpenCourseWare Probability & Stats', url: 'https://ocw.mit.edu/' }
    ]
  },
  {
    id: 'dbms',
    title: 'Database Management (DBMS & SQL)',
    emoji: '🗄️',
    keywords: ['dbms', 'database', 'sql', 'normalization', 'er diagram', 'acid', 'mysql', 'postgres'],
    summary: 'Prioritize ER-to-Relational mapping, Normalization (1NF to BCNF), SQL JOINs/subqueries, and ACID properties with concurrency control.',
    topics: [
      'Design: ER diagrams, keys (Primary, Foreign, Candidate), BCNF',
      'SQL: SELECT, GROUP BY, HAVING, INNER/LEFT JOINs, Views, Triggers',
      'Transactions: ACID, 2PL locking, deadlock handling, B+ Tree indexing'
    ],
    resources: [
      { label: 'PostgreSQL Interactive Tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html' },
      { label: 'SQLBolt Interactive SQL Lessons', url: 'https://sqlbolt.com/' }
    ]
  },
  {
    id: 'commerce-finance',
    title: 'Accountancy, Finance & Management',
    emoji: '💼',
    keywords: ['accountancy', 'accounting', 'finance', 'economics', 'management', 'law', 'bcom', 'baf', 'bms', 'tally'],
    summary: 'Keep journal entries, ledger adjustments, ratio analysis formulas, and case-study frameworks (SWOT, Porter 5 Forces) in a 1-page cheat sheet.',
    topics: [
      'Financial Accounting: Trial balance, final accounts, cash flow statements',
      'Business Economics: Elasticity, market structures, macro indicators',
      'NEP Skill Add-ons: Excel formulas, Financial Modeling, Tally Prime'
    ],
    resources: [
      { label: 'ICAI Free Study Material Portal', url: 'https://www.icai.org/' },
      { label: 'MU Official Academic Resources', url: 'https://mu.ac.in' }
    ]
  },
  {
    id: 'ai-ml',
    title: 'AI, Machine Learning & Data Science',
    emoji: '🤖',
    keywords: ['ai', 'ml', 'machine learning', 'artificial intelligence', 'neural', 'nlp', 'data'],
    summary: 'Understand supervised vs. unsupervised learning, bias-variance tradeoff, confusion matrix metrics, and gradient descent intuition.',
    topics: [
      'Supervised: Linear/Logistic Regression, Decision Trees, SVM, Random Forest',
      'Evaluation: Precision, Recall, F1-Score, ROC-AUC, Cross-Validation',
      'Unsupervised: K-Means clustering, PCA dimensionality reduction'
    ],
    resources: [
      { label: 'Google Machine Learning Crash Course', url: 'https://developers.google.com/machine-learning/crash-course' },
      { label: 'Scikit-Learn User Guide', url: 'https://scikit-learn.org/stable/user_guide.html' }
    ]
  }
];

export const DEFAULT_CAMPUS_EVENTS = [
  {
    id: 'ev-1',
    name: 'MU TechSpark Hackathon 2026',
    category: 'Hackathon',
    date: 'Saturday, Dec 19, 2026',
    time: '9:00 AM – 6:00 PM',
    venue: 'Main Auditorium & Innovation Lab, Block B',
    registrationUrl: 'https://mu.ac.in',
    isSample: true
  },
  {
    id: 'ev-2',
    name: 'NEP 2020 Career & Internship Clinic',
    category: 'Workshop',
    date: 'Tuesday, Dec 22, 2026',
    time: '2:00 PM – 4:00 PM',
    venue: 'Seminar Hall 204, Academic Wing',
    registrationUrl: 'https://mu.ac.in',
    isSample: true
  },
  {
    id: 'ev-3',
    name: 'Udaan Winter Cultural & Club Fest',
    category: 'Fest',
    date: 'Friday, Jan 8, 2027',
    time: '11:00 AM – 8:00 PM',
    venue: 'Central Campus Quad & Open Amphitheatre',
    registrationUrl: 'https://mu.ac.in',
    isSample: true
  }
];

export const BREAK_JOKES = [
  "Why do programmers prefer dark mode? Because light attracts bugs! 🐛 Grab a sip of water and shake out your shoulders.",
  "Why was the database student so calm during vivas? Because they had great normalization skills and zero redundant stress! 😄",
  "Professor: 'Any questions before the exam?' Student: 'Yes—can we normalize our GPA to 3NF?' Take a deep breath, you've got this! ✨",
  "How does a Mumbai local train and exam syllabus preparation match? Both feel crowded at first, until you find your rhythm and coast to the finish! 🚆"
];

export const BREAK_BOOSTS = [
  "You don't have to finish the whole syllabus in one sitting—just win the next 25 minutes. One topic at a time! 💪",
  "Senior tip: Past paper patterns + clear concepts beat 3 AM cramming every single time. Drink some water and reset for 10 seconds! ☕",
  "Every topper once stared at a blank page feeling overwhelmed. Small consistent steps turn KT panic into clean passes! 🌟"
];

export const STUDY_TIPS = [
  'Use the 80/20 rule on MU question banks: solve the last 3 years of university papers to spot high-weightage modules first!',
  'Before memorizing formulas, write a 5-bullet summary of each module in your own words—it boosts viva & theory recall.',
  'Pair a 45-minute focused study block with a 10-minute screen-free break so concepts actually stick.'
];
