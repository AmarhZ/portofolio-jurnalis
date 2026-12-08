import "@fontsource-variable/dm-sans";
import "@fontsource-variable/inter";
import "./globals.css";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { site } = await getContent();
  return {
    title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
    description: site.description,
  };
}

export const viewport = { themeColor: "#F5F4F0" };

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
