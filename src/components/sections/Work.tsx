import type { z } from "zod";
import { work } from "@/content/home.ts";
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
  more: "(max-width: 720px) 280px, (max-width: 960px) 50vw, 280px",
};

/** What fills a card's preview slot. Decorative mock-ups are hidden from screen readers. */
function VisualBody({ visual, sizes }: { visual: Visual; sizes: string }) {
  switch (visual.kind) {
    case "image":
    case "placeholder":
      return <MediaFrame media={visual} sizes={sizes} />;
    case "pair":
      if (visual.layout === "overlay") {
        const [main, inset] = visual.items;
        return (
          <>
            <MediaFrame media={main} sizes={sizes} />
            <MediaFrame media={inset} sizes="280px" className={s.overlay} />
          </>
        );
      }
      return (
        <div className={s.phones}>
          {visual.items.map((m, i) => (
            <MediaFrame key={i} media={m} sizes="(max-width: 720px) 120px, 240px" />
          ))}
        </div>
      );
    case "terminal":
      return (
        <div className={s.terminal} aria-hidden="true">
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
        <div className={s.concept} aria-hidden="true">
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

function Preview({ visual, barLabel, caption, badge, accent, sizes }: {
  visual: Visual;
  barLabel?: string | undefined;
  caption?: string | undefined;
  badge?: string | undefined;
  accent?: boolean;
  sizes: string;
}) {
  const body = barLabel ? (
    <WindowFrame label={barLabel} className={cx(s.shot, accent && s.accent)}>
      <VisualBody visual={visual} sizes={sizes} />
    </WindowFrame>
  ) : (
    <div className={s.shot}>
      <VisualBody visual={visual} sizes={sizes} />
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

function FeaturedCard({ p }: { p: Featured }) {
  const status = p.status && <span className={cx(s.status, p.status.kind === "live" && s.isLive)}>{p.status.label}</span>;
  const foot = (p.link || p.note) && (
    <div className={s.foot}>
      {p.link && <TextLink href={p.link.href}>{p.link.label}</TextLink>}
      {p.note && <p className={s.note}>{p.note}</p>}
    </div>
  );

  if (p.size === "full") {
    return (
      <article className={cx(ui.card, s.fullCard)}>
        <div className={s.fullCopy}>
          <p className={ui.meta}>{p.meta}</p>
          <h3 className={s.h3}>{p.title}</h3>
          <p className={s.summary}>{p.summary}</p>
          <Chips items={p.chips} />
          {foot}
        </div>
        {/* Words and numbers (the retail card), or a screenshot beside the copy */}
        {!p.metrics && p.visual && (
          <div className={s.fullVisual}>
            <Preview visual={p.visual} barLabel={p.barLabel} caption={p.caption} sizes={SIZES.wide} />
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
    <article className={cx(ui.card, s.card)}>
      {p.visual && (
        <Preview visual={p.visual} barLabel={p.barLabel} caption={p.caption} accent={p.status?.kind === "progress"} sizes={SIZES[p.size]} />
      )}
      <div className={s.metaRow}>
        <p className={ui.meta}>{p.meta}</p>
        {status}
      </div>
      <div>
        <h3 className={s.h3}>{p.title}</h3>
        <p className={s.summary}>{p.summary}</p>
      </div>
      <Chips items={p.chips} />
      {foot}
    </article>
  );
}

function MoreCard({ m, index, total }: { m: More; index: number; total: number }) {
  return (
    <article className={cx(ui.card, s.moreCard)}>
      <Preview visual={m.visual} badge={m.badge} sizes={SIZES.more} />
      <div className={s.metaRow}>
        <p className={ui.meta}>{m.meta}</p>
        <span className={s.counter} aria-hidden="true">
          {[index + 1, total].join(" / ")}
        </span>
      </div>
      <div>
        <h4 className={s.h4}>{m.title}</h4>
        <p className={s.moreSummary}>{m.summary}</p>
      </div>
      {(m.link || m.note) && (
        <div className={s.foot}>
          {m.link && <TextLink href={m.link.href}>{m.link.label}</TextLink>}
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
