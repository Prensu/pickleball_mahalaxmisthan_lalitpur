import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { site } from "@/config/site";
import { PageIntro } from "@/components/site/PageIntro";
import { Icon } from "@/components/ui/Icon";
import { ContactForm } from "@/components/forms/ContactForm";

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
          <Link className="btn green" href="/book">
            Book practice time
          </Link>
        </div>
      </section>
      <section className="wrap enquiry">
        <h2>Want to play?</h2>
        <p>Leave your number and we’ll tell you when the next date is set.</p>
        <ContactForm
          topic="tournament"
          label="Ask about events"
          placeholder="Tell us your level and whether you have a partner."
        />
      </section>
    </>
  );
}
