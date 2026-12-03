import { hero } from "@/content/home.ts";
import { isPlaceholder } from "@/content/placeholder.ts";
import { site } from "@/content/site.ts";
import { HeaderNav } from "./HeaderNav.tsx";
import s from "./chrome.module.css";

export function SiteHeader() {
  const { nav } = site;
  const resume = hero.ctas.resume;
  return (
    <header className={s.header}>
      <nav className={`wrap ${s.nav}`} aria-label={nav.label}>
        <a href="#top" className={s.brand}>
          {nav.brand}
        </a>
        <div className={s.right}>
          <HeaderNav
            label={nav.label}
            links={nav.links}
            cta={nav.cta}
            resume={isPlaceholder(resume.href) ? null : resume}
            openMenu={nav.openMenu}
            closeMenu={nav.closeMenu}
          />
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
