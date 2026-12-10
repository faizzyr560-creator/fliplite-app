import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  applicationName: "FlipLite",
  metadataBase: new URL("https://fliplite-app.vercel.app"),
  title: {
    default: "FlipLite — Free PDF to Flipbook Maker & Shareable Link Tool",
    template: "%s | FlipLite",
  },
  description:
    "Turn PDF menus, brochures, and catalogs into interactive online flipbooks with instant shareable links. Fast, mobile-friendly, and easy to share.",
  keywords: [
    "PDF to flipbook",
    "online flipbook maker",
    "turn PDF into flipbook",
    "digital catalog maker",
    "interactive PDF viewer",
    "shareable flipbook link",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "FlipLite — Free PDF to Flipbook Maker & Shareable Link Tool",
    description:
      "Convert PDF menus, brochures, and catalogs into smooth online flipbooks with instant shareable links.",
    url: "https://fliplite-app.vercel.app",
    siteName: "FlipLite",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "FlipLite — Free PDF to Flipbook Maker",
    description:
      "Turn your PDFs into interactive flipbooks and share them anywhere with one link.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "MEsM99x_e4WfgKEmCvNv2WblWYDZTEh6PLaWB3vYHK0",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}