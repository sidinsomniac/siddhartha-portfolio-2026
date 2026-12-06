import type { z } from "zod";
import { work } from "@/content/home.ts";
import { hasPage } from "@/content/cases/index.ts";
import type { FeaturedProject, MoreBuild, Visual as VisualSchema } from "@/content/schema.ts";
import { Icon } from "@/components/ui/Icon.tsx";
import { SwipeList } from "@/components/ui/SwipeList.tsx";
import { Chips, cx, MediaFrame, SectionHeading, TextLink, ui, WindowFrame } from "@/components/ui/primitives.tsx";
import s from "./work.module.css";

type Visual = z.output<typeof VisualSchema>;
type Featured = z.output<typeof FeaturedProject>;
type More = z.output<typeof MoreBuild>;

const SIZES = {
  wide: "(max-width: 960px) 100vw, 640px",
  narrow: "(max-width: 960px) 100vw, 460px",
  third: "(max-width: 720px) 100vw, (max-width: 960px) 50vw, 380px",
  more: "(max-width: 720px) 280px, (max-width: 960px) 50vw, 280px",
};

/**
 * What fills a card's preview slot. Decorative mock-ups are hidden from screen readers.
 * `ratio` overrides the media's own shape, so every card in a row has the same preview height
 * whatever the screenshot's proportions; the image is cropped to fit (object-fit: cover).
 */
function VisualBody({ visual, sizes, ratio }: { visual: Visual; sizes: string; ratio?: string | undefined }) {
  const shape = ratio ? { aspectRatio: ratio } : undefined;
  switch (visual.kind) {
    case "image":
    case "placeholder":
      return <MediaFrame media={ratio ? { ...visual, ratio } : visual} sizes={sizes} />;
    case "pair":
      if (visual.layout === "overlay") {
        const [main, inset] = visual.items;
        return (
          <>
            <MediaFrame media={ratio ? { ...main, ratio } : main} sizes={sizes} />
            <MediaFrame media={inset} sizes="280px" className={s.overlay} />
          </>
        );
      }
      return (
        <div className={s.phones} style={shape}>
          {visual.items.map((m, i) => (
            <MediaFrame key={i} media={m} sizes="(max-width: 720px) 120px, 240px" />
          ))}
        </div>
      );
    case "terminal":
      return (
        <div className={s.terminal} style={shape} aria-hidden="true">
          {visual.lines.map((l) => (
            <span key={l}>{l}</span>
          ))}
          <span>
            {visual.result}
            <i className={s.caret} />
          </span>
        </div>
      );
    case "concept":
      return (
        <div className={s.concept} style={shape} aria-hidden="true">
          <div className={s.ask}>
            <Icon name="spark" size={16} />
            <span>
              {visual.question}
              <i className={s.caret} />
            </span>
          </div>
          <div className={s.chart}>
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <p className={s.footnote}>{visual.footnote}</p>
        </div>
      );
  }
}

function Preview({ visual, barLabel, caption, badge, accent, sizes, ratio }: {
  visual: Visual;
  barLabel?: string | undefined;
  caption?: string | undefined;
  badge?: string | undefined;
  accent?: boolean;
  sizes: string;
  ratio?: string | undefined;
}) {
  const body = barLabel ? (
    <WindowFrame label={barLabel} className={cx(s.shot, accent && s.accent)}>
      <VisualBody visual={visual} sizes={sizes} ratio={ratio} />
    </WindowFrame>
  ) : (
    <div className={s.shot}>
      <VisualBody visual={visual} sizes={sizes} ratio={ratio} />
      {badge && <span className={s.badge}>{badge}</span>}
    </div>
  );
  if (!caption) return body;
  return (
    <figure>
      {body}
      <figcaption className={s.caption}>{caption}</figcaption>
    </figure>
  );
}

/** The play link opens the hosted app in a new tab; it sits above the card's own link. */
function PlayLink({ link }: { link: { label: string; href: string } }) {
  return (
    <a href={link.href} className={cx(ui.link, s.play)} target="_blank" rel="noopener noreferrer">
      {link.label}
      <span className="sr-only">{work.newTab}</span>
      <Icon name="external" size={16} />
    </a>
  );
}

