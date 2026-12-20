const { call, domainOf } = require('../lib/api');

module.exports = {
  key: 'company_tech_stack',
  noun: 'Tech Stack',
  display: {
    label: 'Find Company Tech Stack',
    description: "Finds the technologies a company uses, read from its job postings.",
  },
  operation: {
    inputFields: [{ key: 'company', label: 'Company Website', required: true, helpText: 'A domain or URL, e.g. `stripe.com`.' }],
    perform: async (z, bundle) => {
      const key = domainOf(bundle.inputData.company);
      const body = await call(z, { url: `/v1/companies/${encodeURIComponent(key)}/technologies`, allowNotFound: true });
      if (!body) return [];
      const technologies = body.data || [];
      const name = (t) => (t.technology && (t.technology.name || t.technology.slug)) || t.name;
      return [{ id: key, ...body, technologies, technology_names: technologies.map(name).filter(Boolean).join(', ') }];
    },
    sample: { id: 'acme.com', company: { name: 'Acme' }, num_technologies: 2, technology_names: 'Snowflake, dbt', technologies: [] },
  },
};
