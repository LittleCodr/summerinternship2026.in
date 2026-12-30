import CompanyWinter, { winterMeta } from "@/components/CompanyWinter";

export const metadata = winterMeta("zerodha");
export default function Page() {
  return <CompanyWinter k="zerodha" />;
}
