const { call } = require('../lib/api');
const { jobFilterFields, toFilters } = require('../lib/fields');
const { signalHook } = require('../lib/hook');
const sample = require('../lib/samples').company;
const { toSignalItem, companyIdOf } = require('../lib/signal-item');

module.exports = {
  key: 'new_hiring_company',
  noun: 'Company',
  display: {
    label: 'Company Starts Hiring',
    description: 'Triggers when a company posts a new job matching your filters, once per company, with that posting. Use it to catch target accounts as they open a role. It fires instantly and needs the Builder package or above.',
  },
  operation: {
    ...signalHook('companies', companyIdOf),
    inputFields: jobFilterFields,
    performList: async (z, bundle) => {
      const body = await call(z, { url: '/v1/jobs/search', method: 'POST', body: { ...toFilters(bundle.inputData), limit: 10, posted_at_max_age_days: 7 } });
      const seen = new Set();
      return (body.data || [])
        .map(toSignalItem)
        .map((item) => ({ ...item, id: companyIdOf(item) }))
        .filter((item) => !seen.has(item.id) && seen.add(item.id))
        .slice(0, 3);
    },
    sample,
  },
};
