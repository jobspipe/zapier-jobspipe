const { call, compact } = require('../lib/api');

module.exports = {
  key: 'salary_benchmark',
  noun: 'Salary Benchmark',
  display: {
    label: 'Find Salary Benchmark',
    description: 'Finds advertised pay percentiles for a role, from every live posting that states a salary.',
  },
  operation: {
    inputFields: [
      { key: 'title', label: 'Job Title', required: true, helpText: 'e.g. `data engineer`.' },
      { key: 'country', label: 'Country', helpText: 'Two-letter country code, e.g. `US`.' },
      { key: 'city', label: 'City', helpText: 'e.g. `Austin`. Pair it with a country.' },
      { key: 'seniority', label: 'Seniority', choices: { entry: 'Entry', mid: 'Mid', senior: 'Senior', lead: 'Lead', exec: 'Executive' } },
    ],
    perform: async (z, bundle) => {
      const { title, country, city, seniority } = bundle.inputData;
      const body = await call(z, {
        url: '/v1/insights/salary/benchmark',
        method: 'POST',
        body: compact({ title, country: country ? String(country).toUpperCase() : undefined, city, seniority }),
      });
      return [{ id: [title, country ? String(country).toUpperCase() : '', city || ''].join('|'), ...body }];
    },
    sample: { id: 'data engineer|US|', occupation_label: 'Data engineers', count: 1200, currency: 'USD', percentiles: { p25: 125000, p50: 150000, p75: 180000 } },
  },
};
