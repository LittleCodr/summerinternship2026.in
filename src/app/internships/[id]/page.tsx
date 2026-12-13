import { Metadata } from "next";
import { AlertCircle } from "lucide-react";
import Link from "next/link";
import InternshipDetailContent from "@/components/InternshipDetailContent";
import { ALL_INTERNSHIPS, getRelatedInternships } from "@/lib/internships";

// Cloudflare Edge Runtime Fix
export const runtime = "edge";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const internship = ALL_INTERNSHIPS.find((i) => i.id === id);

  if (!internship) {
    return {
      title: "Internship Not Found | Winter Internships 2026",
    };
  }

  const title = `${internship.title} at ${internship.organization} | Winter Internships 2026`;
  const description = `Apply for ${internship.title} at ${internship.organization} (${internship.location}, ${internship.normalizedWorkMode}). Duration: ${internship.normalizedDuration}, Stipend: ${internship.stipend}. Deadline: ${internship.deadline}.`;

  const isValidDate = (d?: string) => Boolean(d && !isNaN(Date.parse(d)));

  return {
    title,
    description,
    alternates: {
      canonical: `https://summerinternship2026.in/internships/${id}`,
    },
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: isValidDate(internship.datePosted)
        ? new Date(internship.datePosted!).toISOString()
        : undefined,
      modifiedTime: isValidDate(internship.updatedAt)
        ? new Date(internship.updatedAt!).toISOString()
        : undefined,
      url: `https://summerinternship2026.in/internships/${id}`,
      siteName: "Winter Internships 2026",
      images: [
        {
          url: "/images/winter-aurora.jpg",
          width: 1200,
          height: 675,
          alt: `${internship.organization} Internship`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function InternshipDetailPage({ params }: Props) {
  const { id } = await params;
  const internship = ALL_INTERNSHIPS.find((i) => i.id === id);

  if (!internship) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#EDF5FF] px-6">
        <div className="text-center glass-frost rounded-3xl p-10 max-w-md">
          <AlertCircle className="w-14 h-14 text-[#3986D8] mx-auto mb-4" />
          <h1 className="font-serif text-2xl font-bold text-[#102D55] mb-2">
            Internship Not Found
          </h1>
          <p className="text-sm text-[#7188A5] mb-7">
            The opportunity you&apos;re looking for might have been moved or updated.
          </p>
          <Link
            href="/"
            className="frost-pill-btn px-7 py-3 rounded-full font-semibold inline-block text-sm"
          >
            Back to Discovery
          </Link>
        </div>
      </div>
    );
  }

  const related = getRelatedInternships(internship, 3);

  const fullDescription =
    internship.contentBlocks
      ?.map(
        (block) =>
          `${block.content ? `<p>${block.content}</p>` : ""}${
            block.list
              ? `<ul>${block.list.map((l) => `<li>${l}</li>`).join("")}</ul>`
              : ""
          }`
      )
      .join("") || `${internship.title} opportunity at ${internship.organization}`;

  const isValidDate = (d?: string) => Boolean(d && !isNaN(Date.parse(d)));

  const validThrough = isValidDate(internship.deadline)
    ? new Date(
        internship.deadline.includes("T")
          ? internship.deadline
          : `${internship.deadline}T23:59:59Z`
      ).toISOString()
    : undefined;

  const datePosted = isValidDate(internship.datePosted)
    ? new Date(internship.datePosted!).toISOString()
    : new Date().toISOString();

  // Google JobPosting Schema
  const jobSchema: Record<string, unknown> = {
    "@context": "https://schema.org/",
    "@type": "JobPosting",
    title: internship.title,
    description: fullDescription,
    datePosted,
    employmentType: "INTERN",
    hiringOrganization: {
      "@type": "Organization",
      name: internship.organization,
      sameAs:
        internship.applyUrl && internship.applyUrl !== "WAITING_FOR_URL"
          ? internship.applyUrl
          : "https://summerinternship2026.in",
      logo: "https://summerinternship2026.in/logo.svg",
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: internship.location,
        addressCountry: "IN",
      },
    },
  };

  if (validThrough) {
    jobSchema["validThrough"] = validThrough;
  }

  if (internship.normalizedWorkMode === "Remote") {
    jobSchema["jobLocationType"] = "TELECOMMUTE";
    jobSchema["applicantLocationRequirements"] = {
      "@type": "Country",
      name: "India",
    };
  }

  if (internship.stipendValue > 0 && internship.isPaid) {
    jobSchema["baseSalary"] = {
      "@type": "MonetaryAmount",
      currency: "INR",
      value: {
        "@type": "QuantitativeValue",
        value: internship.stipendValue,
        unitText: "MONTH",
      },
    };
  }

  if (internship.applyUrl && internship.applyUrl !== "WAITING_FOR_URL") {
    jobSchema["directApply"] = true;
  }

  // BreadcrumbList Schema
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://summerinternship2026.in",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: internship.organization,
        item: `https://summerinternship2026.in/${
          internship.isIIT || internship.isNIT || internship.isIIIT
            ? "institutes"
            : "companies"
        }/${internship.orgSlug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: internship.title,
        item: `https://summerinternship2026.in/internships/${internship.id}`,
      },
    ],
  };

  return (
    <>
      {!internship.isSearchLead && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jobSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <InternshipDetailContent internship={internship} related={related} />
    </>
  );
}
