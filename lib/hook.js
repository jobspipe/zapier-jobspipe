const { call } = require('./api');
const { toFilters } = require('./fields');

const describe = (input) => {
  const parts = [input.job_titles, input.company_domains, input.countries].filter(Boolean);
  return `Zapier: ${parts.join(' · ') || 'all new postings'}`.slice(0, 120);
};

const signalHook = (mode, idOf) => ({
  type: 'hook',
  performSubscribe: async (z, bundle) => {
    const body = await call(z, {
      url: '/api/alerts',
      method: 'POST',
      body: {
        name: describe(bundle.inputData),
        mode,
        filters: toFilters(bundle.inputData),
        destinations: [{ kind: 'webhook', target: bundle.targetUrl, cadence: 'instant' }],
      },
    });
    return body.signal;
  },
  performUnsubscribe: (z, bundle) => call(z, { url: `/api/alerts/${encodeURIComponent(bundle.subscribeData.id)}`, method: 'DELETE' }),
  perform: (z, bundle) => {
    const payload = bundle.cleanedRequest || {};
    if (payload.event !== 'alert.matched') return [];
    return (payload.data || []).map((item) => ({ ...item, id: idOf(item) }));
  },
});

module.exports = { signalHook };
