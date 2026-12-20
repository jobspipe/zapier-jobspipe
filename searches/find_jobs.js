const { call } = require('../lib/api');
const { jobFilterFields, toFilters } = require('../lib/fields');

module.exports = {
  key: 'find_jobs',
  noun: 'Job Posting',
  display: {
    label: 'Find Job Postings',
    description: 'Searches live job postings by title, company, location, technology and more. Costs 1 credit per posting returned.',
  },
  operation: {
    inputFields: [
      ...jobFilterFields,
      { key: 'posted_within_days', label: 'Posted Within (Days)', type: 'integer', helpText: 'Only postings newer than this many days, at most 365.' },
      { key: 'limit', label: 'Max Results', type: 'integer', default: '10', helpText: 'How many postings to return. Each costs 1 credit.' },
    ],
    perform: async (z, bundle) => {
      const { posted_within_days: days, limit } = bundle.inputData;
      const body = await call(z, {
        url: '/v1/jobs/search',
        method: 'POST',
        body: { ...toFilters(bundle.inputData), ...(days ? { posted_at_max_age_days: Number(days) } : {}), limit: Number(limit) || 10 },
      });
      return body.data || [];
    },
    sample: require('../lib/samples').job,
  },
};
