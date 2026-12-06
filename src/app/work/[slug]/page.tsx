import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Diagram } from "@/components/case/Diagram.tsx";
import { Gallery } from "@/components/case/Gallery.tsx";
import s from "@/components/case/case.module.css";
import { SiteFooter, SiteHeader } from "@/components/sections/SiteChrome.tsx";
import { Icon } from "@/components/ui/Icon.tsx";
import { RichText } from "@/components/ui/RichText.tsx";
import { ButtonLink, Chips, cx, Kicker, MediaFrame, ui } from "@/components/ui/primitives.tsx";
import { type Case, caseChrome, cases } from "@/content/cases/index.ts";
import { work } from "@/content/home.ts";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

// A static export needs at least one path. While every page is still a draft, the production
// build emits a single not-found page in place of the route.
const NONE = "_";

export function generateStaticParams() {
  return cases.length ? cases.map((c) => ({ slug: c.slug })) : [{ slug: NONE }];
}

const find = async (params: Params["params"]) => {
  const { slug } = await params;
  const index = cases.findIndex((c) => c.slug === slug);
  if (index === -1) notFound();
  return { c: cases[index]!, index };
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { c } = await find(params);
  return { title: c.meta.title, description: c.meta.description };
}

function Block({ block, id }: { block: Case["blocks"][number]; id: string }) {
  const heading = (
    <h2 id={id} className={s.h2}>
      {block.heading}
    </h2>
  );
  switch (block.kind) {
    case "metrics":
      return (
        <section className={s.block} aria-labelledby={id}>
          {heading}
          <dl className={s.metrics}>
            {block.items.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      );
    case "bullets":
      return (
        <section className={s.block} aria-labelledby={id}>
          {heading}
          {block.lede && <p className={s.prose}>{block.lede}</p>}
          <ul className={s.bullets}>
            {block.items.map((b) => (
              <li key={b}>
                <RichText text={b} />
              </li>
            ))}
          </ul>
        </section>
      );
    case "prose":
      return (
        <section className={s.block} aria-labelledby={id}>
          {heading}
          {block.paragraphs.map((p) => (
            <p key={p} className={s.prose}>
              <RichText text={p} />
            </p>
          ))}
        </section>
      );
    case "flow":
      return (
        <section className={s.block} aria-labelledby={id}>
          {heading}
          <ol className={s.flow}>
            {block.steps.map((step) => (
              <li key={step.title}>
                <h3 className={s.h3}>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      );
    case "stack":
      return (
        <section className={s.block} aria-labelledby={id}>
          {heading}
          <dl className={s.stack}>
            {block.items.map((i) => (
              <div key={i.name}>
                <dt>{i.name}</dt>
                <dd>{i.why}</dd>
              </div>
            ))}
          </dl>
        </section>
      );
    case "gallery":
      return (
        <section className={s.block} aria-labelledby={id}>
          {heading}
          <Gallery images={block.images} enlarge={caseChrome.enlarge} close={caseChrome.close} />
          {block.caption && <p className={s.caption}>{block.caption}</p>}
        </section>
      );
    case "diagram":
      return (
        <section className={s.block} aria-labelledby={id}>
          {heading}
          <Diagram diagram={block.diagram} id={id} />
        </section>
      );
  }
}

export default async function CasePage({ params }: Params) {
  const { c, index } = await find(params);
  const prev = cases[index - 1];
  const next = cases[index + 1];

  return (
    <>
      <SiteHeader onHome={false} />
      <main id="main" className={cx("wrap", s.page)}>
        <article aria-labelledby="case-title">
          <header id="top" className={s.header}>
            <Kicker>{caseChrome.kicker}</Kicker>
            <p className={ui.meta}>{c.eyebrow}</p>
            <h1 id="case-title" className={s.h1}>
              {c.title}
            </h1>
            <p className={s.summary}>{c.summary}</p>
            <dl className={s.facts} aria-label={caseChrome.facts}>
              {c.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <Chips items={c.chips} />
            {c.play && (
              <a href={c.play.href} className={cx(ui.btn, ui.primary, s.play)} target="_blank" rel="noopener noreferrer">
                {c.play.label}
                <span className="sr-only">{work.newTab}</span>
                <Icon name="external" size={16} />
              </a>
            )}
          </header>

          {c.hero && (
            <figure className={s.hero}>
              <div className={s.heroFrame}>
                <MediaFrame media={c.hero} sizes="(max-width: 1200px) 100vw, 1152px" priority />
              </div>
              {c.hero.caption && <figcaption className={s.caption}>{c.hero.caption}</figcaption>}
            </figure>
          )}

          {c.blocks.map((b, i) => (
            <Block key={`${b.kind}-${i}`} block={b} id={`block-${i}`} />
          ))}

          {c.note && <p className={s.note}>{c.note}</p>}
        </article>

        <aside className={cx(ui.card, s.cta)} aria-labelledby="case-cta">
          <h2 id="case-cta" className={s.ctaTitle}>
            {caseChrome.cta.title}
          </h2>
          <p className={s.prose}>{caseChrome.cta.text}</p>
          <ButtonLink href={caseChrome.cta.action.href} icon="arrowRight">
            {caseChrome.cta.action.label}
          </ButtonLink>
        </aside>

        <nav className={s.caseNav} aria-label={caseChrome.kicker}>
          {prev ? (
            <a href={`/work/${prev.slug}`} className={s.navPrev} rel="prev">
              <span className={ui.meta}>{caseChrome.prev}</span>
              <span className={s.navTitle}>{prev.title}</span>
            </a>
          ) : (
            <span />
          )}
          <a href={caseChrome.all.href} className={s.navAll}>
            {caseChrome.all.label}
          </a>
          {next ? (
            <a href={`/work/${next.slug}`} className={s.navNext} rel="next">
              <span className={ui.meta}>{caseChrome.next}</span>
              <span className={s.navTitle}>{next.title}</span>
            </a>
          ) : (
            <span />
          )}
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}
