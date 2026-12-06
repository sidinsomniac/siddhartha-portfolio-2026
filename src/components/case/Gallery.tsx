"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon.tsx";
import { MediaFrame } from "@/components/ui/primitives.tsx";
import s from "./case.module.css";

type Img = { kind: "image"; src: string; alt: string; ratio: string; position?: string | undefined };

/**
 * Screenshots in a grid. Each opens full size in a native modal dialog: Esc, the close button
 * and a click on the backdrop close it, and focus goes back to the thumbnail.
 */
export function Gallery({ images, enlarge, close }: { images: Img[]; enlarge: string; close: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Img | null>(null);
  const single = images.length === 1;

  const show = (img: Img) => {
    setOpen(img);
    dialog.current?.showModal();
  };

  return (
    <>
      <ul className={single ? s.galleryOne : s.gallery}>
        {images.map((img) => (
          <li key={img.src}>
            <button type="button" className={s.thumb} onClick={() => show(img)} aria-label={`${enlarge} ${img.alt}`}>
              <MediaFrame media={img} sizes={single ? "(max-width: 1200px) 100vw, 1152px" : "(max-width: 720px) 100vw, 560px"} />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className={s.lightbox}
        aria-label={open?.alt}
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        {open && (
          <div className={s.lightboxInner}>
            <button type="button" className={s.lightboxClose} onClick={() => dialog.current?.close()} aria-label={close}>
              <Icon name="close" size={20} />
            </button>
            <div className={s.lightboxImage} style={{ aspectRatio: open.ratio }}>
              <Image src={open.src} alt={open.alt} fill sizes="100vw" />
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
