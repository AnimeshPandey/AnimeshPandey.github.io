const { readFileSync } = require('node:fs');
const { layoutAudit } = require('../../../tests/lib/layout-audit.js');

const code = `${layoutAudit}\n${readFileSync(`${__dirname}/stress.src.js`, 'utf8')}`.replace(/^\s*\/\/.*\n/gm, '').replace(/^\s+/gm, '');

module.exports = {
  stress: {
    code,
    snippet: `${code}apStress(document.body);\n`,
    href: `javascript:${encodeURIComponent(`(()=>{${code}apStress(document.body)})()`)}`,
  },
};