function FeaturedCard({ p }: { p: Featured }) {
  const page = hasPage(p.slug);
  const status = p.status && <span className={cx(s.status, p.status.kind === "live" && s.isLive)}>{p.status.label}</span>;
  // With a case-study page, the title is the card's one link and it covers the whole card.
  const title = page ? (
    <a href={`/work/${p.slug}`} className={s.cardLink}>
      {p.title}
    </a>
  ) : (
    p.title
  );
  const foot = (p.link || p.note || p.play || page) && (
    <div className={s.foot}>
      {p.play && <PlayLink link={p.play} />}
      {p.link && <TextLink href={p.link.href}>{p.link.label}</TextLink>}
      {page && (
        <span className={s.read} aria-hidden="true">
          {work.read}
          <Icon name="arrowRight" size={16} />
        </span>
      )}
      {p.note && <p className={s.note}>{p.note}</p>}
    </div>
  );

  if (p.size === "full") {
    return (
      <article className={cx(ui.card, s.fullCard, page && s.linked)}>
        <div className={s.fullCopy}>
          <div className={s.metaRow}>
            <p className={ui.meta}>{p.meta}</p>
            {status}
          </div>
          <h3 className={s.h3}>{title}</h3>
          <p className={s.summary}>{p.summary}</p>
          <Chips items={p.chips} />
          {foot}
        </div>
        {/* Words and numbers (the retail card), or a screenshot beside the copy */}
        {!p.metrics && p.visual && (
          <div className={s.fullVisual}>
            <Preview visual={p.visual} barLabel={p.barLabel} caption={p.caption} accent={p.status?.kind === "progress"} sizes={SIZES.wide} ratio="16 / 10" />
          </div>
        )}
        {p.metrics && (
          <dl className={s.metrics}>
            {p.metrics.map((m) => (
              <div key={m.label}>
                <dt className={s.mlbl}>{m.label}</dt>
                <dd className={s.mnum}>{m.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </article>
    );
  }

  return (
    <article className={cx(ui.card, s.card, page && s.linked)}>
      {p.visual && (
        <Preview
          visual={p.visual}
          barLabel={p.barLabel}
          caption={p.caption}
          accent={p.status?.kind === "progress"}
          sizes={SIZES[p.size]}
          ratio="var(--slot)"
        />
      )}
      <div className={s.metaRow}>
        <p className={ui.meta}>{p.meta}</p>
        {status}
      </div>
      <div>
        <h3 className={s.h3}>{title}</h3>
        <p className={s.summary}>{p.summary}</p>
      </div>
      <Chips items={p.chips} />
      {foot}
    </article>
  );
}

function MoreCard({ m, index, total }: { m: More; index: number; total: number }) {
  const page = m.slug !== undefined && hasPage(m.slug);
  return (
    <article className={cx(ui.card, s.moreCard, page && s.linked)}>
      <Preview visual={m.visual} badge={m.badge} sizes={SIZES.more} />
      <div className={s.metaRow}>
        <p className={ui.meta}>{m.meta}</p>
        <span className={s.counter} aria-hidden="true">
          {[index + 1, total].join(" / ")}
        </span>
      </div>
      <div>
        <h4 className={s.h4}>
          {page ? (
            <a href={`/work/${m.slug}`} className={s.cardLink}>
              {m.title}
            </a>
          ) : (
            m.title
          )}
        </h4>
        <p className={s.moreSummary}>{m.summary}</p>
      </div>
      {(m.link || m.note || page) && (
        <div className={s.foot}>
          {m.link && <TextLink href={m.link.href}>{m.link.label}</TextLink>}
          {page && (
            <span className={s.read} aria-hidden="true">
              {work.read}
              <Icon name="arrowRight" size={16} />
            </span>
          )}
          {m.note && <p className={s.note}>{m.note}</p>}
        </div>
      )}
    </article>
  );
}

export function Work() {
  const { header, featured, more } = work;
  return (
    <section id={header.id} className={cx("wrap", ui.section)} aria-labelledby={`${header.id}-title`}>
      <SectionHeading header={header} headingId={`${header.id}-title`} />
      <ul className={s.featured}>
        {featured.map((p) => (
          <li key={p.slug} id={p.slug} className={s[p.size]}>
            <FeaturedCard p={p} />
          </li>
        ))}
      </ul>

      <h3 id="more-title" className={s.moreTitle}>
        {more.title}
      </h3>
      <p className={s.moreLede}>{more.lede}</p>
      <SwipeList className={s.more} aria-labelledby="more-title">
        {more.items.map((m, i) => (
          <li key={m.title}>
            <MoreCard m={m} index={i} total={more.items.length} />
          </li>
        ))}
      </SwipeList>
    </section>
  );
}
