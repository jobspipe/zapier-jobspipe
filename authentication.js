const { call } = require('./lib/api');

module.exports = {
  type: 'custom',
  fields: [
    {
      key: 'api_key',
      label: 'API Key',
      required: true,
      type: 'password',
      helpText: 'Your JobsPipe API key, starting with `jp_live_`. Create one in your [JobsPipe dashboard](https://jobspipe.dev/dashboard). New accounts get 1,000 free credits.',
    },
  ],
  test: (z) => call(z, { url: '/v1/account' }),
  connectionLabel: '{{email}}',
};
