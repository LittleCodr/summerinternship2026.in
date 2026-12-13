export type ResourceArticle = {
  slug: string;
  category:
    | "Resume Preparation"
    | "Interview Preparation"
    | "Application Guides"
    | "Technical Preparation"
    | "Career Advice";
  title: string;
  summary: string;
  readTime: string;
  highlights: string[];
  sections: { heading: string; body: string }[];
};

export const RESOURCE_ARTICLES: ResourceArticle[] = [
  {
    slug: "ats-resume-blueprint-2026",
    category: "Resume Preparation",
    title: "The 1-Page Engineering & Research Resume Blueprint (2026)",
    summary:
      "How to structure GPA, course projects, GitHub links, and measurable impact to clear IIT, PSU, and Tier-1 ATS filters.",
    readTime: "6 min read",
    highlights: [
      "Single-column LaTeX / clean layout for automated ATS parsing",
      "Action-verb + metric bullets (latency reduced, accuracy gained)",
      "Separate project emphasis for Research Labs vs Product Companies",
    ],
    sections: [
      {
        heading: "1. Why Single-Column Beats Two-Column",
        body: "Automated Applicant Tracking Systems (Workday, Greenhouse, Lever) frequently scramble two-column tables and sidebars. Keep Education, Experience, Projects, and Technical Skills in one crisp vertical flow with standard headings.",
      },
      {
        heading: "2. Quantifying Academic & Side Projects",
        body: "Replace vague bullets like 'Built an e-commerce app' with measurable engineering facts: 'Architected a Next.js + PostgreSQL storefront handling 1,200 req/min with Redis caching, reducing p95 latency by 42%.'",
      },
      {
        heading: "3. Tailoring for IIT/NIT Research vs Corporate",
        body: "For IIT/IISc/CSIR applications, highlight coursework, GPA, publications, MATLAB/Python simulations, and lab tools at the top. For corporate SDE/Data roles, lead with production GitHub repos, internships, and competitive programming ratings.",
      },
    ],
  },
  {
    slug: "cold-emailing-iit-nit-professors",
    category: "Application Guides",
    title: "Cold-Emailing IIT, NIT & IISER Professors: Proven Outreach Guide",
    summary:
      "Step-by-step framework for reading faculty papers, writing concise 180-word emails, and attaching a tailored Statement of Purpose.",
    readTime: "7 min read",
    highlights: [
      "Subject line formulas that get opened by busy faculty",
      "How to reference a professor's recent IEEE/ACM paper authentically",
      "Timing windows for Winter (Oct–Dec) and Summer (Jan–Mar) intakes",
    ],
    sections: [
      {
        heading: "1. Read Before Writing",
        body: "Visit the department faculty directory at IIT Bombay, IIT Delhi, or IISc and pick 2–3 professors whose recent papers align with your coursework. Skim their latest abstract and mention a concrete question or extension idea.",
      },
      {
        heading: "2. The 3-Paragraph Email Structure",
        body: "Paragraph 1: Who you are (Year, Branch, Institute, CGPA) and exact internship window. Paragraph 2: Why their specific lab/paper excites you and one relevant project you built. Paragraph 3: Polite ask with a 1-page PDF resume link (avoid heavy attachments).",
      },
      {
        heading: "3. Follow-Up Etiquette",
        body: "Send emails Tuesday–Thursday mornings between 9:00 AM and 11:00 AM IST. If there is no reply after 7 days, send one polite bump thread.",
      },
    ],
  },
  {
    slug: "noc-and-psu-ministry-documentation",
    category: "Application Guides",
    title: "PSU, Ministry & Research Lab Application Checklist (NOC & Police Verification)",
    summary:
      "Everything required to apply seamlessly for IOCL, ONGC, NPCIL, DEA, CERT-In, DRDO, and BARC student training schemes.",
    readTime: "5 min read",
    highlights: [
      "Standard Training & Placement Officer (TPO) NOC letter template",
      "Mandatory marksheet attestation & bonafide certificate rules",
      "Security clearance timelines for refineries and defense labs",
    ],
    sections: [
      {
        heading: "1. Securing Your College NOC Early",
        body: "Central PSUs (IOCL, ONGC, HPCL, POWERGRID) and Ministries (DEA, CCI, CERT-In) reject applications missing a signed No Objection Certificate on official college letterhead. Request your TPO/Dean signature at least 2 weeks before the deadline.",
      },
      {
        heading: "2. Statement of Purpose (SOP) for Ministries",
        body: "Apex ministries like DEA (Ministry of Finance) and NITI Aayog score candidates heavily on a 400–500 word SOP. Focus on a concrete policy area (e.g., Digital Public Infrastructure, Green Hydrogen, or MSME credit) backed by data.",
      },
    ],
  },
  {
    slug: "sde-and-ml-interview-roadmap-2026",
    category: "Interview Preparation",
    title: "SDE, AI/ML & Quant Technical Interview Roadmap for 2026 Internships",
    summary:
      "Core Data Structures, System Design fundamentals, ML math, and behavioral frameworks expected by Google, Microsoft, Krutrim, and Groww.",
    readTime: "8 min read",
    highlights: [
      "High-yield DSA patterns: Graphs, DP, Sliding Window, Binary Search on Answer",
      "ML fundamentals: Transformers, Attention, Bias-Variance, PyTorch debugging",
      "STAR behavioral storytelling for HR & culture rounds",
    ],
    sections: [
      {
        heading: "1. Online Assessments & DSA Patterns",
        body: "Focus on medium-hard problems covering Trees, Graph traversals (BFS/DFS/Dijkstra), Dynamic Programming, and Monotonic Stacks. Practice explaining time and space complexity aloud while writing clean, edge-case-safe code.",
      },
      {
        heading: "2. System Design & Backend Readiness",
        body: "Startups like Groww, Zerodha, and Postman expect interns to understand REST vs gRPC, database indexing, caching (Redis), message queues (Kafka), and idempotency keys.",
      },
    ],
  },
  {
    slug: "github-portfolio-and-open-source",
    category: "Technical Preparation",
    title: "Building High-Signal GitHub Projects & Cracking Open Source Fellowships",
    summary:
      "How to turn weekend code into production-grade repositories that stand out for LFX, Outreachy, MLH, and AI startups.",
    readTime: "6 min read",
    highlights: [
      "Writing architecture diagrams, benchmarks, and live demos in READMEs",
      "Contributing meaningful PRs to Kubernetes, Linux Kernel, or Hugging Face",
      "Testing, CI workflows, and clean commit hygiene",
    ],
    sections: [
      {
        heading: "1. Show Architecture & Benchmarks",
        body: "Recruiters spend 30 seconds on a repo. Add a clear architecture diagram, live deployment link, setup instructions, and real performance benchmarks.",
      },
      {
        heading: "2. First Open Source Contributions",
        body: "Start with 'good first issue' tags on active CNCF, Mozilla, or Python ecosystem repos. Document bug reproductions clearly and include unit tests with every Pull Request.",
      },
    ],
  },
  {
    slug: "choosing-between-research-and-corporate",
    category: "Career Advice",
    title: "IIT Research vs Corporate Internship: Choosing the Right 2026 Path",
    summary:
      "Compare Pre-Placement Offers (PPOs), MS/PhD Letters of Recommendation, stipends, and long-term career leverage.",
    readTime: "5 min read",
    highlights: [
      "When an IIT/IISc/JNCASR fellowship beats a corporate stipend",
      "Maximizing Pre-Placement Offer (PPO) conversion during corporate sprints",
      "Balancing winter 6-week sprints with summer 10-week internships",
    ],
    sections: [
      {
        heading: "1. Optimizing for Your Post-Graduation Goal",
        body: "If you target an MS/PhD abroad or GATE/research careers, a recommendation letter and co-authored paper from IISc, IIT Bombay, or JNCASR carries immense weight. If your goal is an immediate high-package software or quant role, prioritize corporate sprints with strong PPO conversion rates.",
      },
    ],
  },
];
