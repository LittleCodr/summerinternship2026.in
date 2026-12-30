export const SITE_URL = "https://summerinternship2026.in";
export const SITE_NAME = "Winter Internships 2026";
export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Winter Internships 2026: find your winter internship before it melts",
};
export const SUPPORT_EMAIL = "support@summerinternship2026.in";

/** Serialises JSON-LD safely: a "<" in listing text must not be able to close the script tag. */
export function jsonLd(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

/** Page metadata with its own canonical. Never rely on inheriting one from the root layout. */
export function pageMeta({
  title,
  description,
  path,
  noindex,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  type?: "website" | "article";
}) {
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}${path === "/" ? "" : path}`, types: { "application/rss+xml": `${SITE_URL}/feed.xml` } },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${path === "/" ? "" : path}`,
      siteName: SITE_NAME,
      locale: "en_IN",
      type,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image" as const, title, description, images: [OG_IMAGE.url] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
