import type { Metadata } from "next";
import Legal from "@/components/Legal";
import { Thumb } from "@/components/ui/Photo";
import { PHOTOS } from "@/lib/photos";
import { pageMeta, SUPPORT_EMAIL } from "@/lib/site";
import s from "./page.module.css";

export const metadata: Metadata = pageMeta({ title: "Photo Credits | Winter Internships 2026", description: "Who took the photos of campuses, companies and cities on Winter Internships 2026, and the licence each one is shared under.", path: "/photo-credits", noindex: true });

export default function PhotoCredits() {
  return (
    <>
      <Legal title="Photo credits" updated="30 December 2026">
        <p>The campus, company and city photos here come from Wikimedia Commons, where the people below share their work under free licences. We cropped, resized and tinted them, and our versions of the share-alike photos are available under the same licences.</p>
        <p>When we have no photo of an organisation&apos;s own building, its listings show the city instead. A photo doesn&apos;t mean that the organisation or the photographer endorses this site. If a picture is wrong or you&apos;d like yours taken down, email <a className="link" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
        <p>The outlines on the India map come from the open <a className="link" href="https://github.com/datta07/INDIAN-SHAPEFILES" rel="noopener">INDIAN-SHAPEFILES</a> collection, copyright 2022 its author, shared under the MIT licence. We simplified them for the web, so don&apos;t use them for surveying or legal boundaries.</p>
      </Legal>
      <ul className={`wrap ${s.list}`}>
        {[...PHOTOS].sort((a, b) => a.what.localeCompare(b.what)).map((p) => (
          <li key={p.id}>
            <Thumb id={p.id} />
            <div>
              <b>{p.what}</b>
              <span>By {p.by}, {p.licUrl ? <a className="link" href={p.licUrl} rel="noopener license">{p.lic}</a> : p.lic}, <a className="link" href={p.page} rel="noopener">original</a></span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
