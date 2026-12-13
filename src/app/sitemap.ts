import { MetadataRoute } from "next";
import { ALL_INTERNSHIPS, getInstitutes, getCompanies } from "@/lib/internships";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://summerinternship2026.in";

  // Static & hub routes
  const staticRoutes = [
    "",
    "/institutes",
    "/companies",
    "/resources",
    "/saved",
    "/about",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/contact",
    "/accenture-winter-internships",
    "/zerodha-winter-internships",
    "/ather-energy-winter-internships",
    "/zoho-winter-internships",
    "/postman-winter-internships",
    "/skyroot-winter-internships",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? ("daily" as const) : ("weekly" as const),
    priority: route === "" ? 1.0 : 0.8,
  }));

  // Institute & Company directory profiles
  const instituteRoutes = getInstitutes().map((inst) => ({
    url: `${baseUrl}/institutes/${inst.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const companyRoutes = getCompanies().map((comp) => ({
    url: `${baseUrl}/companies/${comp.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  // Dynamic internship routes (deduplicated by ID)
  const uniqueInternships = Array.from(
    new Map(ALL_INTERNSHIPS.map((item) => [item.id, item])).values()
  );

  const internshipRoutes = uniqueInternships.map((internship) => {
    const hasValidUpdatedAt =
      internship.updatedAt && !isNaN(Date.parse(internship.updatedAt));
    return {
      url: `${baseUrl}/internships/${internship.id}`,
      lastModified: hasValidUpdatedAt
        ? new Date(internship.updatedAt!)
        : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    };
  });

  return [...staticRoutes, ...instituteRoutes, ...companyRoutes, ...internshipRoutes];
}
