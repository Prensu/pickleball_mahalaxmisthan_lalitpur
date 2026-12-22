import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { site } from "@/config/site";
import { PageIntro } from "@/components/site/PageIntro";
import { Icon } from "@/components/ui/Icon";
import { whatsappUrl } from "@/lib/format";

const content = site.tournament;
export const metadata: Metadata = {
  title: "Tournament",
  description: content.intro,
};
export default function Tournament() {
  return (
    <>
      <PageIntro {...content} />
      <section className="wrap section-pad story-grid">
        <Image
          src={site.hero.photos[0].src}
          width={900}
          height={600}
          alt={site.hero.photos[0].alt}
        />
        <div>
          <p className="event-status">
            <Icon name="trophy" />
            {content.status}
          </p>
          <h2>{content.heading}</h2>
          <p>{content.text}</p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              className="btn green"
              href={whatsappUrl(content.enquiry)}
              target="_blank"
              rel="noreferrer"
            >
              Ask about events
            </a>
            <Link className="text-link" href="/book">
              Book practice time
            </Link>
          </div>
          {!site.whatsapp && (
            <small className="hint">
              Choose your club contact in WhatsApp.
            </small>
          )}
        </div>
      </section>
    </>
  );
}
