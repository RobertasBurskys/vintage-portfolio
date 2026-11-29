import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
export const metadata: Metadata = {
  title: { default: "LIUSTRA — The Art of Keeping", template: "%s | LIUSTRA" },
  description: "A considered archive of remarkable antiques, objects and stories.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://liustra.ru")
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteHeader />{children}<SiteFooter /></body></html>;
}
