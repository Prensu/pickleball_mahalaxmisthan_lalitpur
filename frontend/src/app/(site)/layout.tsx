import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SocialFloat } from "@/components/site/SocialFloat";
export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
      <SocialFloat />
    </>
  );
}
