const { call } = require('../lib/api');
const { jobFilterFields, toFilters } = require('../lib/fields');

module.exports = {
  key: 'find_hiring_companies',
  noun: 'Company',
  display: {
    label: 'Find Companies Hiring',
    description: 'Finds companies with live job postings matching your filters, one result per company.',
  },
  operation: {
    inputFields: [...jobFilterFields, { key: 'limit', label: 'Max Results', type: 'integer', default: '10' }],
    perform: async (z, bundle) => {
      const body = await call(z, { url: '/v1/jobs/companies', method: 'POST', body: { ...toFilters(bundle.inputData), limit: Number(bundle.inputData.limit) || 10 } });
      return (body.data || []).map((c) => ({ id: c.key || c.domain, ...c }));
    },
    sample: require('../lib/samples').company,
  },
};
