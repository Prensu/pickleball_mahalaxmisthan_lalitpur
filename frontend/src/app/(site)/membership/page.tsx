import Link from "next/link";
import type { Metadata } from "next";
import { site } from "@/config/site";
import { PageIntro } from "@/components/site/PageIntro";
import { Icon } from "@/components/ui/Icon";
import { rateLabel, whatsappUrl } from "@/lib/format";

const content = site.membership;
export const metadata: Metadata = {
  title: "Membership",
  description: content.intro,
};
export default function Membership() {
  return (
    <>
      <PageIntro {...content} />
      <section className="wrap section-pad membership-grid">
        <article className="plan">
          <Icon name="ticket" size={36} />
          <h2>{content.passTitle}</h2>
          <p>{content.passText}</p>
          <p className="price">
            {rateLabel}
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
          <div className="plan-bottom">
            <a
              href={whatsappUrl(content.enquiry)}
              target="_blank"
              rel="noreferrer"
              className="btn lime"
            >
              Ask about membership
            </a>
            {!site.whatsapp && (
              <small>Choose your club contact in WhatsApp.</small>
            )}
          </div>
        </article>
      </section>
    </>
  );
}
