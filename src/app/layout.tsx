import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import FirebaseAnalytics from "@/components/FirebaseAnalytics";
import { UserExperienceProvider } from "@/components/UserExperienceProvider";
import ProfileModal from "@/components/ProfileModal";
import Script from "next/script";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://summerinternship2026.in"),
  title: "Winter Internships 2026 | Verified IIT, NIT & Corporate Opportunities",
  description:
    "The premier discovery engine for IIT, NIT, IIIT, PSU, and elite corporate internships for the 2026 cycle — curated, verified, and updated daily.",
  alternates: {
    canonical: "https://summerinternship2026.in",
  },
  openGraph: {
    title: "Winter Internships 2026 | Verified IIT, NIT & Corporate Opportunities",
    description:
      "Discover verified IIT, NIT, PSU, and corporate internships for the 2026 cycle.",
    url: "https://summerinternship2026.in",
    siteName: "Winter Internships 2026",
    type: "website",
    images: [{ url: "/images/winter-aurora.jpg", width: 1200, height: 675, alt: "Winter Internships 2026" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Winter Internships 2026 | Verified IIT, NIT & Corporate Opportunities",
    description: "Discover verified IIT, NIT, PSU, and corporate internships for the 2026 cycle.",
  },
  icons: {
    icon: "/logo.svg",
  },
  other: {
    "google-adsense-account": "ca-pub-4399385504426408",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Winter Internships 2026",
    url: "https://summerinternship2026.in",
    logo: "https://summerinternship2026.in/logo.svg",
    description:
      "Premier verified discovery engine for IIT, NIT, IIIT, PSU, government, and corporate internships in India.",
    sameAs: ["https://internshipshub.in"],
  };

  return (
    <html lang="en" className="scroll-smooth">
      <Script
        async
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4399385504426408"
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
      <body
        className={`${inter.variable} ${playfair.variable} font-sans selection:bg-[#102D55] selection:text-[#F8FBFF] antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <UserExperienceProvider>
          <FirebaseAnalytics />
          <Navbar />
          <ProfileModal />
          {children}
          <Footer />
        </UserExperienceProvider>
      </body>
    </html>
  );
}
