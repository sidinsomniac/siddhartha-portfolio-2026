import { site } from "@/content/site.ts";
import { ButtonLink } from "@/components/ui/primitives.tsx";
import { NavLinks } from "./NavLinks.tsx";
import s from "./chrome.module.css";

export function SiteHeader() {
  const { nav } = site;
  return (
    <header className={s.header}>
      <nav className={`wrap ${s.nav}`} aria-label={nav.label}>
        <a href="#top" className={s.brand}>
          {nav.brand}
        </a>
        <div className={s.right}>
          <NavLinks links={nav.links} />
          <ButtonLink href={nav.cta.href} size="small">
            {nav.cta.label}
          </ButtonLink>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  const { footer } = site;
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.footerInner}`}>
        <span>{[footer.copyright, footer.built].join(" · ")}</span>
        <a href={footer.backToTop.href}>{footer.backToTop.label}</a>
      </div>
    </footer>
  );
}
