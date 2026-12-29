import type { Metadata } from "next";
import { Instrument_Sans, Wix_Madefor_Display } from "next/font/google";
import Nav from "./Nav";
import DemoBanner from "./DemoBanner";
import "./globals.css";

const body = Instrument_Sans({ subsets: ["latin"], variable: "--body" });
const display = Wix_Madefor_Display({ subsets: ["latin"], variable: "--display" });

export const metadata: Metadata = { title: "Noted" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${body.variable} ${display.variable}`}>
      <body>
        <div className="shell">
          <Nav />
          <div className="content"><DemoBanner />{children}</div>
        </div>
      </body>
    </html>
  );
}