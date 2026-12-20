const { call } = require('../lib/api');
const { jobFilterFields, toFilters } = require('../lib/fields');
const { signalHook } = require('../lib/hook');
const sample = require('../lib/samples').company;

const companyId = (item) => String(item.key || item.domain || item.id || item.name);

module.exports = {
  key: 'new_hiring_company',
  noun: 'Company',
  display: {
    label: 'Company Starts Hiring',
    description: 'Triggers instantly when a company posts a new job matching your filters, once per company. Use it to catch target accounts as they open a role. Needs the Builder package or above.',
  },
  operation: {
    ...signalHook('companies', companyId),
    inputFields: jobFilterFields,
    performList: async (z, bundle) => {
      const body = await call(z, { url: '/v1/jobs/companies', method: 'POST', body: { ...toFilters(bundle.inputData), limit: 3, posted_at_max_age_days: 7 } });
      return (body.data || []).map((item) => ({ ...item, id: companyId(item) }));
    },
    sample,
  },
};
