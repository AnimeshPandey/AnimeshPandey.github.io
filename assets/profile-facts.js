/**
 * profile-facts.js — Canonical single source of truth for portfolio data.
 *
 * Priority rule (when sources conflict):
 *   1. index.html visible content   ← this file must match exactly
 *   2. animesh_pandey_resume.tex    ← verified against on every edit
 *   3. recruiter-data.js            ← derived from this file, never overrides 1–2
 *
 * Loaded before recruiter-data.js in the lazy load chain so the brief
 * can read window.__PROFILE_FACTS at construction time.
 */
(function () {
  'use strict';

  window.__PROFILE_FACTS = {

    identity: {
      name:           'Animesh Pandey',
      publicTitle:    'Senior Frontend Engineer',      // meta, hero, Open Graph
      currentRole:    'Senior Software Engineer',      // employer title at Lifesight
      currentCompany: 'Lifesight',
      location:       'Bangalore, India · remote-friendly',
      status:         'Open to connect & collaborate',
      email:          'animeshpandey1909@gmail.com',
      linkedin:       'https://linkedin.com/in/pandeyanimesh',
      github:         'https://github.com/AnimeshPandey',
      resume:         '/resume.pdf'
    },

    /* Matches <time datetime> values on #experience timeline.
       internship: true entries are shown separately / omitted from highlights. */
    employment: [
      {
        company:   'Lifesight',
        location:  'Bangalore',
        role:      'Senior Software Engineer',
        start:     '2025-12',           // Dec 2025
        end:       null,                // Present
        display:   'Dec 2025 – Present',
        detail:    'Unified Measurement OS · budget planner · store-visit measurement · CI 26 → 8 min',
        anchor:    '#experience'
      },
      {
        company:   'Tekion',
        location:  'Bangalore',
        role:      'Software Engineer',
        start:     '2022-04',           // Apr 2022
        end:       '2025-09',           // Sept 2025
        display:   'Apr 2022 – Sept 2025',
        detail:    'Microfrontends on Module Federation · 50k+ daily users',
        anchor:    '#experience'
      },
      {
        company:   'Tekion',
        location:  'Bangalore',
        role:      'Associate Software Engineer',
        start:     '2021-01',           // Jan 2021
        end:       '2022-04',           // Apr 2022
        display:   'Jan 2021 – Apr 2022',
        detail:    '10+ enterprise automotive retail modules',
        anchor:    '#experience'
      },
      {
        company:   'Vassar Labs',
        location:  'Hyderabad',
        role:      'Software Development Engineer',
        start:     '2019-06',           // Jun 2019
        end:       '2021-01',           // Jan 2021
        display:   'Jun 2019 – Jan 2021',
        detail:    'Kerala-WRIS GovTech water intelligence platform',
        anchor:    '#experience'
      },
      {
        company:   'Vassar Labs',
        location:  'Hyderabad',
        role:      'Software Development Intern',
        start:     '2018-05',           // May 2018
        end:       '2018-11',           // Nov 2018
        display:   'May 2018 – Nov 2018',
        detail:    'Internship during B.Tech',
        anchor:    '#experience',
        internship: true
      }
    ],

    education: [
      {
        school:    'IIITDM Jabalpur',
        fullName:  'Indian Institute of Information Technology, Design and Management (IIITDM) Jabalpur',
        degree:    'B.Tech Computer Science and Engineering',
        start:     2015,
        end:       2019,
        anchor:    '#education'
      }
    ],

    /* Matches .pc-name values in index.html */
    projects: [
      { name: 'A budget planner for optimizer runs that take minutes', metric: '110 merged PRs · long runs shown honestly', anchor: '#projects', tags: ['React', 'TanStack Query', 'Zustand'] },
      { name: 'Keeping a large React app fast',          metric: 'CI 26 → 8 min median · CLS 0.136 → 0.004', anchor: '#projects', tags: ['Vite', 'GitHub Actions', 'Playwright'] },
      { name: 'One error framework, built twice',        metric: 'Redux-saga app, then TanStack app',      anchor: '#projects', tags: ['React', 'Redux-saga', 'Zod'] },
      { name: 'Store-visit measurement, end to end',     metric: '41 merged PRs',                          anchor: '#projects', tags: ['React', 'TypeScript'] },
      { name: 'Microfrontends on Module Federation',     metric: '50k+ daily users · load times down up to 30%', anchor: '#projects', tags: ['Module Federation', 'React', 'TypeScript'] },
      { name: 'Shared component library',                metric: '20+ components · duplicate code down 25%', anchor: '#projects', tags: ['Storybook', 'React'] },
      { name: 'Kerala-WRIS Water Intelligence Platform', metric: 'Statewide · API overhead down 30%',      anchor: '#projects', tags: ['Angular 8', 'Highcharts', 'Leaflet'] }
    ],

    skills: {
      primary:   ['React', 'TypeScript', 'TanStack Query', 'Zustand', 'Microfrontends', 'Module Federation'],
      secondary: ['Vite', 'Vitest', 'Playwright', 'Redux', 'Design Systems', 'Storybook', 'Next.js'],
      also:      ['WCAG 2.1', 'Lighthouse', 'Highcharts', 'Leaflet', 'D3.js', 'Node.js', 'Angular']
    }

  };

}());
