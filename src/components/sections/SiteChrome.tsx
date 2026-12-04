import { hero } from "@/content/home.ts";
import { isPlaceholder } from "@/content/placeholder.ts";
import { site } from "@/content/site.ts";
import { HeaderNav } from "./HeaderNav.tsx";
import s from "./chrome.module.css";

/** On pages other than home, in-page links point back to the home page's sections. */
const toHome = (l: { label: string; href: string }) => ({ ...l, href: l.href.startsWith("#") ? `/${l.href}` : l.href });

export function SiteHeader({ onHome = true }: { onHome?: boolean }) {
  const { nav } = site;
  const resume = hero.ctas.resume;
  const fix = onHome ? <T,>(l: T) => l : toHome;
  return (
    <header className={s.header}>
      <nav className={`wrap ${s.nav}`} aria-label={nav.label}>
        <a href={onHome ? "#top" : "/"} className={s.brand}>
          {nav.brand}
        </a>
        <div className={s.right}>
          <HeaderNav
            label={nav.label}
            links={nav.links.map(fix)}
            cta={fix(nav.cta)}
            resume={isPlaceholder(resume.href) ? null : resume}
            openMenu={nav.openMenu}
            closeMenu={nav.closeMenu}
          />
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter({ onPrivacy = false }: { onPrivacy?: boolean }) {
  const { footer } = site;
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.footerInner}`}>
        <span>{[footer.copyright, footer.built].join(" · ")}</span>
        <span className={s.footerLinks}>
          <a href={footer.privacy.href} aria-current={onPrivacy ? "page" : undefined}>
            {footer.privacy.label}
          </a>
          <a href={footer.backToTop.href}>{footer.backToTop.label}</a>
        </span>
      </div>
    </footer>
  );
}
