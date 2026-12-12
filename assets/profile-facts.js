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
        detail:    'Analytics SaaS · long-running jobs · data imports · CI 26 → 8 min',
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
      { name: "Pull requests that merge 18 minutes sooner", metric: "CI median 26 → under 8 min", anchor: '#proj-ci', tags: ["GitHub Actions", "ESLint", "Vitest"] },
      { name: "A bundle budget that catches regressions before release", metric: "Entry bundle 540 → 287 kB · 61 route budgets", anchor: '#proj-bundle', tags: ["Vite", "Rollup", "GitHub Actions"] },
      { name: "Signed-in pages that paint a second sooner", metric: "LCP 1.1 to 1.6 s sooner on 4 routes · 41 to 57 fewer requests", anchor: '#proj-firstload', tags: ["Vite", "Lighthouse", "TanStack Query"] },
      { name: "Pages that hold still while they load", metric: "Worst phone page CLS 0.136 → 0.004", anchor: '#proj-cls', tags: ["React", "Playwright", "Web Vitals"] },
      { name: "Server errors that keep people signed in", metric: "No sign-out on a 5XX · dead links 26 s → 6.6 s", anchor: '#proj-session', tags: ["TanStack Query", "TanStack Router", "React"] },
      { name: "The same error framework, built twice", metric: "About a third of the code: 6,500 → 2,100 lines", anchor: '#proj-errors', tags: ["React", "Redux-saga", "TanStack Query"] },
      { name: "Screens that say what went wrong", metric: "Errors no longer pass as empty data", anchor: '#proj-honest', tags: ["React", "TypeScript", "Playwright"] },
      { name: "Open tabs that notice a new release", metric: "No hard refresh after a release", anchor: '#proj-deploys', tags: ["Vite", "React"] },
      { name: "Honest progress for jobs that take minutes", metric: "Never shows 100% early · asks before dropping edits", anchor: '#proj-jobs', tags: ["React", "TanStack Query", "Zustand"] },
      { name: "A cause-and-effect graph that reads left to right", metric: "Arrows run one way · arrangements remembered", anchor: '#proj-graph', tags: ["React", "TypeScript", "Vitest"] },
      { name: "One table, one form builder, one date picker", metric: "4 date pickers → 1 · long tables virtualised", anchor: '#proj-blocks', tags: ["TanStack Table", "Zod", "React"] },
      { name: "A data-import and reporting module, end to end", metric: "Own data in · print view in 5 kB", anchor: '#proj-report', tags: ["React", "TypeScript", "Zod"] },
      { name: "Microfrontends on Module Federation", metric: "50k+ daily users · load times down up to 30%", anchor: '#proj-microfrontend', tags: ["Webpack Module Federation", "React", "TypeScript"] },
      { name: "Shared component library", metric: "20+ components · duplicate code down 25%", anchor: '#proj-components', tags: ["React", "TypeScript", "Storybook"] },
      { name: "Kerala-WRIS Water Intelligence Platform", metric: "Statewide · API overhead down 30%", anchor: '#proj-wris', tags: ["Angular 8", "Highcharts", "Leaflet"] }
    ],

    skills: {
      primary:   ['React', 'TypeScript', 'TanStack Query', 'Zustand', 'Microfrontends', 'Module Federation'],
      secondary: ['Vite', 'Vitest', 'Playwright', 'Redux', 'Design Systems', 'Storybook', 'Next.js'],
      also:      ['WCAG 2.1', 'Lighthouse', 'Highcharts', 'Leaflet', 'D3.js', 'Node.js', 'Angular']
    }

  };

}());
