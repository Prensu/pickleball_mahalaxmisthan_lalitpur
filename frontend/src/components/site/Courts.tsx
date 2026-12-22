import Link from "next/link";
import { site } from "@/config/site";
import { hoursLabel, rateLabel } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";

export function ClubFacts() {
  const facts = [
    {
      icon: "court",
      title: site.courts.length + " outdoor courts",
      meta: site.essentials.play,
    },
    { icon: "clock", title: hoursLabel, meta: "Open every day" },
    { icon: "ticket", title: rateLabel + " / hour", meta: "Per court" },
    {
      icon: "paddle",
      title: site.essentials.included,
      meta: site.essentials.equipment,
    },
  ] as const;
  return (
    <section aria-label="Club essentials" className="facts">
      <div className="wrap facts-grid">
        {facts.map((fact) => (
          <div key={fact.icon} className="fact">
            <Icon name={fact.icon} size={30} />
            <div>
              <strong>{fact.title}</strong>
              <small>{fact.meta}</small>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
export function Courts() {
  return (
    <section id="courts" className="wrap section-pad">
      <div className="section-head">
        <div>
          <p className="kicker">
            <span />
            {site.courtSection.label}
          </p>
          <h2>{site.courtSection.title}</h2>
        </div>
        <p>{site.courtSection.intro}</p>
      </div>
      <div className="court-grid">
        {site.courts.map((court) => (
          <article className="court-card" key={court.id}>
            <div className={`court-art ${court.theme}`} aria-hidden="true">
              <div className="court-plan">
                <i />
                <b />
                <i />
              </div>
              <span className="court-art-label">Court {court.number}</span>
            </div>
            <div className="court-content">
              <h3>{court.name}</h3>
              <p>{court.description}</p>
              <Link className="text-link" href={`/book?court=${court.id}`}>
                Book this court
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
