import { Contact } from "@/components/sections/Contact.tsx";
import { Hero } from "@/components/sections/Hero.tsx";
import { Capabilities, Credentials, Experience, HowIWork, Promises, Reviews, TrackRecord } from "@/components/sections/Sections.tsx";
import { SiteFooter, SiteHeader } from "@/components/sections/SiteChrome.tsx";
import { Work } from "@/components/sections/Work.tsx";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <TrackRecord />
        <Work />
        <HowIWork />
        <Reviews />
        <Experience />
        <Credentials />
        <Capabilities />
        <Promises />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
