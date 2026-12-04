import type { Metadata } from "next";
import "animate.css";
import "./globals.css";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "IDN Sport Center",
  description: siteConfig.description,
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "IDN Sport Center",
    description: siteConfig.description,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try { if (localStorage.getItem("idn-theme") === "dark") document.documentElement.dataset.theme = "dark"; } catch {}',
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
