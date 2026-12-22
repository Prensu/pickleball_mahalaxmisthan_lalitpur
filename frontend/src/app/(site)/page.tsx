import { Hero } from "@/components/site/Hero";
import { ClubFacts, Courts } from "@/components/site/Courts";
import { Visit, VisitorGuide } from "@/components/site/Visit";
import { site } from "@/config/site";
import { getCourts, getSettings } from "@/lib/club";

export default async function Home() {
  const [settings, courts] = await Promise.all([getSettings(), getCourts()]);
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
    openingHours: `Mo-Su ${settings.open_time}-${settings.close_time}`,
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
      <ClubFacts settings={settings} courts={courts} />
      <Courts courts={courts} />
      <VisitorGuide />
      <Visit settings={settings} />
    </>
  );
}
