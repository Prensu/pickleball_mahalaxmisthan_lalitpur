import Link from "next/link";
import { FaFacebook, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { locationLabel, site } from "@/config/site";
import type { ClubSettings } from "@/lib/api";
import { hoursLabel } from "@/lib/format";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { Brand } from "./Brand";

export function Footer({ settings }: { settings: ClubSettings }) {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="footer-columns">
          <div className="footer-intro">
            <Brand />
            <p>{site.description}</p>
          </div>
          <nav aria-labelledby="footer-quick">
            <h2 id="footer-quick">Quick links</h2>
            <Link href="/">Home</Link>
            {site.nav.map(({ label, href }) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
          </nav>
          <nav aria-labelledby="footer-resources">
            <h2 id="footer-resources">Resources</h2>
            <Link href="/book/status">Check a booking</Link>
            <Link href="/#courts">Our courts</Link>
            <Link href="/#etiquette">Court etiquette</Link>
            <Link href="/#club-faqs">Club FAQs</Link>
          </nav>
          <section>
            <h2>Visit the club</h2>
            <p>{locationLabel}, {site.country}</p>
            <p>Daily · {hoursLabel(settings)}</p>
            <a href={site.mapsUrl}>Get directions</a>
          </section>
          <section>
            <h2>Connect</h2>
            <div className="footer-socials">
              <a href={site.instagramUrl} aria-label="Instagram"><FaInstagram /></a>
              <a href={site.facebookUrl} aria-label="Facebook"><FaFacebook /></a>
              <a href={`https://wa.me/${site.whatsapp}`} aria-label="WhatsApp"><FaWhatsapp /></a>
            </div>
            <p className="footer-caption">Follow the club for court updates and tournament news.</p>
          </section>
        </div>
        <div className="footer-newsletter">
          <NewsletterForm />
        </div>
        <div className="footer-bottom">
          <small>© {new Date().getFullYear()} {site.name}. All rights reserved.</small>
          <small>Sessions are confirmed when you hear back from the club.</small>
        </div>
      </div>
    </footer>
  );
}
