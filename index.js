const authentication = require('./authentication');
const newJobMatch = require('./triggers/new_job_match');
const newHiringCompany = require('./triggers/new_hiring_company');
const findJobs = require('./searches/find_jobs');
const findHiringCompanies = require('./searches/find_hiring_companies');
const findCompany = require('./searches/find_company');
const companyTechStack = require('./searches/company_tech_stack');
const companiesUsingTechnology = require('./searches/companies_using_technology');
const salaryBenchmark = require('./searches/salary_benchmark');
const scanWebsite = require('./creates/scan_website');

const addApiKey = (request, z, bundle) => {
  if (bundle.authData && bundle.authData.api_key) {
    request.headers = { ...request.headers, Authorization: `Bearer ${bundle.authData.api_key}` };
  }
  request.headers = { 'User-Agent': 'zapier-jobspipe/1.0', ...request.headers };
  return request;
};

const byKey = (items) => Object.fromEntries(items.map((item) => [item.key, item]));

module.exports = {
  version: require('./package.json').version,
  platformVersion: require('zapier-platform-core').version,
  authentication,
  flags: { cleanInputData: false },
  beforeRequest: [addApiKey],
  triggers: byKey([newJobMatch, newHiringCompany]),
  searches: byKey([findJobs, findHiringCompanies, findCompany, companyTechStack, companiesUsingTechnology, salaryBenchmark]),
  creates: byKey([scanWebsite]),
};
