import { Hero } from "@/components/site/Hero";
import { ClubFacts, Courts } from "@/components/site/Courts";
import { Visit, VisitorGuide } from "@/components/site/Visit";
import { site } from "@/config/site";

export default function Home() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SportsActivityLocation",
    name: site.name,
    description: site.description,
    sport: "Pickleball",
    address: {
      "@type": "PostalAddress",
      streetAddress: site.area,
      addressLocality: site.city,
      addressCountry: "NP",
    },
    openingHours: `Mo-Su ${String(site.hours.open).padStart(2, "0")}:00-${site.hours.close}:00`,
    ...(site.whatsapp && { telephone: "+" + site.whatsapp }),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <ClubFacts />
      <Courts />
      <VisitorGuide />
      <Visit />
    </>
  );
}
