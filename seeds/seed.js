const bcrypt = require('bcryptjs');

const DEMO_PASSWORD = 'Demo#2024';

const EMPLOYERS = [
  { email: 'hr@northwind.io', full_name: 'Olivia Hart', company_name: 'Northwind Trading' },
  { email: 'talent@bluecanopy.tech', full_name: 'Marcus Chen', company_name: 'Blue Canopy Labs' },
  { email: 'people@crescenthealth.co', full_name: 'Priya Singh', company_name: 'Crescent Health' },
  { email: 'recruiting@pixelforge.games', full_name: 'Jordan Lee', company_name: 'Pixelforge Studios' },
  { email: 'careers@ironcrest.dev', full_name: 'Samira Nassar', company_name: 'Ironcrest Systems' },
  { email: 'jobs@greenleaf.agency', full_name: 'Ethan Brooks', company_name: 'Greenleaf Agency' },
  { email: 'hiring@stridefinance.app', full_name: 'Noah Williams', company_name: 'Stride Finance' },
  { email: 'talentops@cloudrail.net', full_name: 'Maya Rodriguez', company_name: 'Cloudrail Networks' },
  { email: 'recruitment@harborlogistics.co', full_name: 'Daniel Okonkwo', company_name: 'Harbor Logistics' },
  { email: 'careers@auroraedu.org', full_name: 'Emily Carter', company_name: 'Aurora Education' },
];

const CANDIDATES = [
  { email: 'alex.morgan.dev@gmail.com', full_name: 'Alex Morgan' },
  { email: 'river.jordan.inbox@proton.me', full_name: 'River Jordan' },
  { email: 'sam.taylor.codes@outlook.com', full_name: 'Sam Taylor' },
  { email: 'jamie.rivera.ui@gmail.com', full_name: 'Jamie Rivera' },
  { email: 'casey.nguyen.pm@yahoo.com', full_name: 'Casey Nguyen' },
  { email: 'reese.patel.data@gmail.com', full_name: 'Reese Patel' },
  { email: 'quinn.obrien.qa@icloud.com', full_name: "Quinn O'Brien" },
  { email: 'taylor.kim.rd@gmail.com', full_name: 'Taylor Kim' },
  { email: 'jordan.miles.sys@fastmail.com', full_name: 'Jordan Miles' },
  { email: 'skyler.brown.ops@gmail.com', full_name: 'Skyler Brown' },
  { email: 'riley.costa.fe@gmail.com', full_name: 'Riley Costa' },
  { email: 'morgan.ali.sec@proton.me', full_name: 'Morgan Ali' },
  { email: 'cameron.wu.ds@gmail.com', full_name: 'Cameron Wu' },
  { email: 'parker.soto.biz@gmail.com', full_name: 'Parker Soto' },
  { email: 'eden.garcia.dev@gmail.com', full_name: 'Eden Garcia' },
  { email: 'blake.foster.cloud@gmail.com', full_name: 'Blake Foster' },
  { email: 'harper.james.ml@gmail.com', full_name: 'Harper James' },
  { email: 'charlie.diaz.devops@gmail.com', full_name: 'Charlie Diaz' },
  { email: 'finley.reed.pm@gmail.com', full_name: 'Finley Reed' },
  { email: 'drew.nash.fullstack@gmail.com', full_name: 'Drew Nash' },
];

