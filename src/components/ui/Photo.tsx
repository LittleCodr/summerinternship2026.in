/* eslint-disable @next/next/no-img-element -- already resized WebP files; the image optimiser isn't available on Cloudflare Pages */
import s from "./Photo.module.css";

/**
 * A photo washed in the listing's own colour, so it fades into its plate instead of sitting on it.
 * On a card, the wash clears from the pointer outwards and the real colours come through.
 */
export default function Photo({ id, alt = "", wide, className = "" }: { id: string; alt?: string; wide?: boolean; className?: string }) {
  return (
    <span className={`${s.photo} ${wide ? s.wide : ""} ${className}`} data-photo="">
      {wide ? (
        <img src={`/photos/l/${id}.webp`} srcSet={`/photos/s/${id}.webp 640w, /photos/l/${id}.webp 1280w`} sizes="(max-width: 640px) 640px, 1280px" width={1280} height={720} alt={alt} fetchPriority="high" decoding="async" />
      ) : (
        <img src={`/photos/s/${id}.webp`} width={640} height={400} alt={alt} loading="lazy" decoding="async" />
      )}
      <i />
    </span>
  );
}

export function Thumb({ id }: { id: string }) {
  return <img className={s.thumb} src={`/photos/t/${id}.webp`} width={112} height={112} alt="" loading="lazy" decoding="async" />;
}
