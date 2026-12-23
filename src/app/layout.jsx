import { Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "Restaurant Complaints · Boston English Center Digital Lesson",
  description:
    "Interactive A2 Advanced digital English lesson reader for Unit 4: Common Complaints — Lesson 2: Restaurant Complaints.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${sourceSerif.variable}`}>
      <body className="min-h-[100dvh] bg-[#F3F5F9] text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}
