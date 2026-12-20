const { call } = require('../lib/api');
const { jobFilterFields, toFilters } = require('../lib/fields');
const { signalHook } = require('../lib/hook');
const sample = require('../lib/samples').job;
const { toSignalItem } = require('../lib/signal-item');

module.exports = {
  key: 'new_job_match',
  noun: 'Job Posting',
  display: {
    label: 'New Job Posting',
    description: 'Triggers when a new job posting matches your filters, from 60+ job boards and company career sites. It fires instantly and needs the Builder package or above.',
  },
  operation: {
    ...signalHook('jobs', (item) => String(item.id)),
    inputFields: jobFilterFields,
    performList: async (z, bundle) => {
      const body = await call(z, { url: '/v1/jobs/search', method: 'POST', body: { ...toFilters(bundle.inputData), limit: 3, posted_at_max_age_days: 7 } });
      return (body.data || []).map(toSignalItem);
    },
    sample,
  },
};
