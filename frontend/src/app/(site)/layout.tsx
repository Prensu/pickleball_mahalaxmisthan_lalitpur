import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SocialFloat } from "@/components/site/SocialFloat";
import { getSettings } from "@/lib/club";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSettings();
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {settings.announcement && (
        <p className="announcement">{settings.announcement}</p>
      )}
      <Navbar />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <SocialFloat />
    </>
  );
}