const JOB_TEMPLATES = [
  {
    title: 'Senior Full-Stack Engineer',
    description:
      'Design and ship customer-facing features across React and Node services. Partner with product on discovery, own reliability and observability for your domain.',
    location: 'Remote (US)',
    employment_type: 'full_time',
    status: 'published',
  },
  {
    title: 'Product Designer',
    description:
      'Lead UX for onboarding and employer workflows. Translate research into accessible UI patterns and contribute to the design system.',
    location: 'New York, NY',
    employment_type: 'full_time',
    status: 'published',
  },
  {
    title: 'Data Analyst',
    description:
      'Build dashboards and insights that drive hiring metrics. SQL expertise required; experience with modern BI tools is a plus.',
    location: 'Chicago, IL',
    employment_type: 'contract',
    status: 'published',
  },
  {
    title: 'DevOps Engineer',
    description:
      'Improve CI/CD, Kubernetes deployments, and incident response. Secure defaults and infrastructure-as-code are core expectations.',
    location: 'Remote (EU)',
    employment_type: 'full_time',
    status: 'published',
  },
  {
    title: 'Mobile Engineer (React Native)',
    description:
      'Ship performant mobile experiences for candidates and hiring managers. Collaborate with backend teams on API contracts.',
    location: 'Austin, TX',
    employment_type: 'full_time',
    status: 'draft',
  },
  {
    title: 'Customer Success Manager',
    description:
      'Guide SMB employers through onboarding, adoption, and renewal. Partner with support and sales on escalations.',
    location: 'Denver, CO',
    employment_type: 'full_time',
    status: 'published',
  },
  {
    title: 'Security Engineer',
    description:
      'Threat modeling, secure SDLC reviews, and vulnerability management. Experience with OWASP ASVS practices preferred.',
    location: 'Remote (Global)',
    employment_type: 'full_time',
    status: 'published',
  },
  {
    title: 'Frontend Engineer',
    description:
      'Own component architecture and accessibility (WCAG 2.1 AA). Strong TypeScript and performance profiling skills.',
    location: 'Seattle, WA',
    employment_type: 'full_time',
    status: 'published',
  },
  {
    title: 'Backend Engineer (PostgreSQL)',
    description:
      'Build resilient APIs with PostgreSQL, enforce schema migrations, and optimize query plans for scale.',
    location: 'San Francisco, CA',
    employment_type: 'full_time',
    status: 'published',
  },
  {
    title: 'QA Automation Engineer',
    description:
      'Expand end-to-end coverage with Playwright/Cypress. Shift-left quality practices with CI integration.',
    location: 'Remote (US)',
    employment_type: 'contract',
    status: 'published',
  },
];

const APPLICATION_STATUSES = ['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'];

function hashPassword(plain) {
  return bcrypt.hashSync(plain, 12);
}

function knexDateOffset(daysAgo) {
  return new Date(Date.now() - daysAgo * 86400000);
}

function buildJobs(employerIds) {
  const jobs = [];
  let templateIndex = 0;
  for (let i = 0; i < 30; i += 1) {
    const employer_id = employerIds[i % employerIds.length];
    const base = JOB_TEMPLATES[templateIndex % JOB_TEMPLATES.length];
    templateIndex += 1;
    const cycle = Math.floor(i / JOB_TEMPLATES.length);
    const titleSuffix = cycle > 0 ? ` (${cycle + 1})` : '';
    jobs.push({
      employer_id,
      title: `${base.title}${titleSuffix}`,
      description: base.description,
      location: base.location,
      employment_type: base.employment_type,
      status: base.status,
      created_at: knexDateOffset(-i),
      updated_at: knexDateOffset(-i),
    });
  }
  return jobs;
}

function sampleUniqueApplicationPairs(jobIds, candidateIds, count) {
  const pairs = [];
  const seen = new Set();
  let attempts = 0;
  while (pairs.length < count && attempts < 20000) {
    attempts += 1;
    const job_id = jobIds[Math.floor(Math.random() * jobIds.length)];
    const candidate_id = candidateIds[Math.floor(Math.random() * candidateIds.length)];
    const key = `${job_id}:${candidate_id}`;
    if (!seen.has(key)) {
      seen.add(key);
      pairs.push({ job_id, candidate_id });
    }
  }
  if (pairs.length !== count) {
    throw new Error(`Could not build ${count} unique application pairs (got ${pairs.length})`);
  }
  return pairs;
}

/**
 * @param { import('knex').Knex } knex
 */
exports.seed = async function seed(knex) {
  await knex('applications').del();
  await knex('jobs').del();
  await knex('users').del();

  const password_hash = hashPassword(DEMO_PASSWORD);

  const employerRows = EMPLOYERS.map((e) => ({
    email: e.email,
    password_hash,
    role: 'employer',
    full_name: e.full_name,
    company_name: e.company_name,
  }));

  const candidateRows = CANDIDATES.map((c) => ({
    email: c.email,
    password_hash,
    role: 'candidate',
    full_name: c.full_name,
    company_name: null,
  }));

  const insertedEmployers = await knex('users').insert(employerRows).returning(['id']);
  const insertedCandidates = await knex('users').insert(candidateRows).returning(['id']);

  const employerIds = insertedEmployers.map((r) => Number(r.id));
  const candidateIds = insertedCandidates.map((r) => Number(r.id));

  const jobRows = buildJobs(employerIds);
  const insertedJobs = await knex('jobs').insert(jobRows).returning(['id']);
  const jobIds = insertedJobs.map((r) => Number(r.id));

  const pairs = sampleUniqueApplicationPairs(jobIds, candidateIds, 15);
  const applicationRows = pairs.map((p, idx) => ({
    job_id: p.job_id,
    candidate_id: p.candidate_id,
    status: APPLICATION_STATUSES[idx % APPLICATION_STATUSES.length],
    cover_letter:
      idx % 3 === 0
        ? null
        : `I am excited about this role and believe my experience aligns with your needs. Reference #${idx + 1}.`,
    created_at: knexDateOffset(idx),
  }));

  await knex('applications').insert(applicationRows);

  await validateSeedData(knex);
};

