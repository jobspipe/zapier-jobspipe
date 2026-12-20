const { call, domainOf } = require('../lib/api');

module.exports = {
  key: 'scan_website',
  noun: 'Website Scan',
  display: {
    label: 'Scan Website Tech Stack',
    description: 'Scans a website live and returns the technologies it runs: CMS, analytics, CDN, commerce platform and more.',
  },
  operation: {
    inputFields: [{ key: 'domain', label: 'Website', required: true, helpText: 'A domain or URL, e.g. `stripe.com`.' }],
    perform: async (z, bundle) => {
      const body = await call(z, { url: '/v1/stack/scan', method: 'POST', body: { domain: domainOf(bundle.inputData.domain) } });
      const detected = body.detected || [];
      return { id: body.domain, ...body, technology_names: detected.map((t) => t.name).filter(Boolean).join(', ') };
    },
    sample: { id: 'acme.com', domain: 'acme.com', technology_names: 'React, Cloudflare, HubSpot', detected: [] },
  },
};
