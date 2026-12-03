import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/sections/SiteChrome.tsx";
import { Kicker, ui } from "@/components/ui/primitives.tsx";
import { privacy } from "@/content/privacy.ts";
import s from "./privacy.module.css";

export const metadata: Metadata = {
  title: privacy.meta.title,
  description: privacy.meta.description,
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader onHome={false} />
      <main id="main" className={`wrap ${s.page}`}>
        <article id="top" className={s.article} aria-labelledby="privacy-title">
          <Kicker>{privacy.kicker}</Kicker>
          <h1 id="privacy-title" className={ui.h2}>
            {privacy.title}
          </h1>
          {privacy.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p>
            {privacy.deletion.text} <a href={privacy.deletion.email.href}>{privacy.deletion.email.label}</a>
            {privacy.deletion.end}
          </p>
          <p className={ui.meta}>{privacy.updated}</p>
          <a href={privacy.back.href}>{privacy.back.label}</a>
        </article>
      </main>
      <SiteFooter onPrivacy />
    </>
  );
}
