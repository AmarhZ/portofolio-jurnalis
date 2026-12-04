import Intro from "@/components/Intro";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getContent } from "@/lib/content";

export default async function SiteLayout({ children }) {
  const { site, nav, footer } = await getContent();
  return (
    <>
      <Intro />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-charcoal focus:p-3 focus:text-paper">Lewati ke konten</a>
      <Header name={site.name} groups={nav.groups} menuLabel={nav.menuLabel} closeLabel={nav.closeLabel} />
      <main id="main">{children}</main>
      <Footer site={site} footer={footer} groups={nav.groups} />
    </>
  );
}
