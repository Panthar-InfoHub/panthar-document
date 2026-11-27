import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KavachX DocuCraft | Enterprise Legal & HR Automation",
  description:
    "Enterprise Safety & HR Document Suite. Generate, seal, and verify legally compliant offer letters, NDAs, and agreements with cryptographic anti-tamper security.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&family=Playfair+Display:wght@400;500;600;700;900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Syne:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-black selection:bg-black selection:text-white font-sans">
        {children}
      </body>
    </html>
  );
}
