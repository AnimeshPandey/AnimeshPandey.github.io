const en = require('../../../assets/i18n/locales/en.json');

const SITE = 'https://anmshpndy.com';
const PERSON = SITE + '/#person';
const plain = (html) => html.replace(/<[^>]+>/g, '');

module.exports = {
  results: [
    { id: 'ci', b: 26, a: 8, replay: 300, tags: ['GitHub Actions', 'ESLint', 'Vitest'] },
    { id: 'bundle', b: 540, a: 287, replay: 1, tags: ['Vite', 'Rollup', 'GitHub Actions'] },
    { id: 'cls', b: 0.136, a: 0.004, tags: ['React', 'Playwright', 'Web Vitals'] },
    { id: 'session', b: 26, a: 6.6, replay: 5, tags: ['TanStack Query', 'TanStack Router', 'React'] },
    { id: 'errors', b: 6500, a: 2100, tags: ['React', 'Redux-saga', 'TanStack Query'] },
    { id: 'blocks', b: 4, a: 1, tags: ['TanStack Table', 'Zod', 'React'] },
  ],
  projects: [
    { id: 'jobs', tags: ['React', 'TanStack Query', 'Zustand'] },
    { id: 'firstload', tags: ['Vite', 'Lighthouse', 'TanStack Query'] },
    { id: 'honest', tags: ['React', 'TypeScript', 'Playwright'] },
    { id: 'deploys', tags: ['Vite', 'React'] },
    { id: 'graph', tags: ['React', 'TypeScript', 'Vitest'] },
    { id: 'report', tags: ['React', 'TypeScript', 'Zod'] },
    { id: 'microfrontend', tags: ['Webpack Module Federation', 'React', 'TypeScript', 'Redux', 'Lighthouse'] },
    { id: 'components', key: 'componentLib', tags: ['React', 'TypeScript', 'Storybook', 'Design systems'] },
    { id: 'wris', tags: ['Angular 8', 'Highcharts', 'Leaflet'] },
  ],
  jobs: [
    { name: 'Lifesight', logo: 'lifesight', url: 'https://lifesight.io', place: 'Bangalore', field: 'saasAnalytics', roles: [
      { key: 'lifesight', outcome: true, from: ['2025-12', 'Dec 2025'], tags: ['React', 'TypeScript', 'TanStack Query', 'Zustand', 'Redux-saga', 'Playwright'] }] },
    { name: 'Tekion', logo: 'tekion', url: 'https://tekion.com', place: 'Bangalore', field: 'automotiveRetail', roles: [
      { key: 'tekion', outcome: true, from: ['2022-04', 'Apr 2022'], to: ['2025-09', 'Sept 2025'], tags: ['React', 'TypeScript', 'Redux', 'Module Federation', 'GitHub Actions'] },
      { key: 'tekionAssociate', from: ['2021-01', 'Jan 2021'], to: ['2022-04', 'Apr 2022'], tags: ['React', 'Redux', 'React Native', 'Storybook'] }] },
    { name: 'Vassar Labs', logo: 'vassar', pad: true, url: 'https://vassarlabs.com', place: 'Hyderabad', field: 'govtech', roles: [
      { key: 'vassar', outcome: true, from: ['2019-06', 'Jun 2019'], to: ['2021-01', 'Jan 2021'], tags: ['Angular', 'Highcharts', 'Leaflet', 'D3.js'] },
      { key: 'vassarIntern', from: ['2018-05', 'May 2018'], to: ['2018-11', 'Nov 2018'], tags: ['AngularJS', 'D3.js'] }] },
  ],
  skills: [
    { key: 'build', items: [
      ['React', 'https://frontendcasebook.com/key-prop-identity/', 'case'],
      ['JavaScript and TypeScript', 'https://frontendcasebook.com/closure-stale-state/', 'case'],
      ['designSystems', '#proj-components', 'project', true],
      ['a11y', 'https://frontendcasebook.com/focus-visible-not-outline-none/', 'case', true],
      ['dataviz', '#proj-wris', 'project', true]] },
    { key: 'scale', items: [
      ['Microfrontends', '#proj-microfrontend', 'project'],
      ['Next.js and SSR', 'https://frontendcasebook.com/hydration-two-trees/', 'case'],
      ['Core Web Vitals', 'https://frontendcasebook.com/lcp-not-hero-image/', 'case'],
      ['stateArch', 'https://frontendcasebook.com/url-as-source-of-truth/', 'case', true]] },
    { key: 'ship', items: [
      ['Playwright', 'https://github.com/AnimeshPandey/AnimeshPandey.github.io/tree/main/tests/e2e', 'code'],
      ['ci', '#proj-ci', 'project', true],
      ['security', 'https://frontendcasebook.com/secrets-in-client-bundle/', 'case', true]] },
    { key: 'ai', items: [
      ['streaming', 'https://frontendcasebook.com/streaming-tokens-ui-buffer/', 'case', true],
      ['agents', '/streaming-agent-ui-without-chatbot-clipart/', 'article', true],
      ['MCP', 'https://frontendcasebook.com/mcp-host-client-server/', 'case']] },
  ],
  posts: [
    { url: '/streaming-agent-ui-without-chatbot-clipart/', key: 'streamingAgent', date: ['2026-05-31', 'May 2026'], min: 12 },
    { url: 'https://hackernoon.com/everything-you-need-to-know-about-this-vo2933yg', key: 'hackerNoonThis', title: 'Everything You Need to Know About <code>this</code> in JavaScript', date: ['2021-03-11', 'Mar 2021'], min: 8, on: 'HackerNoon' },
    { url: '/fundamentals-of-functional-javascript/', key: 'functionalJs', date: ['2021-03-06', 'Mar 2021'], min: 23, also: [['Medium', 'https://javascript.plainenglish.io/functional-javascript-fundamentals-469859265014'], ['Dev.to', 'https://dev.to/anmshpndy/functional-javascript-fundamentals-44f2']] },
    { url: '/how-well-do-you-know-this/', key: 'knowThis', title: 'How Well Do You Know <code>this</code>?', date: ['2021-02-28', 'Feb 2021'], min: 13, also: [['Medium', 'https://anmshpndy.medium.com/how-well-do-you-know-this-ff6c22e21f00'], ['Dev.to', 'https://dev.to/anmshpndy/how-well-do-you-know-this-2cg1']] },
  ],
  // Cases per topic in the Casebook feed on 18 Dec 2026; home.js redraws them once the live count moves.
  marks: [['Patterns & UX', 15], ['React', 14], ['Psychology & Perception', 14], ['Agent Architecture', 14], ['AI & Frontend Integration', 14], ['Testing & Quality', 13], ['JavaScript', 13], ['CSS & Layout', 13], ['Build & Tooling', 13], ['Agentic AI', 13], ['Accessibility', 13], ['State & Architecture', 12], ['Security', 12], ['Performance & CWV', 12], ['Networking', 12], ['Browser & DOM', 12], ['Animation & Motion', 12], ['Advanced Frontend', 12]],
  toc: ['The browser, data and interaction', 'Platform architecture', 'Security, identity and privacy', 'Agentic AI interfaces'],

  brief: {
    summary: [
      'Senior frontend engineer with 7+ years of data-heavy product frontends: analytics SaaS at Lifesight, automotive retail at Tekion (50k+ daily users), and government water dashboards at Vassar Labs.',
      'At Lifesight, builds the screens for jobs that run for minutes, data imports and reports, and owns platform health: checks on every change down from a 26-minute median to under 8, layout shift on the worst phone page from 0.136 to 0.004, and server errors that no longer sign people out.',
      'At Tekion, owned 10+ automotive retail modules, designed microfrontends on Webpack Module Federation, and built a Storybook component library; load times dropped by up to 30%.',
    ],
    facts: [
      ['Experience', '7+ years'],
      ['Scale', '50k+ daily users'],
      ['Core stack', 'React, TypeScript, TanStack Query, Zustand, Module Federation'],
      ['Also', 'Vite, Vitest, Playwright, Redux, Storybook, Next.js, D3.js, Angular'],
      ['Domains', 'Analytics SaaS, automotive retail, government data'],
      ['Lifesight', 'Senior Software Engineer, Dec 2025 to now'],
      ['Tekion', 'Software Engineer, Apr 2022 to Sept 2025. Associate, Jan 2021 to Apr 2022'],
      ['Vassar Labs', 'Software Development Engineer, Jun 2019 to Jan 2021'],
      ['Education', 'B.Tech Computer Science and Engineering, IIITDM Jabalpur, 2015 to 2019, CPI 7.9 / 10'],
      ['Location', 'Bangalore, India, remote-friendly'],
      ['Status', 'Open to connect and collaborate'],
    ],
  },

  schema: {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'Animesh Pandey', alternateName: 'anmshpndy.com', description: 'Portfolio of Animesh Pandey, a senior frontend engineer in Bangalore, India.', inLanguage: ['en', 'es', 'hi'], publisher: { '@id': PERSON } },
      { '@type': 'ProfilePage', '@id': SITE + '/#profilepage', url: SITE + '/', name: 'Animesh Pandey, Senior Frontend Engineer', isPartOf: { '@id': SITE + '/#website' }, mainEntity: { '@id': PERSON }, dateModified: '2026-12-18T00:00:00+05:30', inLanguage: 'en' },
      {
        '@type': 'Person', '@id': PERSON, name: 'Animesh Pandey', givenName: 'Animesh', familyName: 'Pandey', alternateName: 'anmshpndy',
        identifier: [['GitHub', 'AnimeshPandey'], ['X', 'anmshpndy'], ['LinkedIn', 'pandeyanimesh']].map(([propertyID, value]) => ({ '@type': 'PropertyValue', propertyID, value })),
        jobTitle: 'Senior Frontend Engineer',
        description: 'Senior frontend engineer with 7+ years of data-heavy product frontends for marketing analytics, automotive retail and government water data.',
        email: 'animeshpandey1909@gmail.com', telephone: '+91-8318717926', url: SITE + '/', image: SITE + '/assets/img/portrait-420.webp',
        sameAs: ['https://linkedin.com/in/pandeyanimesh', 'https://github.com/AnimeshPandey', 'https://frontendcasebook.com/about/', 'https://github.com/AnimeshPandey/frontend-design-mastery', 'https://x.com/anmshpndy', 'https://hackernoon.com/u/anmshpndy', 'https://anmshpndy.medium.com/', 'https://dev.to/anmshpndy', 'https://app.daily.dev/anmshpndy', 'https://hashnode.com/@anmshpndy'],
        address: { '@type': 'PostalAddress', addressLocality: 'Bangalore', addressRegion: 'Karnataka', addressCountry: 'IN' },
        alumniOf: { '@type': 'CollegeOrUniversity', name: 'Indian Institute of Information Technology, Design and Management Jabalpur', alternateName: 'IIITDM Jabalpur' },
        hasCredential: { '@type': 'EducationalOccupationalCredential', name: 'B.Tech in Computer Science and Engineering', educationalLevel: "Bachelor's Degree", credentialCategory: 'degree' },
        worksFor: { '@type': 'Organization', name: 'Lifesight', url: 'https://lifesight.io' },
        knowsAbout: ['React', 'TypeScript', 'JavaScript', 'Next.js', 'Microfrontends', 'Module Federation', 'Design systems', 'Core Web Vitals', 'Web performance', 'Web accessibility', 'WCAG 2.1', 'TanStack Query', 'Zustand', 'Redux', 'Vite', 'Storybook', 'Playwright', 'Vitest', 'GitHub Actions', 'Frontend architecture', 'Streaming LLM interfaces', 'Model Context Protocol'],
      },
      { '@type': 'WebSite', '@id': 'https://frontendcasebook.com/#website', url: 'https://frontendcasebook.com/', name: 'The Frontend Casebook', description: 'Interactive cases on the frontend bugs people hit at work, each with a working demo.', author: { '@id': PERSON }, inLanguage: 'en' },
      { '@type': 'Book', '@id': SITE + '/frontend-design-mastery/#book', name: 'Frontend Design Mastery', url: SITE + '/frontend-design-mastery/', description: 'An open book on frontend system design with TypeScript demos, challenges and interview mocks.', author: { '@id': PERSON }, inLanguage: 'en', sameAs: 'https://github.com/AnimeshPandey/frontend-design-mastery' },
      { '@type': 'FAQPage', '@id': SITE + '/#faq', about: { '@id': PERSON }, inLanguage: 'en', mainEntity: en.faq.items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.aHtml) } })) },
      ...[
        ['/streaming-agent-ui-without-chatbot-clipart/', en.writing.article.streamingAgent, '2026-05-31', '2026-05-31'],
        ['/fundamentals-of-functional-javascript/', en.writing.article.functionalJs, '2021-03-06', '2026-12-11'],
        ['/how-well-do-you-know-this/', { title: 'How Well Do You Know "this"?', ...en.writing.article.knowThis }, '2021-02-28', '2026-12-11'],
      ].map(([url, a, datePublished, dateModified]) => ({ '@type': 'BlogPosting', '@id': SITE + url, headline: a.title, description: plain(a.excerpt), url: SITE + url, datePublished, dateModified, author: { '@id': PERSON }, publisher: { '@id': PERSON }, inLanguage: 'en' })),
      { '@type': 'Article', '@id': 'https://hackernoon.com/everything-you-need-to-know-about-this-vo2933yg', headline: 'Everything You Need to Know About "this" in JavaScript', description: en.writing.article.hackerNoonThis.excerpt, url: 'https://hackernoon.com/everything-you-need-to-know-about-this-vo2933yg', datePublished: '2021-03-11', author: { '@id': PERSON }, publisher: { '@type': 'Organization', name: 'HackerNoon' }, inLanguage: 'en' },
    ],
  },
};
