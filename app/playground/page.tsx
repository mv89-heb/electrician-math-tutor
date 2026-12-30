import type { Metadata } from "next";
import { ElectricPlayground } from "../../components/playground/ElectricPlayground";

export const metadata: Metadata = {
  title: "מגרש המשחקים לחשמל — דמויות ואתגרים | ספארקי",
  description:
    "להבין חשמל כמו ילד ולהיבחן כמו מקצוען: 6 דמויות מונפשות (וולט, אמפר, אוהם, קבל, סליל ופחת), 6 מיני-משחקים אינטראקטיביים וגשר ישיר לשאלות מאגר 8.1.",
};

export default function PlaygroundPage() {
  return <ElectricPlayground />;
}
