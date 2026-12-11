import { LiquidCopy } from "@/components/fx/Liquid";
import Link from "next/link";
import { Mark } from "@/components/ui/Mark";
import { company } from "@/content/company";
import { site, locations, whatsappHref } from "@/content/site";
import { FACTS } from "@/lib/answers";

const COLS = [
  {
    title: "What we build",
    links: [
      { href: "/enterprise-ai", label: "Enterprise AI & Agents" },
      { href: "/pharma", label: "Pharma & Regulatory AI" },
      { href: "/mennie", label: "MENNIE" },
      { href: "/photonics", label: "Photonics" },
      { href: "/sovereign-ai-data-centres", label: "Sovereign AI data centres" }
    ]
  },
  {
    title: "Who it is for",
    links: [
      { href: "/industries", label: "Industries" },
      { href: "/government", label: "Government" },
      { href: "/guides", label: "Guides" },
      { href: "/start-a-project", label: "Start a project" }
    ]
  },
  {
    title: "Company",
    links: [
      { href: "/company", label: "Company" },
      { href: "/careers", label: "Careers" },
      { href: "/contact", label: "Contact" },
      { href: "/trust", label: "Trust" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" }
    ]
  }
] as const;

export function Footer() {
  return (
    <footer className="footer wrap">
      <div className="footer__slab glass">
        <div className="footer__brand">
          <Link href="/" className="nav__brand" aria-label="Praverse Tech, home">
            <Mark size={34} />
            Praverse Tech
          </Link>
          <p>{company.tagline}</p>
          <p>{locations.line}</p>
          <a href={`mailto:${site.enquiryEmail}`} className="cta__mail">
            {site.enquiryEmail}
          </a>
          <LiquidCopy text={site.enquiryEmail} label="Copy address" />
        </div>
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2>{c.title}</h2>
            <ul>
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="footer__legal">
        <span>
          © {new Date().getFullYear()} {company.legalName}
          {FACTS.cin ? ` · CIN ${FACTS.cin}` : ""}
        </span>
        <span>
          <a href={company.linkedIn} rel="noopener">
            LinkedIn
          </a>
          {" · "}
          <a href={whatsappHref} rel="noopener">
            WhatsApp
          </a>
        </span>
      </div>
    </footer>
  );
}
