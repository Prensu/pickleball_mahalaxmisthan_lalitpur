import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import type { Metadata } from "next";
import { site } from "@/config/site";
import { getSettings } from "@/lib/club";
import { PageIntro } from "@/components/site/PageIntro";
import { Visit } from "@/components/site/Visit";

export const metadata: Metadata = {
  title: "About",
  description: site.about.intro,
};
export default async function About() {
  const settings = await getSettings();
  return (
    <>
      <PageIntro {...site.about} />
      <section className="wrap section-pad story-grid">
        <Image
          src={site.hero.photos[1].src}
          width={768}
          height={512}
          alt={site.hero.photos[1].alt}
        />
        <div>
          <p className="kicker">
            <span />
            The club
          </p>
          <h2>{site.about.heading}</h2>
          <p>{site.about.text}</p>
          <p className="court-spec">
            <Icon name="court" />
            {site.courtSpecs}
          </p>
          <Link className="btn green" href="/#courts">
            Explore the courts
          </Link>
        </div>
      </section>
      <Visit settings={settings} />
    </>
  );
}
