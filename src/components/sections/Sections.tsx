import { builtFor, credentials, experience, howIWork, reviews, skills, stats } from "@/content/home.ts";
import { GLYPH_ICON, Icon } from "@/components/ui/Icon.tsx";
import { RichText } from "@/components/ui/RichText.tsx";
import { SwipeList } from "@/components/ui/SwipeList.tsx";
import { Chips, cx, Kicker, SectionHeading, TextLink, ui } from "@/components/ui/primitives.tsx";
import { ExperienceTabs } from "./ExperienceTabs.tsx";
import s from "./sections.module.css";

const titleId = (id: string) => `${id}-title`;

export function TrackRecord() {
  return (
    <section className={cx("wrap", s.stripWrap)} aria-label={stats.label}>
      <ul className={s.stats}>
        {stats.items.map((st) => (
          <li key={st.label}>
            <p className={s.num}>
              {st.value}
              {st.star && <Icon name="star" size={26} />}
            </p>
            <p className={s.lbl}>{st.label}</p>
          </li>
        ))}
      </ul>
      <div className={s.builtFor} aria-label={builtFor.label} role="group">
        {builtFor.groups.map((g) => (
          <div key={g.label} className={s.group}>
            <p className={ui.meta}>{g.label}</p>
            <ul>
              {g.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HowIWork() {
  const { header, steps, fixMoment, proof } = howIWork;
  return (
    <section id={header.id} className={cx("wrap", ui.section)} aria-labelledby={titleId(header.id)}>
      <Kicker>{header.kicker}</Kicker>
      <p className={s.fix}>{fixMoment}</p>
      <div className={s.fixHeading}>
        <SectionHeading header={header} headingId={titleId(header.id)} hideKicker />
      </div>
      <div className={s.stepsWrap}>
        <div className={s.track} aria-hidden="true" />
        <ol className={s.steps}>
        {steps.map((step) => (
          <li key={step.title} className={cx(ui.card, s.step)}>
            <div className={s.stepTop}>
              <span className={ui.well}>
                <Icon name={GLYPH_ICON[step.glyph] ?? "spark"} size={22} />
              </span>
            </div>
            <h3 className={s.stepTitle}>{step.title}</h3>
            <p className={s.stepText}>{step.text}</p>
            <Chips items={step.chips} />
          </li>
          ))}
        </ol>
      </div>
      <p className={s.proof}>
        <RichText text={proof} />
      </p>
    </section>
  );
}

function Stars({ count, size = 18 }: { count: number; size?: number }) {
  return (
    <span className={s.stars} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <Icon key={i} name="star" size={size} />
      ))}
    </span>
  );
}

export function Reviews() {
  const { header, quotes } = reviews;
  return (
    <section id={header.id} className={cx("wrap", ui.section)} aria-labelledby={titleId(header.id)}>
      <div className={s.reviews}>
        <div className={s.score}>
          {/* The kicker is the heading here: the title would only repeat it */}
          <Kicker as="h2" id={titleId(header.id)}>
            {header.title.text}
          </Kicker>
          <p className={s.rating} role="img" aria-label={reviews.ratingLabel}>
            <span className={s.big}>{reviews.rating}</span>
            <Stars count={5} size={26} />
          </p>
          <p className={s.reviewSummary}>{reviews.summary}</p>
          <p className={s.period}>{reviews.period}</p>
        </div>
        <SwipeList className={s.quotes} aria-label={header.title.text}>
          {quotes.map((q, i) => (
            <li key={q.text}>
              <figure className={cx(ui.card, s.quote)}>
                <Stars count={q.stars} />
                <blockquote>{q.text}</blockquote>
                <figcaption>{q.by}</figcaption>
                <span className={s.swipeCount} aria-hidden="true">
                  {[i + 1, quotes.length].join(" / ")}
                </span>
              </figure>
            </li>
          ))}
        </SwipeList>
      </div>
    </section>
  );
}

export function Experience() {
  const { header, roles, tabsLabel, education } = experience;
  return (
    <section id={header.id} className={cx("wrap", ui.section)} aria-labelledby={titleId(header.id)}>
      <SectionHeading header={header} headingId={titleId(header.id)} />
      <ExperienceTabs roles={roles} label={tabsLabel} />
      <p className={s.edu}>{education}</p>
      <CredentialsRow />
    </section>
  );
}

/** Certificates as one compact row at the foot of Experience. */
function CredentialsRow() {
  const { label, items, all } = credentials;
  return (
    <div className={s.creds}>
      <div className={s.credsHead}>
        <Kicker as="h3" id="credentials-title">
          {label}
        </Kicker>
        <TextLink href={all.href} icon="external">
          {all.label}
        </TextLink>
      </div>
      <ul className={s.credList} aria-labelledby="credentials-title">
        {items.map((c) => (
          <li key={c.title}>
            <p className={s.credTitle}>{c.title}</p>
            <p className={cx(ui.meta, s.credIssuer)}>{[c.issuer, c.year].join(" · ")}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Capabilities() {
  const { header, buckets, shown, more } = skills;
  return (
    <section id={header.id} className={cx("wrap", ui.section)} aria-labelledby={titleId(header.id)}>
      <SectionHeading header={header} headingId={titleId(header.id)} />
      <ul className={s.caps}>
        {buckets.map((b) => (
          <li key={b.title} className={s.cap}>
            <h3 className={s.capTitle}>{b.title}</h3>
            <p className={s.capLead}>{b.lead}</p>
            <p className={s.capItems}>{b.items.slice(0, shown).join(" · ")}</p>
            {b.items.length > shown && (
              <details className={s.capMore}>
                <summary>{more.replace("{count}", String(b.items.length - shown))}</summary>
                <p className={s.capItems}>{b.items.slice(shown).join(" · ")}</p>
              </details>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The four promises, moved to sit just before Contact. */
export function Promises() {
  const { promises } = howIWork;
  return (
    <section className={cx("wrap", ui.section)} aria-labelledby="promises-title">
      <Kicker as="h2" id="promises-title">
        {promises.label}
      </Kicker>
      <ul className={s.promises}>
        {promises.items.map((p) => (
          <li key={p}>
            <Icon name="check" size={18} />
            {p}
          </li>
        ))}
      </ul>
    </section>
  );
}
