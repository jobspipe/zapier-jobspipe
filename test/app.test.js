const zapier = require('zapier-platform-core');
const nock = require('nock');
const App = require('../index');

const appTester = zapier.createAppTester(App);
const API = 'https://api.jobspipe.dev';
const authData = { api_key: 'jp_live_test' };

beforeAll(() => nock.disableNetConnect());
afterEach(() => nock.cleanAll());

describe('authentication', () => {
  test('tests the key against /v1/account with a bearer header', async () => {
    nock(API, { reqheaders: { authorization: 'Bearer jp_live_test' } })
      .get('/v1/account')
      .reply(200, { email: 'a@b.co', plan: 'Builder', credits_remaining: 900 });
    const out = await appTester(App.authentication.test, { authData });
    expect(out.email).toBe('a@b.co');
  });

  test('a rejected key says where to get a new one', async () => {
    nock(API).get('/v1/account').reply(401, { error: 'invalid key' });
    await expect(appTester(App.authentication.test, { authData })).rejects.toThrow(/jobspipe\.dev\/dashboard/);
  });

  test('running out of credits says so', async () => {
    nock(API).post('/v1/jobs/search').reply(402, { error: 'out of credits', checkout_url: 'https://jobspipe.dev/pricing' });
    await expect(
      appTester(App.searches.find_jobs.operation.perform, { authData, inputData: { job_titles: 'sdr' } }),
    ).rejects.toThrow(/credits/i);
  });
});

describe('new job posting trigger', () => {
  const trigger = () => App.triggers.new_job_match.operation;

  test('subscribing creates a signal that posts to the Zap', async () => {
    let sent;
    nock(API)
      .post('/api/alerts', (body) => {
        sent = body;
        return true;
      })
      .reply(201, { signal: { id: 'sig_1' } });
    const out = await appTester(trigger().performSubscribe, {
      authData,
      targetUrl: 'https://hooks.zapier.com/hooks/standard/1/abc',
      inputData: { job_titles: 'account executive, sdr', countries: 'us, ca', remote: 'remote' },
    });
    expect(out.id).toBe('sig_1');
    expect(sent.mode).toBe('jobs');
    expect(sent.filters).toEqual({ job_title_or: ['account executive', 'sdr'], job_country_code_or: ['US', 'CA'], remote: true });
    expect(sent.destinations).toEqual([{ kind: 'webhook', target: 'https://hooks.zapier.com/hooks/standard/1/abc', cadence: 'instant' }]);
    expect(sent.name).toMatch(/^Zapier: /);
  });

  test('unsubscribing deletes that signal', async () => {
    const scope = nock(API).delete('/api/alerts/sig_1').reply(200, {});
    await appTester(trigger().performUnsubscribe, { authData, subscribeData: { id: 'sig_1' } });
    expect(scope.isDone()).toBe(true);
  });

  test('a delivery becomes one Zap run per posting', async () => {
    const out = await appTester(trigger().perform, {
      authData,
      cleanedRequest: { event: 'alert.matched', data: [{ id: 'j1', job_title: 'SDR' }, { id: 'j2', job_title: 'AE' }] },
    });
    expect(out.map((j) => j.id)).toEqual(['j1', 'j2']);
  });

  test('the test ping a new signal sends starts no runs', async () => {
    const out = await appTester(trigger().perform, { authData, cleanedRequest: { event: 'alert.test', data: [] } });
    expect(out).toEqual([]);
  });

  test('sample data is three recent postings from the same filters', async () => {
    let sent;
    nock(API)
      .post('/v1/jobs/search', (body) => {
        sent = body;
        return true;
      })
      .reply(200, { data: [{ id: 'j9' }] });
    const out = await appTester(trigger().performList, { authData, inputData: { job_titles: 'sdr' } });
    expect(sent).toEqual({ job_title_or: ['sdr'], limit: 3, posted_at_max_age_days: 7 });
    expect(out).toEqual([{ id: 'j9' }]);
  });
});

describe('company starts hiring trigger', () => {
  test('subscribes in companies mode and gives each company an id', async () => {
    let sent;
    nock(API)
      .post('/api/alerts', (body) => {
        sent = body;
        return true;
      })
      .reply(201, { signal: { id: 'sig_2' } });
    const op = App.triggers.new_hiring_company.operation;
    await appTester(op.performSubscribe, { authData, targetUrl: 'https://hooks.zapier.com/x', inputData: { job_titles: 'revops' } });
    expect(sent.mode).toBe('companies');
    const out = await appTester(op.perform, { authData, cleanedRequest: { event: 'alert.matched', data: [{ key: 'stripe.com', name: 'Stripe' }] } });
    expect(out[0].id).toBe('stripe.com');
  });
});

