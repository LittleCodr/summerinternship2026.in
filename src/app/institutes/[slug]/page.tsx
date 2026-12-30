import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OrgPage, { orgMeta } from "@/components/OrgPage";
import { getInstitutes } from "@/lib/internships";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getInstitutes().map((o) => ({ slug: o.slug }));
const find = (slug: string) => getInstitutes().find((o) => o.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const o = find((await params).slug);
  return o ? orgMeta(o, "institutes") : {};
}

export default async function Page({ params }: Props) {
  const o = find((await params).slug);
  if (!o) notFound();
  return <OrgPage o={o} dir="institutes" />;
}
