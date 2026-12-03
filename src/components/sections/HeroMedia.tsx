"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/Icon.tsx";
import { WindowFrame } from "@/components/ui/WindowFrame.tsx";
import ui from "@/components/ui/ui.module.css";
import s from "./hero.module.css";

type Props = {
  reel: {
    poster: { src: string; alt: string };
    sources: { src: string; type: string }[];
    barLabel: string;
    pause: string;
    play: string;
  };
  intro: { button: string; ariaLabel: string; close: string };
  /** YouTube video id; without one there is no "Watch the intro" button. */
  embedId: string | null;
};

/**
 * The silent loop plays only while on screen and never under reduced motion; the visitor can
 * always pause or play it. "Watch the intro" swaps in the YouTube player, which loads nothing
 * from YouTube until that click.
 */
export function HeroMedia({ reel, intro, embedId }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const watchBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(true);
  const [heldByUser, setHeldByUser] = useState(false);
  const [open, setOpen] = useState(false);
  const returnFocus = useRef(false);

  // Autoplay while visible, unless reduced motion is asked for or the visitor paused it.
  useEffect(() => {
    const v = video.current;
    if (!v || open || heldByUser) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) v.play().catch(() => setPaused(true));
        else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [open, heldByUser]);

  // Focus follows the player: to Close when it opens, back to "Watch the intro" when it closes.
  useEffect(() => {
    if (open) closeBtn.current?.focus();
    else if (returnFocus.current) {
      returnFocus.current = false;
      watchBtn.current?.focus();
    }
  }, [open]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      setHeldByUser(false);
      v.play().catch(() => setPaused(true));
    } else {
      setHeldByUser(true);
      v.pause();
    }
  };

  const close = () => {
    returnFocus.current = true;
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (open && e.key === "Escape") close();
  };

  return (
    // Esc is handled here, around the frame, because Close lives in the title bar
    <div onKeyDown={onKeyDown}>
      <WindowFrame
        label={reel.barLabel}
        className={s.frame}
        // In the title bar, clear of YouTube's own controls
        action={
          open && embedId ? (
            <button
              ref={closeBtn}
              type="button"
              className={s.barClose}
              aria-label={intro.close}
              onClick={close}
            >
              <Icon name="close" size={18} />
            </button>
          ) : null
        }
      >
        <div className={s.stage}>
          {open && embedId ? (
            <>
              <iframe
                className={s.iframe}
                src={`https://www.youtube-nocookie.com/embed/${embedId}?rel=0&autoplay=1`}
                title={intro.ariaLabel}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </>
          ) : (
            <>
              <video
                ref={video}
                className={s.video}
                poster={reel.poster.src}
                aria-label={reel.poster.alt}
                muted
                loop
                playsInline
                preload="metadata"
                onPlay={() => setPaused(false)}
                onPause={() => setPaused(true)}
              >
                {reel.sources.map((src) => (
                  <source key={src.src} src={src.src} type={src.type} />
                ))}
              </video>
              {embedId && (
                <button
                  ref={watchBtn}
                  type="button"
                  className={`${ui.btn} ${ui.frosted} ${s.watch}`}
                  onClick={() => setOpen(true)}
                >
                  <Icon name="play" size={18} />
                  {intro.button}
                </button>
              )}
              <button
                type="button"
                className={s.control}
                aria-label={paused ? reel.play : reel.pause}
                onClick={toggle}
              >
                <Icon name={paused ? "play" : "pause"} size={18} />
              </button>
            </>
          )}
        </div>
      </WindowFrame>
    </div>
  );
}
