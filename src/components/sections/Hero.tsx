import { hero } from "@/content/home.ts";
import { isPlaceholder, youtubeId } from "@/content/schema.ts";
import { Icon } from "@/components/ui/Icon.tsx";
import { Accent } from "@/components/ui/RichText.tsx";
import { ButtonLink, cx, ui } from "@/components/ui/primitives.tsx";
import { HeroMedia } from "./HeroMedia.tsx";
import s from "./hero.module.css";

const LINE_DELAY_MS = 90;

export function Hero() {
  const { title, ctas, reel, intro } = hero;
  const embedId = intro.url ? youtubeId(intro.url) : null;
  return (
    <section id="top" className={s.hero} aria-labelledby="hero-title">
      <div className={s.grid} aria-hidden="true" />
      <div className={cx("wrap", s.inner)}>
        <div className={s.copy}>
          <p className={cx(ui.kicker, s.rise)}>{hero.kicker}</p>
          <h1 id="hero-title" className={s.title}>
            {title.lines.map((line, i) => (
              <span key={line} className={s.mask}>
                <span style={{ animationDelay: `${i * LINE_DELAY_MS}ms` }}>
                  <Accent text={line} accent={line.includes(title.accent) ? title.accent : undefined} className={ui.accent} />
                </span>
              </span>
            ))}
          </h1>
          <p className={cx(s.lede, s.rise, s.d3)}>{hero.lede}</p>
          {hero.audiences.length > 0 && (
            <ul className={cx(s.audiences, s.rise, s.d4)}>
              {hero.audiences.map((a) => (
                <li key={a.label}>
                  <span className={ui.chip}>{a.label}</span>
                  <span>{a.text}</span>
                </li>
              ))}
            </ul>
          )}
          <div className={cx(s.ctas, s.rise, s.d5)}>
            <ButtonLink href={ctas.primary.href} icon="arrowDown">
              {ctas.primary.label}
            </ButtonLink>
            <ButtonLink href={ctas.secondary.href} variant="ghost">
              {ctas.secondary.label}
            </ButtonLink>
            {isPlaceholder(ctas.resume.href) ? (
              <span className={cx(ui.chip, ui.todo)}>{ctas.resume.href}</span>
            ) : (
              <a href={ctas.resume.href} className={s.resume} download>
                {ctas.resume.label}
                <Icon name="download" size={14} />
              </a>
            )}
          </div>
        </div>
        <figure className={cx(s.figure, s.rise, s.d3)}>
          <HeroMedia
            reel={{ poster: reel.poster, sources: reel.sources, barLabel: reel.barLabel, pause: reel.pause, play: reel.play }}
            intro={{ button: intro.button, ariaLabel: intro.ariaLabel, close: intro.close }}
            embedId={embedId}
          />
          <figcaption className={s.caption}>{reel.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}
