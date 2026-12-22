import Link from "next/link";
import type { Metadata } from "next";
import { site } from "@/config/site";
import { PageIntro } from "@/components/site/PageIntro";
import { Icon } from "@/components/ui/Icon";
import { ContactForm } from "@/components/forms/ContactForm";
import { getSettings } from "@/lib/club";
import { formatNpr } from "@/lib/format";

const content = site.membership;
export const metadata: Metadata = {
  title: "Membership",
  description: content.intro,
};
export default async function Membership() {
  const settings = await getSettings();
  return (
    <>
      <PageIntro {...content} />
      <section className="wrap section-pad membership-grid">
        <article className="plan">
          <Icon name="ticket" size={36} />
          <h2>{content.passTitle}</h2>
          <p>{content.passText}</p>
          <p className="price">
            {formatNpr(settings.price_per_hour)}
            <small> / court hour</small>
          </p>
          <ul className="rule-list">
            {content.benefits.map((benefit) => (
              <li key={benefit}>
                <Icon name="check" />
                {benefit}
              </li>
            ))}
          </ul>
          <Link className="btn green" href="/book">
            Book a court
          </Link>
        </article>
        <article className="plan plan-dark">
          <Icon name="paddle" size={36} />
          <h2>{content.memberTitle}</h2>
          <p>{content.memberText}</p>
          <ContactForm
            topic="membership"
            label="Ask about membership"
            placeholder="How many of you play, and which days suit you?"
          />
        </article>
      </section>
    </>
  );
}