describe('searches', () => {
  test('find jobs sends the filters and returns postings', async () => {
    let sent;
    nock(API)
      .post('/v1/jobs/search', (body) => {
        sent = body;
        return true;
      })
      .reply(200, { data: [{ id: 'j1' }, { id: 'j2' }] });
    const out = await appTester(App.searches.find_jobs.operation.perform, {
      authData,
      inputData: { job_titles: 'data engineer', company_domains: 'stripe.com', posted_within_days: 14, limit: 5 },
    });
    expect(sent).toEqual({ job_title_or: ['data engineer'], company_domain_or: ['stripe.com'], posted_at_max_age_days: 14, limit: 5 });
    expect(out).toHaveLength(2);
  });

  test('hiring companies returns one row per company keyed by its key', async () => {
    nock(API).post('/v1/jobs/companies').reply(200, { data: [{ key: 'stripe.com', name: 'Stripe' }] });
    const out = await appTester(App.searches.find_hiring_companies.operation.perform, { authData, inputData: { job_titles: 'sdr' } });
    expect(out).toEqual([{ id: 'stripe.com', key: 'stripe.com', name: 'Stripe' }]);
  });

  test('find company looks up a domain and returns it as one result', async () => {
    nock(API).get('/v1/companies/stripe.com').reply(200, { key: 'stripe.com', name: 'Stripe' });
    const out = await appTester(App.searches.find_company.operation.perform, { authData, inputData: { company: 'https://www.stripe.com/' } });
    expect(out).toEqual([{ id: 'stripe.com', key: 'stripe.com', name: 'Stripe' }]);
  });

  test('find company returns nothing for an unknown company', async () => {
    nock(API).get('/v1/companies/nope.example').reply(404, { error: 'not found' });
    const out = await appTester(App.searches.find_company.operation.perform, { authData, inputData: { company: 'nope.example' } });
    expect(out).toEqual([]);
  });

  test('tech stack flattens technologies into one result', async () => {
    nock(API)
      .get('/v1/companies/stripe.com/technologies')
      .reply(200, { company: { name: 'Stripe' }, num_technologies: 2, data: [{ technology: { name: 'Go' } }, { technology: { name: 'Ruby' } }] });
    const out = await appTester(App.searches.company_tech_stack.operation.perform, { authData, inputData: { company: 'stripe.com' } });
    expect(out[0].id).toBe('stripe.com');
    expect(out[0].technology_names).toBe('Go, Ruby');
  });

  test('companies using a technology', async () => {
    let sent;
    nock(API)
      .post('/v1/companies/search', (body) => {
        sent = body;
        return true;
      })
      .reply(200, { data: [{ id: 'c1', name: 'Acme' }] });
    const out = await appTester(App.searches.companies_using_technology.operation.perform, {
      authData,
      inputData: { technologies: 'snowflake, dbt', countries: 'us' },
    });
    expect(sent).toEqual({ company_technology_slug_or: ['snowflake', 'dbt'], company_country_code_or: ['US'], limit: 25 });
    expect(out[0].id).toBe('c1');
  });

  test('salary benchmark returns one result', async () => {
    nock(API).post('/v1/insights/salary/benchmark').reply(200, { occupation_label: 'Data engineers', count: 120, percentiles: { p50: 150000 } });
    const out = await appTester(App.searches.salary_benchmark.operation.perform, { authData, inputData: { title: 'data engineer', country: 'us' } });
    expect(out[0].id).toBe('data engineer|US|');
    expect(out[0].count).toBe(120);
  });
});

describe('actions', () => {
  test('scan a website returns detected technologies', async () => {
    nock(API).post('/v1/stack/scan', { domain: 'stripe.com' }).reply(200, { domain: 'stripe.com', detected: [{ name: 'React' }, { name: 'Cloudflare' }] });
    const out = await appTester(App.creates.scan_website.operation.perform, { authData, inputData: { domain: 'https://stripe.com/pricing' } });
    expect(out.technology_names).toBe('React, Cloudflare');
  });
});

describe('listing', () => {
  test('passes Zapier schema validation', () => {
    const schemaTools = require('zapier-platform-core/src/tools/schema');
    expect(schemaTools.validateApp(schemaTools.prepareApp(App))).toEqual([]);
  });
});
