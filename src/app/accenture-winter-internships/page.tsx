import CompanyWinter, { winterMeta } from "@/components/CompanyWinter";

export const metadata = winterMeta("accenture");
export default function Page() {
  return <CompanyWinter k="accenture" />;
}
