/**
 * recruiter-data.js — Recruiter Briefing content.
 *
 * Loaded AFTER profile-facts.js. Key fields (dates, score, role)
 * are derived from window.__PROFILE_FACTS so there is one source of
 * truth. Prose / editorial content lives here.
 *
 * Do NOT hand-edit dates, education score, or metrics — update
 * profile-facts.js and re-verify index.html instead.
 */
(function () {
  'use strict';

  /* ── Pull canonical facts ── */
  var F    = window.__PROFILE_FACTS || {};
  var id   = F.identity   || {};
  var emp  = F.employment || [];
  var edu  = (F.education && F.education[0]) || {};
  var proj = F.projects   || [];

  /* Helper: find first non-internship job at a company */
  function job(company) {
    return emp.filter(function (j) { return j.company === company && !j.internship; });
  }

  var lifesightJobs = job('Lifesight');   // [0] = Senior SWE
  var tekionJobs    = job('Tekion');      // [0] = SWE, [1] = Assoc SWE
  var vassarJobs    = job('Vassar Labs'); // [0] = SDE

  /* Helper: build display period for a job entry */
  function period(j) { return j ? j.display : ''; }

  /* ── Brief data ── */
  window.__RECRUITER_BRIEF = {

    meta: {
      candidate:    id.name    || 'Animesh Pandey',
      title:        id.publicTitle || 'Senior Frontend Engineer',
      location:     id.location    || 'Bangalore, India · remote-friendly',
      status:       id.status      || 'Open to connect & collaborate',
      email:        id.email   || 'animeshpandey1909@gmail.com',
      linkedin:     id.linkedin || 'https://linkedin.com/in/pandeyanimesh',
      resume:       id.resume  || '/resume.pdf'
    },

    executiveSummary: [
      'Senior frontend engineer with 7+ years of product frontends: marketing measurement at Lifesight, automotive retail at Tekion (50k+ daily users), and government water dashboards at Vassar Labs.',
      'At Lifesight, works on the frontend of the Unified Measurement OS: 405 merged pull requests in six months on the new Vite and TanStack app (mostly the budget planner, then store-visit measurement, creatives and attribution), and the checks on every merge cut from a 26-minute median to under 8.',
      'At Tekion, owned 10+ automotive retail modules, designed microfrontends on Webpack Module Federation, and built a Storybook component library; load times dropped by up to 30%.'
    ],

    atAGlance: [
      { label: 'Experience',  value: '7+ years' },
      { label: 'Scale',       value: '50k+ daily users' },
      { label: 'Core stack',  value: 'React · TS · TanStack' },
      { label: 'Domains',     value: 'SaaS · MMM · Automotive · GovTech' },
      {
        label: 'Education',
        value: 'B.Tech CSE · IIITDM Jabalpur · ' + (edu.end || 2019)
      }
    ],

    fitSignals: [
      'Platform health: CI time, bundle and route budgets, layout shift, measured before and after',
      'Data-dense product screens: a budget planner, attribution tables, geospatial dashboards',
      'Failure handling: one error framework, built in two stacks'
    ],

    /* Experience highlights — derived from employment facts */
    highlights: [
      {
        label:  (lifesightJobs[0] && lifesightJobs[0].company) || 'Lifesight',
        role:   (lifesightJobs[0] && lifesightJobs[0].role)    || 'Senior Software Engineer',
        period: period(lifesightJobs[0]),
        detail: (lifesightJobs[0] && lifesightJobs[0].detail)  || 'Unified Measurement OS · budget planner · CI 26 → 8 min',
        anchor: '#experience'
      },
      {
        label:  (tekionJobs[0] && tekionJobs[0].company) || 'Tekion',
        role:   (tekionJobs[0] && tekionJobs[0].role)    || 'Software Engineer',
        period: period(tekionJobs[0]) + (tekionJobs[1] ? ' (SWE) · ' + period(tekionJobs[1]) + ' (Assoc)' : ''),
        detail: '10+ modules · Webpack Module Federation · 50k+ daily users',
        anchor: '#experience'
      },
      {
        label:  (vassarJobs[0] && vassarJobs[0].company) || 'Vassar Labs',
        role:   (vassarJobs[0] && vassarJobs[0].role)    || 'Software Development Engineer',
        period: period(vassarJobs[0]),
        detail: (vassarJobs[0] && vassarJobs[0].detail)  || 'Kerala-WRIS GovTech water intelligence platform',
        anchor: '#experience'
      },
      {
        label:  (edu.school) || 'IIITDM Jabalpur',
        role:   (edu.degree) || 'B.Tech Computer Science and Engineering',
        period: (edu.start || 2015) + ' – ' + (edu.end || 2019),
        detail: 'CPI 7.9 / 10',
        anchor: '#education'
      }
    ],

    topProjects: [
      { name: 'A budget planner for optimizer runs that take minutes', metric: '110 merged PRs · long runs shown honestly', anchor: '#proj-planner', tags: ['React', 'TanStack Query', 'Zustand'] },
      { name: 'Keeping a large React app fast', metric: 'CI 26 → 8 min median · layout shift 0.136 → 0.004', anchor: '#proj-speed', tags: ['Vite', 'GitHub Actions', 'Playwright'] },
      { name: 'Microfrontends on Module Federation', metric: '50k+ daily users · load times down up to 30%', anchor: '#proj-microfrontend', tags: ['Module Federation', 'React', 'TypeScript'] }
    ],

    skillsTier: {
      primary:   (F.skills && F.skills.primary)   || ['React', 'TypeScript', 'TanStack Query', 'Zustand', 'Microfrontends', 'Module Federation'],
      secondary: (F.skills && F.skills.secondary) || ['Vite', 'Vitest', 'Playwright', 'Redux', 'Design Systems', 'Storybook', 'Next.js'],
      also:      (F.skills && F.skills.also)       || ['WCAG 2.1', 'Lighthouse', 'Highcharts', 'Leaflet', 'D3.js', 'Node.js', 'Angular']
    },

    scanSteps: [
      { id: 'experience', label: 'Experience' },
      { id: 'projects',   label: 'Projects'   },
      { id: 'skills',     label: 'Skills'     },
      { id: 'metrics',    label: 'Metrics'    },
      { id: 'education',  label: 'Education'  }
    ],

    alsoExplore: [
      {
        label: 'Fundamentals of Functional JavaScript',
        href:  '/fundamentals-of-functional-javascript/',
        note:  'Article · JavaScript in Plain English'
      },
      {
        label: 'How Well Do You Know "this"?',
        href:  '/how-well-do-you-know-this/',
        note:  'Article · HackerNoon · 1.2k reads'
      },
      {
        label: 'About & values',
        href:  '/#about',
        note:  'Background and values'
      }
    ]

  };

}());
