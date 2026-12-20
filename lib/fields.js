const { list, upperList, compact } = require('./api');

const jobFilterFields = [
  { key: 'job_titles', label: 'Job Titles', helpText: 'Comma-separated. Matches postings whose title contains any of them, e.g. `account executive, sdr`.' },
  { key: 'keywords', label: 'Description Keywords', helpText: 'Comma-separated words or phrases that must appear in the posting description, e.g. `salesforce, outbound`.' },
  { key: 'countries', label: 'Countries', helpText: 'Comma-separated two-letter country codes, e.g. `US, CA`.' },
  { key: 'cities', label: 'Cities', helpText: 'Comma-separated city names, e.g. `Austin, Toronto`.' },
  {
    key: 'remote',
    label: 'Remote',
    choices: { any: 'Any', remote: 'Remote only', onsite: 'Exclude remote' },
    default: 'any',
  },
  { key: 'company_domains', label: 'Company Domains', helpText: 'Comma-separated company websites to watch, e.g. `stripe.com, notion.so`. Leave empty for every company.' },
  { key: 'technologies', label: 'Technologies', helpText: 'Comma-separated technology slugs the hiring company uses, e.g. `snowflake, hubspot`.' },
  {
    key: 'seniority',
    label: 'Seniority',
    list: true,
    choices: { entry: 'Entry', mid: 'Mid', senior: 'Senior', lead: 'Lead or staff', exec: 'Executive' },
  },
  { key: 'min_employees', label: 'Minimum Company Size', type: 'integer', helpText: 'Smallest company headcount to include.' },
  { key: 'max_employees', label: 'Maximum Company Size', type: 'integer', helpText: 'Largest company headcount to include.' },
];

const remoteValue = (value) => (value === 'remote' ? true : value === 'onsite' ? false : undefined);

const toFilters = (input = {}) =>
  compact({
    job_title_or: list(input.job_titles),
    description_or: list(input.keywords),
    job_country_code_or: upperList(input.countries),
    city_or: list(input.cities),
    remote: remoteValue(input.remote),
    company_domain_or: list(input.company_domains),
    company_technology_slug_or: list(input.technologies).map((s) => s.toLowerCase()),
    job_seniority_or: Array.isArray(input.seniority) ? input.seniority : list(input.seniority),
    min_employee_count: input.min_employees ? Number(input.min_employees) : undefined,
    max_employee_count: input.max_employees ? Number(input.max_employees) : undefined,
  });

module.exports = { jobFilterFields, toFilters };
