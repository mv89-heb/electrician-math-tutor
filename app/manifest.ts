import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ספארקי — מרכז הלמידה וההכנה לחשמלאי מוסמך",
    short_name: "ספארקי",
    description:
      "לומדת תורת החשמל (9 פרקים), הכנה לרישוי חשמלאי מוסמך (Quick 10, יומן, כרטיסיות), מחשבון כבלים ומעבדות Canvas מונפשות.",
    start_url: "/",
    display: "standalone",
    background_color: "#f1f5f9",
    theme_color: "#0f172a",
    lang: "he",
    dir: "rtl",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "הכנה לרישוי (Quick 10)",
        short_name: "רישוי",
        url: "/exam-prep",
      },
      {
        name: "מחשבון שטח חתך כבל",
        short_name: "כבלים",
        url: "/exam-prep?tab=cable",
      },
      {
        name: "לומדת תורת החשמל",
        short_name: "תורת החשמל",
        url: "/electrical-theory",
      },
    ],
  };
}
