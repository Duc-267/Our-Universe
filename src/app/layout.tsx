import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { BackgroundMusic } from "@/components/background-music";
import "./globals.css";

const display = Fredoka({ subsets: ["latin", "latin-ext"], variable: "--font-display", display: "swap" });
const body = Nunito({ subsets: ["latin", "vietnamese"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: "Our Little Home",
  description: "A private little home where two people keep their memories together.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <BackgroundMusic />
        {children}
      </body>
    </html>
  );
}
