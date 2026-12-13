import rawInternships from "@/data/internships.json";

export type ContentBlock = {
  title: string;
  content?: string;
  list?: string[];
};

export type RawInternship = {
  id: string;
  title: string;
  organization: string;
  category: string;
  location: string;
  duration?: string;
  stipend: string;
  deadline: string;
  workMode?: string;
  type?: string;
  tags: string[];
  hubSlug?: string;
  applyUrl?: string;
  datePosted?: string;
  updatedAt?: string;
  opportunityType?: string;
  description?: string;
  contentBlocks?: ContentBlock[];
};

export type NormalizedWorkMode = "Remote" | "Hybrid" | "On-site";

export type EnrichedInternship = RawInternship & {
  normalizedWorkMode: NormalizedWorkMode;
  normalizedDuration: string;
  durationBucket: "4-8 Weeks" | "2-3 Months" | "3-6 Months" | "6+ Months";
  stipendValue: number;
  isPaid: boolean;
  domain: string;
  eligibility: "Undergraduate" | "Postgraduate" | "All / Open";
  shortDescription: string;
  isWinter: boolean;
  isResearch: boolean;
  isIIT: boolean;
  isNIT: boolean;
  isIIIT: boolean;
  isGovt: boolean;
  isCorporate: boolean;
  isSearchLead: boolean;
  orgSlug: string;
};

