import { locationLabel, site } from "@/config/site";
import type { ClubSettings } from "@/lib/api";
import { hoursLabel } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";
export function Visit({ settings }: { settings: ClubSettings }) {
  return (
    <section id="visit" className="visit">
      <div className="wrap visit-grid">
        <div>
          <p className="kicker">
            <span />
            Find us
          </p>
          <h2>{site.visit.heading}</h2>
          <p>{site.visit.description}</p>
        </div>
        <div className="visit-details">
          <strong>
            <Icon name="pin" />
            {locationLabel}
          </strong>
          <span>
            <Icon name="clock" />
            Daily · {hoursLabel(settings)}
          </span>
          <div className="flex flex-wrap gap-5">
            <a
              className="text-link"
              href={site.mapsUrl}
              target="_blank"
              rel="noreferrer"
            >
              View area on map
            </a>
            {site.whatsapp && (
              <a className="text-link" href={`tel:+${site.whatsapp}`}>
                Call the club
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
export function VisitorGuide() {
  return (
    <section className="guide">
      <div className="wrap guide-grid">
        <div>
          <p className="kicker">
            <span />
            Before you play
          </p>
          <h2 id="etiquette">Court etiquette.</h2>
          <ul className="rule-list">
            {site.rules.map((rule) => (
              <li key={rule}>
                <Icon name="check" size={18} />
                {rule}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 id="club-faqs" className="faq-title">Club FAQs</h2>
          {site.faqs.map(([question, answer]) => (
            <details className="faq" key={question}>
              <summary>
                {question}
                <Icon name="down" size={17} />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
