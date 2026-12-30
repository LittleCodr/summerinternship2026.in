import { photo } from "@/lib/photos";

/** Says what the picture shows and who took it, right where it's used large. */
export default function PhotoCredit({ id }: { id: string }) {
  const p = photo(id);
  return (
    <p className="credit">
      {p.what}. Photo: <a href={p.page} target="_blank" rel="noopener">{p.by}</a>, {p.licUrl ? <a href={p.licUrl} target="_blank" rel="noopener license">{p.lic}</a> : p.lic}, cropped and tinted
    </p>
  );
}