export function slugifyOrg(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function inferWorkMode(item: RawInternship): NormalizedWorkMode {
  const raw = `${item.workMode || ""} ${item.type || ""} ${item.location || ""}`.toLowerCase();
  if (raw.includes("hybrid")) return "Hybrid";
  if (raw.includes("remote") || raw.includes("virtual")) return "Remote";
  return "On-site";
}

function parseStipendValue(stipend: string): number {
  if (!stipend) return 0;
  const lower = stipend.toLowerCase();
  if (
    lower.includes("unpaid") ||
    lower.includes("self-funded") ||
    lower.includes("certificate") ||
    lower.includes("certification")
  ) {
    // Check if there is also an explicit numeric rupee figure
    const explicit = stipend.match(/(?:₹|inr|rs\.?)\s*(\d[\d,]*)/i);
    if (!explicit) return 0;
  }
  const matches = stipend.match(/(\d[\d,]*)/g);
  if (!matches) return 0;
  const nums = matches
    .map((m) => parseInt(m.replace(/,/g, ""), 10))
    .filter((n) => !isNaN(n) && n >= 1000);
  if (nums.length === 0) return 0;
  return Math.max(...nums);
}

function inferIsPaid(stipend: string, stipendValue: number): boolean {
  if (stipendValue > 0) return true;
  const lower = (stipend || "").toLowerCase();
  if (lower.includes("unpaid") || lower.includes("self-funded")) return false;
  return (
    lower.includes("paid") ||
    lower.includes("stipend") ||
    lower.includes("grant") ||
    lower.includes("honorarium") ||
    lower.includes("fellowship") ||
    lower.includes("industry standard") ||
    lower.includes("competitive") ||
    lower.includes("available") ||
    lower.includes("provided") ||
    lower.includes("rewards")
  );
}

function inferDurationBucket(duration?: string): EnrichedInternship["durationBucket"] {
  const d = (duration || "").toLowerCase();
  if (d.includes("6 month") || d.includes("1 year") || d.includes("4-6")) {
    return d.includes("6-") || d.includes("1 year") ? "6+ Months" : "3-6 Months";
  }
  if (d.includes("3-6") || d.includes("3 - 6") || d.includes("4-6") || d.includes("16 week")) {
    return "3-6 Months";
  }
  if (d.includes("2 month") || d.includes("2-3") || d.includes("2 - 3") || d.includes("8-12") || d.includes("10-12") || d.includes("12 week") || d.includes("13 week") || d.includes("3 month")) {
    return "2-3 Months";
  }
  return "4-8 Weeks";
}

function inferDomain(item: RawInternship): string {
  const text = `${item.title} ${item.category} ${(item.tags || []).join(" ")}`.toLowerCase();
  if (/(\bai\b|\bml\b|ai\/ml|ai & machine learning|machine learning|deep learning|llm|nlp|computer vision|genai)/.test(text)) {
    return "AI/ML";
  }
  if (/(data science|data analyst|analytics|data engineer|big data)/.test(text)) {
    return "Data Science";
  }
  if (/(software|developer|frontend|backend|full stack|devops|cloud|cyber|sde|web|mobile|api|\bqa\b|\berp\b|python|react)/.test(text)) {
    return "Software & Web";
  }
  if (/(hardware|embedded|vlsi|fpga|robotics|aerospace|mechanical|electrical|chemical|refinery|\bev\b|drone|satellite|nuclear)/.test(text)) {
    return "Hardware & Core";
  }
  if (/(finance|accounting|consulting|actuarial|fintech|trading|economics|business|management|product|sales|partnerships|human resources|\bhr\b|talent acquisition|client relationship|operations|e-commerce|ecommerce|hospitality)/.test(text)) {
    return "Finance & Product";
  }
  if (/(design|ui\/ux|\bux\b|fashion|jewellery|marketing|\bseo\b|social media|content|copywriting|video|communications|public relations|brand|influencer|media)/.test(text)) {
    return "Design, Marketing & Media";
  }
  if (/(policy|law|legal|govt|ministry|governance|regulatory)/.test(text)) {
    return "Policy & Govt";
  }
  return "Research & Science";
}

function inferEligibility(item: RawInternship): EnrichedInternship["eligibility"] {
  const text = `${item.title} ${JSON.stringify(item.contentBlocks || [])}`.toLowerCase();
  const hasPG = /(m\.tech|m\.sc|mba|ph\.d|postgraduate|master)/.test(text);
  const hasUG = /(b\.tech|b\.e\.|undergraduate|b\.sc|2nd|3rd year)/.test(text);
  if (hasPG && !hasUG) return "Postgraduate";
  if (hasUG && !hasPG) return "Undergraduate";
  return "All / Open";
}

function inferShortDescription(item: RawInternship): string {
  if (item.description && item.description.trim().length > 0) {
    return item.description.trim();
  }
  const firstContent = item.contentBlocks?.find((b) => b.content && b.content.trim().length > 0)?.content;
  if (firstContent) {
    const clean = firstContent.replace(/\s+/g, " ").trim();
    return clean.length > 140 ? `${clean.slice(0, 137)}...` : clean;
  }
  return `Verified ${item.category} internship opportunity at ${item.organization} (${item.location}) for the 2026 cycle.`;
}

const rawList = rawInternships as RawInternship[];

export const ALL_INTERNSHIPS: EnrichedInternship[] = rawList.map((item) => {
  const orgUpper = item.organization.toUpperCase();
  const isIIT =
    item.category === "IIT" ||
    orgUpper.startsWith("IIT ") ||
    orgUpper.includes("IISC") ||
    orgUpper.includes("IIST");
  const isNIT =
    item.category === "NIT" ||
    /\bNIT\b/.test(orgUpper) ||
    orgUpper.includes("MANIT") ||
    orgUpper.includes("MNNIT") ||
    orgUpper.includes("MNIT") ||
    orgUpper.includes("SVNIT") ||
    orgUpper.includes("VNIT");
  const isIIIT = item.category === "IIIT" || orgUpper.startsWith("IIIT");
  const isGovt = item.category.includes("Govt");
  const isCorporate =
    !isIIT &&
    !isNIT &&
    !isIIIT &&
    !isGovt &&
    (item.category === "Corporate" ||
      [
        "Software",
        "Hardware",
        "Data",
        "Data Science",
        "Product",
        "Operations",
        "Design",
        "Marketing",
        "Management",
        "Finance",
        "Media",
        "Healthcare",
        "Engineering",
      ].includes(item.category));

  const normalizedWorkMode = inferWorkMode(item);
  const stipendValue = parseStipendValue(item.stipend);
  const isPaid = inferIsPaid(item.stipend, stipendValue);

  return {
    ...item,
    normalizedWorkMode,
    normalizedDuration: item.duration || "6 - 8 Weeks",
    durationBucket: inferDurationBucket(item.duration),
    stipendValue,
    isPaid,
    domain: inferDomain(item),
    eligibility: inferEligibility(item),
    shortDescription: inferShortDescription(item),
    isWinter:
      /winter/i.test(item.id) ||
      /winter/i.test(item.title) ||
      (item.tags || []).some((t) => /winter/i.test(t)),
    isResearch:
      /research/i.test(item.category) ||
      /research/i.test(item.title) ||
      (item.tags || []).some((t) => /research/i.test(t)),
    isIIT,
    isNIT,
    isIIIT,
    isGovt,
    isCorporate,
    isSearchLead:
      Boolean(item.opportunityType && /search lead/i.test(item.opportunityType)) ||
      /multiple local employers/i.test(item.organization),
    orgSlug: slugifyOrg(item.organization),
  };
});

export function getPlatformStats() {
  const orgs = new Set(ALL_INTERNSHIPS.map((i) => i.organization.trim()));
  return {
    total: ALL_INTERNSHIPS.length,
    uniqueOrganizations: orgs.size,
    iit: ALL_INTERNSHIPS.filter((i) => i.isIIT).length,
    nit: ALL_INTERNSHIPS.filter((i) => i.isNIT).length,
    iiit: ALL_INTERNSHIPS.filter((i) => i.isIIIT).length,
    corporate: ALL_INTERNSHIPS.filter((i) => i.isCorporate).length,
    remote: ALL_INTERNSHIPS.filter((i) => i.normalizedWorkMode === "Remote").length,
    govt: ALL_INTERNSHIPS.filter((i) => i.isGovt).length,
    research: ALL_INTERNSHIPS.filter((i) => i.isResearch).length,
    winter: ALL_INTERNSHIPS.filter((i) => i.isWinter).length,
  };
}

export type OrganizationSummary = {
  slug: string;
  name: string;
  kind: "institute" | "company";
  subType: string;
  location: string;
  count: number;
  categories: string[];
  internships: EnrichedInternship[];
};

const ACADEMIC_KEYWORDS = [
  "IIT ",
  "NIT ",
  "IIIT",
  "IISc",
  "IISER",
  "BITS Pilani",
  "ISI Kolkata",
  "TIFR",
  "IACS",
  "IMSc",
  "IIST",
  "MANIT",
  "MNNIT",
  "MNIT",
  "SVNIT",
  "VNIT",
  "NIPER",
  "PGIMER",
  "IBAB",
  "NCBS",
  "SINP",
  "JNCASR",
  "IUCAA",
  "RRCAT",
  "IGCAR",
  "PRL",
  "CDFD",
  "CSIR",
  "DRDO",
  "BARC",
  "ISRO",
  "C-DAC",
  "WII",
];

function isInstituteOrg(org: string, items: EnrichedInternship[]): boolean {
  if (ACADEMIC_KEYWORDS.some((kw) => org.toUpperCase().includes(kw.toUpperCase()))) {
    return true;
  }
  return items.some((i) => i.isIIT || i.isNIT || i.isIIIT);
}

export function getAllOrganizations(): OrganizationSummary[] {
  const map = new Map<string, EnrichedInternship[]>();
  for (const item of ALL_INTERNSHIPS) {
    const key = item.organization.trim();
    const list = map.get(key) || [];
    list.push(item);
    map.set(key, list);
  }

  const summaries: OrganizationSummary[] = [];
  for (const [name, items] of map.entries()) {
    const inst = isInstituteOrg(name, items);
    let subType = "Enterprise & Tech";
    if (inst) {
      if (items.some((i) => i.isIIT)) subType = "IIT / Premier Institute";
      else if (items.some((i) => i.isNIT)) subType = "NIT";
      else if (items.some((i) => i.isIIIT)) subType = "IIIT";
      else subType = "National Research Lab";
    } else if (items.every((i) => i.isSearchLead)) {
      subType = "Regional Employer Hub";
    } else if (items.some((i) => i.isGovt)) {
      subType = "Ministry / PSU / Govt";
    }

    summaries.push({
      slug: slugifyOrg(name),
      name,
      kind: inst ? "institute" : "company",
      subType,
      location: items[0].location,
      count: items.length,
      categories: Array.from(new Set(items.map((i) => i.category))),
      internships: items,
    });
  }

  return summaries.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function getInstitutes(): OrganizationSummary[] {
  return getAllOrganizations().filter((o) => o.kind === "institute");
}

export function getCompanies(): OrganizationSummary[] {
  return getAllOrganizations().filter((o) => o.kind === "company");
}

export function getRelatedInternships(
  current: EnrichedInternship,
  limit = 3
): EnrichedInternship[] {
  return ALL_INTERNSHIPS.filter(
    (i) =>
      i.id !== current.id &&
      (i.organization === current.organization ||
        i.category === current.category ||
        i.domain === current.domain)
  )
    .sort((a, b) => {
      const aScore =
        (a.organization === current.organization ? 3 : 0) +
        (a.category === current.category ? 2 : 0) +
        (a.domain === current.domain ? 1 : 0);
      const bScore =
        (b.organization === current.organization ? 3 : 0) +
        (b.category === current.category ? 2 : 0) +
        (b.domain === current.domain ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, limit);
}
