import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import Overlays from "@/components/Overlays";
import Pages from "@/components/Pages";
import { HUBS, hubCount } from "@/lib/hubs";
import { jsonLd, SITE_NAME, SITE_URL } from "@/lib/site";

const anek = localFont({
  src: "../fonts/anek-latin.woff2",
  variable: "--font-anek",
  weight: "400 700",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
  adjustFontFallback: "Arial",
});

// No canonical here. A canonical in the root layout is inherited by every page that forgets its own,
// and tells Google those pages are copies of the homepage.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  applicationName: SITE_NAME,
  other: { "google-adsense-account": "ca-pub-4399385504426408" },
};

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#a3c3e8" }, { media: "(prefers-color-scheme: dark)", color: "#0b1a2b" }],
};

// Runs before first paint so night mode never flashes white
const theme = `try{var t=localStorage.getItem("theme")}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light")`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const hubs = HUBS.filter((h) => h.group === "type" || h.group === "field").map((h) => ({
    slug: h.slug, group: h.group, count: hubCount(h),
    name: h.h1.replace(/ internships$/i, "").replace("AI and machine learning", "AI and ML").replace("Data science and analytics", "Data science").replace("Finance, product and operations", "Business").replace("Design, marketing and media", "Design and media").replace("Government and PSU", "Government"),
  }));
  return (
    <html lang="en-IN" className={anek.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body>
        <a href="#main" className="sr">Skip to content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org", "@type": "Organization", "@id": `${SITE_URL}/#org`,
          name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/apple-icon.png`, sameAs: ["https://internshipshub.in"],
        })} />
        <Nav hubs={hubs} />
        {children}
        <Footer />
        <Overlays />
        <Pages />
        <Script src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4399385504426408" crossOrigin="anonymous" strategy="lazyOnload" />
      </body>
    </html>
  );
}
