import Link from "next/link";
import { Mark } from "@/components/ui/Mark";
import { DevModeSwitch } from "@/components/fx/DevMode";

const LINKS = [
  { href: "/enterprise-ai", label: "Enterprise AI" },
  { href: "/pharma", label: "Pharma" },
  { href: "/mennie", label: "MENNIE" },
  { href: "/photonics", label: "Photonics" },
  { href: "/industries", label: "Industries" },
  { href: "/company", label: "Company" }
] as const;

/** A floating bar of glass. On small screens the links fold into a sheet. */
export function Nav() {
  return (
    <header className="nav">
      <div className="nav__bar glass glass--thick">
        <Link href="/" className="nav__brand" aria-label="Praverse Tech, home">
          <Mark size={30} />
          Praverse
        </Link>
        <nav className="nav__links" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        <DevModeSwitch />
        <Link href="/start-a-project" className="btn btn--solid nav__cta">
          Start a project
        </Link>
        <details className="nav__menu">
          <summary aria-label="Menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 8h16M4 16h16" />
            </svg>
          </summary>
          <nav className="nav__sheet glass glass--thick" aria-label="Main, mobile">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
            <Link href="/contact">Contact</Link>
            <Link href="/start-a-project" className="btn btn--solid" style={{ marginTop: 8 }}>
              Start a project
            </Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
