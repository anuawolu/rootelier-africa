import type { Metadata } from "next";
import { Sora, Work_Sans } from "next/font/google";
import "./globals.css";

const sora = Sora({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const workSans = Work_Sans({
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
      className={`${sora.variable} ${workSans.variable} ${workSans.className}`}
    >
      <body>{children}</body>
    </html>
  );
}
