const { call, list, upperList, compact } = require('../lib/api');

module.exports = {
  key: 'companies_using_technology',
  noun: 'Company',
  display: {
    label: 'Find Companies Using a Technology',
    description: 'Finds companies whose job postings show they use a technology, e.g. Snowflake or HubSpot.',
  },
  operation: {
    inputFields: [
      { key: 'technologies', label: 'Technologies', required: true, helpText: 'Comma-separated technology slugs, e.g. `snowflake, hubspot`.' },
      { key: 'countries', label: 'Countries', helpText: 'Comma-separated two-letter country codes, e.g. `US`.' },
      { key: 'limit', label: 'Max Results', type: 'integer', default: '25' },
    ],
    perform: async (z, bundle) => {
      const body = await call(z, {
        url: '/v1/companies/search',
        method: 'POST',
        body: compact({
          company_technology_slug_or: list(bundle.inputData.technologies).map((s) => s.toLowerCase()),
          company_country_code_or: upperList(bundle.inputData.countries),
          limit: Number(bundle.inputData.limit) || 25,
        }),
      });
      return (body.data || []).map((c) => ({ ...c, id: String(c.id || c.domain) }));
    },
    sample: require('../lib/samples').company,
  },
};
