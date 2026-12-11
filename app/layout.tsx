import type { Metadata } from "next";
import { Sora, Manrope, JetBrains_Mono } from "next/font/google";
import "./site.css";
import "./widgets.css";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Aurora } from "@/components/fx/Aurora";
import { Cursor } from "@/components/fx/Cursor";
import { Hud } from "@/components/fx/Hud";
import { whatsappHref } from "@/content/site";
import { company } from "@/content/company";
import { OrganizationJsonLd, SiteJsonLd } from "@/components/seo/JsonLd";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const jbmono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jbmono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(company.url),
  // Bing Webmaster Tools ownership (praversetech@gmail.com). Keep it, or Bing unverifies the site.
  verification: { other: { "msvalidate.01": "1974D4CB7A1845EBF645463DFA8DE683" } },
  title: {
    default: "Praverse Tech — Intelligence, engineered for industry.",
    template: "%s · Praverse Tech"
  },
  description: company.oneLiner,
  applicationName: company.name,
  authors: [{ name: company.name, url: company.url }],
  keywords: [
    "Praverse Tech",
    "enterprise AI India",
    "custom AI solutions India",
    "AI for any industry",
    "AI agents",
    "AI copilots",
    "document intelligence",
    "manufacturing AI",
    "AI for banking and finance",
    "retail AI",
    "pharma AI",
    "FDA 483 response AI",
    "CAPA",
    "healthcare AI",
    "MENNIE",
    "AI data centre interconnect",
    "800G transceivers India",
    "sovereign AI data centre India",
    "Vadodara AI company"
  ],
  category: "technology",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    url: company.url,
    siteName: company.name,
    title: "Praverse Tech — Intelligence, engineered for industry.",
    description: company.oneLiner,
    images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: "Praverse Tech" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "Praverse Tech — Intelligence, engineered for industry.",
    description: company.oneLiner,
    images: ["/og/home.jpg"]
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // Client scripts set attributes on <html> (scroll and motion state)
    // around hydration; that difference is intended, not a mismatch.
    <html
      lang="en"
      className={`${sora.variable} ${manrope.variable} ${jbmono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <OrganizationJsonLd />
        <SiteJsonLd />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Aurora />
        <Cursor />
        <Hud />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <a className="wa glass glass--thick" href={whatsappHref} rel="noopener" aria-label="Chat on WhatsApp">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.700-1.300.1-.2 0-.3 0-.5l-.800-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.200 5.200 5.200 0 0 0 1.100 2.700 11.800 11.800 0 0 0 4.500 4c1.700.7 2.300.8 3.100.6a2.700 2.700 0 0 0 1.800-1.200 2.200 2.200 0 0 0 .1-1.200c0-.1-.2-.2-.5-.3Z" />
          </svg>
        </a>
        {/*
          Cookieless Core Web Vitals from real visitors. Sets no cookies and
          builds no cross-site profile, so it needs no consent banner — the
          privacy page says exactly this.

          Only rendered on Vercel: its script is served from /_vercel/..., which
          exists nowhere else, so including it locally or on any other host just
          puts a 404 in everyone's console.
        */}
        {/*
          Both are gated on VERCEL so local and preview builds do not report,
          and so a self-hosted copy of this site ships with no measurement at
          all. Both are cookieless — see /privacy, which describes exactly
          this and has to stay true.
        */}
        {process.env.VERCEL ? <SpeedInsights /> : null}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
