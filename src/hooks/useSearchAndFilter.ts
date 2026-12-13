"use client";

import { useState, useMemo } from "react";

export type ContentBlock = {
  title: string;
  content?: string;
  list?: string[];
};

export type Internship = {
  id: string;
  title: string;
  organization: string;
  category: string;
  location: string;
  duration?: string;
  stipend: string;
  deadline: string;
  workMode?: "Remote" | "Onsite" | "Hybrid" | string;
  tags: string[];
  hubSlug?: string;
  applyUrl?: string;
  datePosted?: string;
  updatedAt?: string;
  description?: string;
  contentBlocks?: ContentBlock[];
};

export function useSearchAndFilter(data: Internship[]) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const filteredData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.filter((item) => {
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        (item.tags || []).some((tag) => tag.toLowerCase().includes(q));

      let matchesFilter = false;
      if (activeFilter === "All") {
        matchesFilter = true;
      } else if (activeFilter === "Remote") {
        matchesFilter =
          item.workMode === "Remote" ||
          item.location.toLowerCase().includes("remote");
      } else if (activeFilter === "IIT") {
        matchesFilter =
          item.category === "IIT" ||
          item.organization.toUpperCase().startsWith("IIT ");
      } else if (activeFilter === "NIT") {
        matchesFilter =
          item.category === "NIT" ||
          item.organization.toUpperCase().startsWith("NIT ") ||
          item.organization.toUpperCase().includes("NIT ");
      } else if (activeFilter === "IIIT") {
        matchesFilter =
          item.category === "IIIT" ||
          item.organization.toUpperCase().startsWith("IIIT");
      } else if (activeFilter === "Govt") {
        matchesFilter =
          item.category.includes("Govt") || item.category === "Research";
      } else if (activeFilter === "Corporate") {
        matchesFilter =
          item.category === "Corporate" ||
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
          ].includes(item.category);
      } else {
        matchesFilter = item.category === activeFilter;
      }

      return matchesSearch && matchesFilter;
    });
  }, [data, searchQuery, activeFilter]);

  return {
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    filteredData,
  };
}
