import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { site } from "@/config/site";

const socialLinks = [
  {
    label: "Chat with us on WhatsApp",
    href: site.whatsapp ? `https://wa.me/${site.whatsapp}` : "https://wa.me/",
    icon: FaWhatsapp,
    name: "whatsapp",
  },
  {
    label: "Follow us on Instagram",
    href: site.instagramUrl,
    icon: FaInstagram,
    name: "instagram",
  },
  {
    label: "Follow us on Facebook",
    href: site.facebookUrl,
    icon: FaFacebookF,
    name: "facebook",
  },
] as const;

export function SocialFloat() {
  return (
    <nav className="social-float" aria-label="Social media links">
      {socialLinks.map(({ label, href, icon: Icon, name }) => (
        <a
          key={name}
          className={`social-float-link ${name}`}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          title={label}
        >
          <Icon aria-hidden="true" />
        </a>
      ))}
    </nav>
  );
}
