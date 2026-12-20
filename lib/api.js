const API = 'https://api.jobspipe.dev';

const list = (value) =>
  String(value || '')
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);

const upperList = (value) => list(value).map((s) => s.toUpperCase());

const domainOf = (value) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split(/[/?#]/)[0];

const compact = (obj) =>
  Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0)),
  );

const call = async (z, options) => {
  const response = await z.request({ ...options, url: `${API}${options.url}`, skipThrowForStatus: true });
  if (options.allowNotFound && response.status === 404) return null;
  if (response.status >= 400) throw explain(z, response);
  return response.data;
};

const explain = (z, response) => {
  const body = response.data || {};
  const detail = body.error || body.message || '';
  if (response.status === 401 || response.status === 403) {
    return new z.errors.Error(
      `JobsPipe rejected the API key. Create a new one at https://jobspipe.dev/dashboard and reconnect. ${detail}`.trim(),
      'AuthenticationError',
      response.status,
    );
  }
  if (response.status === 402) {
    const where = body.checkout_url ? ` Add credits at ${body.checkout_url}.` : ' Add credits at https://jobspipe.dev/pricing.';
    return new z.errors.Error(`Your JobsPipe account is out of credits or this needs a paid package.${where} ${detail}`.trim(), 'PaymentRequired', 402);
  }
  if (response.status === 429) {
    return new z.errors.ThrottledError('JobsPipe rate limit reached. Zapier will retry shortly.', 60);
  }
  return new z.errors.Error(`JobsPipe returned ${response.status}. ${detail}`.trim(), 'ApiError', response.status);
};

module.exports = { API, list, upperList, domainOf, compact, call };