/**
 * Post-insert validation: counts, FK integrity, role consistency, uniqueness.
 * @param { import('knex').Knex } knex
 */
async function validateSeedData(knex) {
  const errors = [];

  const employerRow = await knex('users').where({ role: 'employer' }).count('* as c').first();
  const candidateRow = await knex('users').where({ role: 'candidate' }).count('* as c').first();
  const jobRow = await knex('jobs').count('* as c').first();
  const applicationRow = await knex('applications').count('* as c').first();

  const employerCount = Number(employerRow.c);
  const candidateCount = Number(candidateRow.c);
  const jobCount = Number(jobRow.c);
  const applicationCount = Number(applicationRow.c);

  if (employerCount !== 10) errors.push(`Expected 10 employer users, got ${employerCount}`);
  if (candidateCount !== 20) errors.push(`Expected 20 candidate users, got ${candidateCount}`);
  if (jobCount !== 30) errors.push(`Expected 30 jobs, got ${jobCount}`);
  if (applicationCount !== 15) errors.push(`Expected 15 applications, got ${applicationCount}`);

  const orphanJobs = await knex('jobs as j')
    .leftJoin('users as u', 'j.employer_id', 'u.id')
    .whereNull('u.id')
    .count('* as c')
    .first();
  if (Number(orphanJobs.c) !== 0) {
    errors.push(`Found ${orphanJobs.c} jobs without matching employer user`);
  }

  const jobsWrongRole = await knex.raw(`
    SELECT COUNT(*)::int AS c
    FROM jobs j
    JOIN users u ON u.id = j.employer_id
    WHERE u.role <> 'employer'
  `);
  if (jobsWrongRole.rows[0].c !== 0) {
    errors.push(`${jobsWrongRole.rows[0].c} jobs reference a non-employer user`);
  }

  const orphanApplications = await knex('applications as a')
    .leftJoin('jobs as j', 'a.job_id', 'j.id')
    .leftJoin('users as u', 'a.candidate_id', 'u.id')
    .where(function orphan() {
      this.whereNull('j.id').orWhereNull('u.id');
    })
    .count('* as c')
    .first();
  if (Number(orphanApplications.c) !== 0) {
    errors.push(`Found ${orphanApplications.c} applications with missing job or candidate`);
  }

  const appsWrongCandidateRole = await knex.raw(`
    SELECT COUNT(*)::int AS c
    FROM applications a
    JOIN users u ON u.id = a.candidate_id
    WHERE u.role <> 'candidate'
  `);
  if (appsWrongCandidateRole.rows[0].c !== 0) {
    errors.push(`${appsWrongCandidateRole.rows[0].c} applications reference a non-candidate user`);
  }

  const dupApplications = await knex.raw(`
    SELECT COUNT(*)::int AS c FROM (
      SELECT job_id, candidate_id, COUNT(*) AS n
      FROM applications
      GROUP BY job_id, candidate_id
      HAVING COUNT(*) > 1
    ) d
  `);
  if (dupApplications.rows[0].c !== 0) {
    errors.push('Duplicate (job_id, candidate_id) rows found in applications');
  }

  const candidatesWithCompany = await knex('users')
    .where({ role: 'candidate' })
    .whereNotNull('company_name')
    .count('* as c')
    .first();
  if (Number(candidatesWithCompany.c) !== 0) {
    errors.push(`Candidate users should have NULL company_name; found ${candidatesWithCompany.c}`);
  }

  if (errors.length) {
    throw new Error(`Seed validation failed:\n- ${errors.join('\n- ')}`);
  }

  console.log(
    '[seed] Validation OK: 10 employers, 20 candidates, 30 jobs, 15 applications; FKs and roles consistent.',
  );
}
