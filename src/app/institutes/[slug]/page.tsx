import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Landmark, BadgeCheck, ArrowUpRight, Calendar, Wallet } from "lucide-react";
import { getInstitutes } from "@/lib/internships";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getInstitutes().map((inst) => ({ slug: inst.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const institute = getInstitutes().find((i) => i.slug === slug);
  if (!institute) return { title: "Institute Not Found | Winter Internships 2026" };

  const title = `${institute.name} Internships 2026 | Verified Programs & Stipends`;
  const description = `Explore ${institute.count} verified internship and research fellowship opportunities at ${institute.name} (${institute.location}) for the 2026 cycle.`;

  return {
    title,
    description,
    alternates: { canonical: `https://summerinternship2026.in/institutes/${slug}` },
    openGraph: {
      title,
      description,
      url: `https://summerinternship2026.in/institutes/${slug}`,
      type: "website",
    },
  };
}

export default async function InstituteProfilePage({ params }: Props) {
  const { slug } = await params;
  const institute = getInstitutes().find((i) => i.slug === slug);

  if (!institute) {
    notFound();
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://summerinternship2026.in" },
      { "@type": "ListItem", position: 2, name: "Institutes", item: "https://summerinternship2026.in/institutes" },
      {
        "@type": "ListItem",
        position: 3,
        name: institute.name,
        item: `https://summerinternship2026.in/institutes/${slug}`,
      },
    ],
  };

  return (
    <main className="min-h-screen pt-28 pb-24 px-4 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="max-w-6xl mx-auto">
        <Link
          href="/institutes"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-frost text-xs font-semibold text-[#102D55] hover:border-[#3986D8] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> All Institutes
        </Link>

        <div className="bg-gradient-to-br from-[#09264B] to-[#102D55] text-white rounded-[32px] p-8 sm:p-10 mb-10 shadow-xl">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
              {institute.subType}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#19B889]">
              <BadgeCheck className="w-4 h-4" /> Verified Institute
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold mb-3">
            {institute.name}
          </h1>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#DCEBFA]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#3986D8]" /> {institute.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-[#3986D8]" /> {institute.count} Active Programs
            </span>
          </div>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#102D55] mb-6">
          Open Internships & Fellowships
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {institute.internships.map((intern) => (
            <div
              key={intern.id}
              className="glass-frost rounded-3xl p-6 flex flex-col justify-between hover:border-[#3986D8] transition-all"
            >
              <div>
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#102D55] text-white text-[10px] font-bold uppercase">
                    {intern.category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EDF5FF] text-[#3986D8] border border-[#DCEBFA] text-[10px] font-bold uppercase">
                    {intern.normalizedWorkMode}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#102D55] mb-2">{intern.title}</h3>
                <p className="text-xs text-[#7188A5] line-clamp-2 mb-4">
                  {intern.shortDescription}
                </p>

                <div className="space-y-1.5 text-xs text-[#102D55]/85 font-medium mb-5">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-3.5 h-3.5 text-[#19B889]" /> {intern.stipend}
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#3986D8]" /> Apply by {intern.deadline}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#DCEBFA] flex items-center justify-between gap-2">
                <Link
                  href={`/internships/${intern.id}`}
                  className="px-3.5 py-2 rounded-xl bg-[#EDF5FF] text-[#102D55] text-xs font-semibold hover:bg-[#DCEBFA]"
                >
                  View Details
                </Link>
                <a
                  href={intern.applyUrl || `https://internshipshub.in/internships/${intern.hubSlug || ""}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="frost-pill-btn px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1"
                >
                  Apply <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
