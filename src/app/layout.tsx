import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "@/styles/nav.css";
import "@/styles/hero.css";
import "@/styles/projects.css";
import "@/styles/tables.css";
import "@/styles/contact.css";

// Mona Sans, by GitHub. Self-hosted, SIL Open Font License.
const mona = localFont({
  src: "../fonts/mona-sans-latin-wdth-normal.woff2",
  variable: "--font-mona",
  weight: "200 900",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});

const title = "Mohammed Saif, Web and UI Head at E-Cell MJCET";
const description =
  "Computer science student and web developer in Hyderabad. See projects, experience and résumé. Open to internships, freelance work and collaborations.";

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: "Mohammed Saif" }],
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#1B0A0F", colorScheme: "dark" };

/** Runs before first paint, so nothing flashes before it animates */
const motionFlag = `matchMedia("(prefers-reduced-motion: no-preference)").matches&&document.documentElement.classList.add("motion")`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mona.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
