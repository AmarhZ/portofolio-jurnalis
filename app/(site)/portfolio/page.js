import PortfolioView from "@/components/PortfolioView";
import Gallery from "@/components/Gallery";
import { PageIntro } from "@/components/ui";
import { getContent } from "@/lib/content";

export async function generateMetadata() { return { title: (await getContent()).portfolio.title }; }

export default async function Portfolio() {
  const { portfolio } = await getContent();
  return (
    <PortfolioView defaultTheme={portfolio.defaultTheme} darkLabel={portfolio.themeDark} lightLabel={portfolio.themeLight}>
      <PageIntro title={portfolio.title} intro={portfolio.intro} />
      <Gallery photos={portfolio.photos} allLabel={portfolio.allLabel} labels={portfolio.viewer} />
    </PortfolioView>
  );
}
