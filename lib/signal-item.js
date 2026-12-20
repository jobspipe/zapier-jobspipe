const excerpt = (text, max) => {
  if (!text) return null;
  const flat = String(text).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return flat ? flat.slice(0, max) : null;
};

const toSignalItem = (job) => {
  const company = job.company_object || {};
  const intel = company.intelligence || {};
  return {
    id: String(job.id),
    job_title: job.job_title ?? null,
    company: job.company ?? null,
    company_domain: job.company_domain ?? null,
    final_url: job.final_url ?? null,
    url: job.url ?? job.source_url ?? null,
    discovered_at: job.discovered_at ?? null,
    seniority: job.seniority ?? null,
    location: job.short_location ?? null,
    country_code: job.country_code ?? null,
    sources: (job.sources || []).map((s) => s.provider).filter(Boolean),
    work_arrangement: job.work_arrangement ?? null,
    remote: job.remote ?? null,
    date_posted: job.date_posted ?? null,
    skills: (job.technology_slugs || []).slice(0, 12),
    industry: job.isic_division_label ?? job.isic_division ?? null,
    employer_type: job.employer_type ?? null,
    employee_count: company.employee_count ?? null,
    company_description: excerpt(company.description, 240),
    description_excerpt: excerpt(job.description, 400),
    company_industry: intel.industry ?? null,
    company_headcount: intel.headcount ?? null,
    headcount_low: intel.headcount_low ?? null,
    headcount_high: intel.headcount_high ?? null,
    revenue_usd: intel.revenue_usd ?? null,
    revenue_low_usd: intel.revenue_low_usd ?? null,
    revenue_high_usd: intel.revenue_high_usd ?? null,
  };
};

const companyIdOf = (item) => String(item.company_domain || item.company || item.id);

module.exports = { toSignalItem, companyIdOf };
