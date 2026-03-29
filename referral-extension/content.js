// ─── ReferrAI Generic Job Extractor ────────────────────────────────
// Runs on every page. Listens for extraction requests from popup.js.

(() => {
  /* ── Site-specific selector maps ─────────────────────────────── */
  const SITE_CONFIGS = [
    {
      name: 'linkedin',
      match: /linkedin\.com/i,
      selectors: {
        role: [
          '.job-details-jobs-unified-top-card__job-title h1',
          '.job-details-jobs-unified-top-card__job-title',
          '.jobs-unified-top-card__job-title',
          'h1.topcard__title',
          'h1'
        ],
        company: [
          '.job-details-jobs-unified-top-card__company-name a',
          '.job-details-jobs-unified-top-card__company-name',
          '.jobs-unified-top-card__company-name a',
          '.topcard__flavor--bullet a',
          '.topcard__org-name-link'
        ],
        location: [
          '.job-details-jobs-unified-top-card__bullet',
          '.jobs-unified-top-card__bullet',
          '.topcard__flavor--bullet:nth-of-type(2)'
        ],
        description: [
          '.jobs-description__content',
          '.jobs-description-content__text',
          '.description__text',
          '#job-details'
        ]
      }
    },
    {
      name: 'amazon',
      match: /amazon\.(com|jobs)/i,
      selectors: {
        role: [
          '.job-title', 'h1.title', 'h1'
        ],
        company: [],  // always "Amazon"
        location: [
          '.location-icon + span', '.location', '.job-location'
        ],
        description: [
          '.job-description', '#job-description', '.description'
        ]
      },
      companyOverride: 'Amazon'
    },
    {
      name: 'greenhouse',
      match: /greenhouse\.io|boards\.greenhouse/i,
      selectors: {
        role: ['.app-title', 'h1'],
        company: ['.company-name', '.logo img[alt]'],
        location: ['.location'],
        description: ['#content', '.body']
      }
    },
    {
      name: 'lever',
      match: /lever\.co|jobs\.lever/i,
      selectors: {
        role: ['.posting-headline h2', 'h2'],
        company: ['.posting-headline .sort-by-time', '.main-header-logo img[alt]'],
        location: ['.posting-categories .sort-by-time .location', '.location'],
        description: ['.posting-page .content', '.section-wrapper']
      }
    },
    {
      name: 'workday',
      match: /myworkday|workday\.com/i,
      selectors: {
        role: ['[data-automation-id="jobPostingHeader"] h2', 'h2'],
        company: [],
        location: ['[data-automation-id="locations"]', '.css-cygeeu'],
        description: ['[data-automation-id="jobPostingDescription"]', '.css-gk3pqp']
      }
    },
    {
      name: 'naukri',
      match: /naukri\.com/i,
      selectors: {
        role: ['.styles_jd-header-title__rZwM1 h1', '.jd-header-title h1', 'h1'],
        company: ['.styles_jd-header-comp-name__MvqAI a', '.jd-header-comp-name a', '.company-name'],
        location: ['.styles_jhc__loc__PG4sQ span', '.jd-header-comp-loc .location', '.location'],
        description: ['.styles_JDC__dang-inner-html__h0K4t', '.jd-desc', '.job-desc']
      }
    },
    {
      name: 'indeed',
      match: /indeed\.com/i,
      selectors: {
        role: ['.jobsearch-JobInfoHeader-title', 'h1.icl-u-xs-mb--xs'],
        company: ['[data-company-name="true"]', '.jobsearch-InlineCompanyRating-companyHeader a'],
        location: ['[data-testid="inlineHeader-companyLocation"]', '.jobsearch-JobInfoHeader-subtitle > div:nth-child(2)'],
        description: ['#jobDescriptionText']
      }
    },
    {
      name: 'glassdoor',
      match: /glassdoor\.com/i,
      selectors: {
        role: ['[data-test="jobTitle"]', '.css-1vg6q84', 'h1'],
        company: ['[data-test="employerName"]', '.css-87uc0g'],
        location: ['[data-test="location"]', '.css-56kyx5'],
        description: ['[data-test="jobDescriptionContent"]', '.jobDescriptionContent']
      }
    }
  ];

  /* ── Helpers ─────────────────────────────────────────────────── */
  function getTextBySelectors(selectorList) {
    for (const sel of selectorList) {
      const el = document.querySelector(sel);
      if (el) {
        // handle <img alt> for company logos
        if (el.tagName === 'IMG') return el.alt?.trim() || '';
        const text = el.innerText?.trim();
        if (text) return text;
      }
    }
    return '';
  }

  // Try to get company from meta tags / JSON-LD
  function getCompanyFromMeta() {
    // og:site_name
    const ogSite = document.querySelector('meta[property="og:site_name"]');
    if (ogSite?.content) return ogSite.content.trim();
    // JSON-LD
    const ldScripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (const s of ldScripts) {
      try {
        const data = JSON.parse(s.textContent);
        const org = data?.hiringOrganization?.name || data?.company?.name;
        if (org) return org;
      } catch { /* ignore */ }
    }
    // Domain fallback
    const host = window.location.hostname.replace('www.', '').split('.')[0];
    return host.charAt(0).toUpperCase() + host.slice(1);
  }

  // Extract Job ID from URL patterns
  function extractJobIdFromURL() {
    const url = window.location.href;
    const patterns = [
      /[?&](?:jobId|job_id|jid|id|requisitionId)=([^&]+)/i,
      /\/jobs?\/(?:view\/)?(\d+)/i,
      /\/job\/([a-zA-Z0-9_-]+)/i,
      /currentJobId=(\d+)/i,
      /\/(\d{5,})\/?(?:\?|$)/   // long numeric IDs in path
    ];
    for (const pat of patterns) {
      const m = url.match(pat);
      if (m) return m[1];
    }
    return '';
  }

  // Extract experience requirements from text
  function extractExperience(text) {
    if (!text) return '';
    const patterns = [
      /(\d+\s*[-–]\s*\d+)\s*(?:\+?\s*)?years?\s*(?:of\s+)?(?:experience|exp)/i,
      /(\d+)\+?\s*years?\s*(?:of\s+)?(?:experience|exp)/i,
      /minimum\s*(?:of\s*)?(\d+)\s*years?/i,
      /at\s+least\s+(\d+)\s*years?/i,
      /experience[:\s]*(\d+\s*[-–]\s*\d+\s*years?)/i,
      /(\d+\s*[-–]\s*\d+\s*years?)\s*(?:of\s+)?(?:relevant|professional|work)/i
    ];
    for (const pat of patterns) {
      const m = text.match(pat);
      if (m) return m[0].trim();
    }
    return '';
  }

  // Extract skills from text
  function extractSkills(text) {
    if (!text) return [];

    // Common tech & professional skills
    const SKILL_KEYWORDS = [
      'JavaScript', 'TypeScript', 'Python', 'Java', 'C\\+\\+', 'C#', 'Go', 'Rust',
      'Ruby', 'PHP', 'Swift', 'Kotlin', 'Scala', 'R', 'MATLAB',
      'React', 'Angular', 'Vue\\.?js', 'Next\\.?js', 'Node\\.?js', 'Express',
      'Django', 'Flask', 'FastAPI', 'Spring Boot', 'Spring',
      'HTML', 'CSS', 'SASS', 'LESS', 'Tailwind',
      'AWS', 'Azure', 'GCP', 'Google Cloud',
      'Docker', 'Kubernetes', 'K8s', 'Terraform', 'Ansible',
      'Jenkins', 'CI/CD', 'GitHub Actions', 'GitLab CI',
      'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch',
      'DynamoDB', 'Cassandra', 'SQLite', 'Oracle',
      'GraphQL', 'REST', 'gRPC', 'Kafka', 'RabbitMQ',
      'TensorFlow', 'PyTorch', 'Scikit-learn', 'Pandas', 'NumPy',
      'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision',
      'SQL', 'NoSQL', 'ETL', 'Data Pipeline',
      'Git', 'Linux', 'Bash', 'Shell Scripting',
      'Agile', 'Scrum', 'Jira', 'Confluence',
      'Figma', 'Sketch', 'Adobe XD',
      'Microservices', 'System Design', 'API Design',
      'Data Structures', 'Algorithms', 'OOP',
      'Selenium', 'Cypress', 'Jest', 'Pytest',
      'Power BI', 'Tableau', 'Looker',
      'Hadoop', 'Spark', 'Airflow',
      'Unity', 'Unreal Engine',
      'iOS', 'Android', 'React Native', 'Flutter',
      'Blockchain', 'Solidity', 'Web3',
      'DevOps', 'SRE', 'Networking', 'Security',
      'Communication', 'Leadership', 'Problem Solving',
      'DSA', 'DBMS', 'OS', 'Networking'
    ];

    const found = new Set();
    for (const kw of SKILL_KEYWORDS) {
      const regex = new RegExp('\\b' + kw + '\\b', 'i');
      if (regex.test(text)) {
        // Normalize casing
        const cleaned = kw.replace(/\\\./g, '.').replace(/\\\+/g, '+');
        found.add(cleaned);
      }
    }
    return [...found].slice(0, 30); // cap at 30
  }

  /* ── Main extraction function ────────────────────────────────── */
  function extractJobData() {
    const url = window.location.href;
    const hostname = window.location.hostname;

    // Find matching site config
    const config = SITE_CONFIGS.find(c => c.match.test(hostname)) || null;

    let role = '';
    let company = '';
    let location = '';
    let descriptionText = '';

    if (config) {
      role = getTextBySelectors(config.selectors.role);
      company = config.companyOverride || getTextBySelectors(config.selectors.company);
      location = getTextBySelectors(config.selectors.location);
      descriptionText = getTextBySelectors(config.selectors.description);
    }

    // Fallbacks for anything still missing
    if (!role) {
      role = document.querySelector('h1')?.innerText?.trim() || 'Unknown Role';
    }
    if (!company) {
      company = getCompanyFromMeta();
    }
    if (!location) {
      // try meta
      const metaLoc = document.querySelector('meta[name="geo.placename"]')
          || document.querySelector('meta[property="og:locality"]');
      location = metaLoc?.content?.trim() || '';
    }
    if (!descriptionText) {
      const main = document.querySelector('main') || document.querySelector('[role="main"]') || document.body;
      descriptionText = main?.innerText?.substring(0, 5000) || '';
    }

    const externalJobId = extractJobIdFromURL();
    const experience = extractExperience(descriptionText);
    const skills = extractSkills(descriptionText);

    return {
      role,
      company,
      location,
      description: descriptionText.substring(0, 5000),
      url,
      external_job_id: externalJobId,
      experience_required: experience,
      skills
    };
  }

  /* ── Message listener for popup ──────────────────────────────── */
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'extractJob') {
      try {
        const data = extractJobData();
        sendResponse({ success: true, data });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    }
    return true; // keep channel open for async
  });

  console.log('ReferrAI Content Script Injected!');
})();
