import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { LanguageProvider } from "@/lib/i18n";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://drive-face-finder.vercel.app/"),
  title: {
    default: "Drive Face Finder | Cari Foto Wajah di Google Drive",
    template: "%s | Drive Face Finder",
  },
  description:
    "Alat gratis untuk mencari foto wisuda, lari, dan acara di link Google Drive lewat pencocokan wajah. Cepat, aman, dan tidak menyimpan fotomu.",
  keywords: [
    "Face Finder",
    "Photo Finder",
    "Face Recognition",
    "Face Detection",
    "cari foto di google drive",
    "scan wajah google drive",
    "pencari foto wisuda",
    "cari foto event lewat wajah",
    "face finder google drive",
    "ai pencari foto",
  ],
  authors: [{ name: "Oka Wiyana" }],
  openGraph: {
    title: "Drive Face Finder | Cari Foto Wajah di Google Drive",
    description:
      "Temukan foto dirimu di folder acara Google Drive dengan selfie langsung di browser tanpa menyimpan fotomu.",
    url: "https://drive-face-finder.vercel.app/",
    siteName: "Drive Face Finder",
    locale: "id_ID",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("dff-theme");if(t==="light"){document.documentElement.classList.remove("dark");}else{document.documentElement.classList.add("dark");}var s=localStorage.getItem("dff-lang");var l=(s==="id"||s==="en")?s:(((navigator.languages&&navigator.languages[0])||navigator.language||"en").toLowerCase().indexOf("id")===0||((navigator.languages&&navigator.languages[0])||navigator.language||"en").toLowerCase().indexOf("in")===0?"id":"en");document.documentElement.lang=l;}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <LanguageProvider>{children}</LanguageProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
