import type { Metadata } from "next";
import { Gilda_Display, Inter } from "next/font/google";
import "./globals.css";

const display = Gilda_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const SITE_URL = "https://www.rootelierafrica.com";
const SITE_NAME = "Rootelier Africa";
const DESCRIPTION =
  "Rootelier Africa is a design-led storytelling platform exploring African materials — textiles, basketry, pottery, wood carving — and the businesses shaping them into modern African products.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Rootelier Africa — African stories, craft and physical products",
    template: "%s | Rootelier Africa",
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Rootelier",
    "Rootelier Africa",
    "African stories",
    "African craft",
    "African physical products",
    "Aso Oke",
    "African textiles",
    "African basketry",
    "African pottery",
    "African wood carving",
  ],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  verification: {
    google: [
      "dAQdDTMGcZPwh6x7m8K8euYl_0nA4bUHzyC0kggk180",
      "4YT1mgalev5MJzvhgen-xIn16MbmhbKugFjiRTGPFfk",
    ],
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    title: "Rootelier Africa — African stories, craft and physical products",
    description: DESCRIPTION,
    images: [{ url: "/series/thumbnail.jpeg", alt: "Rootelier Africa — The Woven Series" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rootelier Africa — African stories, craft and physical products",
    description: DESCRIPTION,
    images: ["/series/thumbnail.jpeg"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: ["Rootelier", "RTLR"],
      url: SITE_URL,
      sameAs: [
        "https://www.instagram.com/rootelierafrica",
        "https://www.youtube.com/@RootelierAfrica",
        "https://x.com/rootelierafrica",
        "https://www.tiktok.com/@rootelierafrica",
        "https://www.linkedin.com/in/rootelier-africa-519b69372/",
        "https://rootelierafrica.substack.com",
      ],
      logo: `${SITE_URL}/icon.svg`,
      description: DESCRIPTION,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: "Rootelier",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${body.className}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
