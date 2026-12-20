const { call, domainOf } = require('../lib/api');

module.exports = {
  key: 'find_company',
  noun: 'Company',
  display: {
    label: 'Find Company',
    description: 'Looks up a company by its website: size, location, industry, LinkedIn and hiring activity.',
  },
  operation: {
    inputFields: [{ key: 'company', label: 'Company Website', required: true, helpText: 'A domain or URL, e.g. `stripe.com`.' }],
    perform: async (z, bundle) => {
      const key = domainOf(bundle.inputData.company);
      const body = await call(z, { url: `/v1/companies/${encodeURIComponent(key)}`, allowNotFound: true });
      return body ? [{ id: body.key || key, ...body }] : [];
    },
    sample: require('../lib/samples').company,
  },
};
