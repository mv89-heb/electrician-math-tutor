import type { Metadata, Viewport } from "next";
import { Heebo } from "next/font/google";
import "./globals.css";
import { AppNavigation } from "../components/AppNavigation";
import { PwaRegister } from "../components/PwaRegister";
import { CloudAutoSyncAgent } from "../components/CloudAutoSyncAgent";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "700", "800", "900"],
  display: "swap",
  variable: "--font-heebo",
});

export const metadata: Metadata = {
  title: {
    default: "ספארקי | מרכז הלמידה לחשמלאי מוסמך",
    template: "%s | ספארקי",
  },
  description:
    "סביבת למידה אינטראקטיבית ומונפשת לחשמלאי מוסמך: לומדת תורת החשמל (9 פרקים), מתמטיקה, 54 יחידות לימוד, מעבדות Canvas ומעקב התקדמות.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    title: "ספארקי",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} ${heebo.className}`}>
      <body>
        <PwaRegister />
        <CloudAutoSyncAgent />
        <AppNavigation />
        <div id="main-content" tabIndex={-1}>{children}</div>
      </body>
    </html>
  );
}
