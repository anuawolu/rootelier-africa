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

export const metadata: Metadata = {
  title: "Rootelier Africa — The stories inside every material",
  description:
    "Rootelier Africa is a design-led storytelling platform exploring African materials — textiles, basketry, pottery, wood carving — and the businesses shaping them into modern products.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${body.className}`}
    >
      <body>{children}</body>
    </html>
  );
}
