import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TUM GOP Flashcards | Analysis & Lineare Algebra",
  description: "Interaktives Spaced-Repetition Lernsystem für die GOP Mündliche Nachprüfung (Analysis 1-3 & Lineare Algebra 1-2) an der TU München.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className="dark scroll-smooth">
      <body className="bg-slate-950 text-slate-100 min-h-screen antialiased selection:bg-[#0065BD]/40 selection:text-white flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
