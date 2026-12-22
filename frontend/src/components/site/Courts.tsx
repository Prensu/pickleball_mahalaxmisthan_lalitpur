import Link from "next/link";
import { site } from "@/config/site";
import type { ClubSettings, Court } from "@/lib/api";
import { formatNpr, hoursLabel } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";

export function ClubFacts({
  settings,
  courts,
}: {
  settings: ClubSettings;
  courts: Court[];
}) {
  const facts = [
    {
      icon: "court",
      title: `${courts.length} outdoor ${courts.length === 1 ? "court" : "courts"}`,
      meta: site.essentials.play,
    },
    { icon: "clock", title: hoursLabel(settings), meta: "Open every day" },
    { icon: "ticket", title: formatNpr(settings.price_per_hour) + " / hour",
      meta: "Per court" },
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
export function Courts({ courts }: { courts: Court[] }) {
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
        {courts.map((court, index) => (
          <article className="court-card" key={court.id}>
            <div className={`court-art ${court.theme}`} aria-hidden="true">
              <div className="court-plan">
                <i />
                <b />
                <i />
              </div>
              <span className="court-art-label">Court {String(index + 1).padStart(2, "0")}</span>
            </div>
            <div className="court-content">
              <h3>{court.name}</h3>
              <p>{court.description}</p>
              <Link className="text-link" href={`/book?court=${court.slug}`}>
                Book this court
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
