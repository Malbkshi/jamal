import { Cairo } from "next/font/google";
import localFont from "next/font/local";

/** Display face for headings — geometric, high-contrast Arabic. */
export const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["600", "700", "900"],
  variable: "--font-cairo",
  display: "swap",
});

/** Body face — IBM Plex Sans Arabic, self-hosted for control over weights. */
export const ibmPlex = localFont({
  src: [
    { path: "../../public/Fonts/IBMPlexSansArabic-Light.ttf", weight: "300", style: "normal" },
    { path: "../../public/Fonts/IBMPlexSansArabic-Regular.ttf", weight: "400", style: "normal" },
    { path: "../../public/Fonts/IBMPlexSansArabic-Medium.ttf", weight: "500", style: "normal" },
    { path: "../../public/Fonts/IBMPlexSansArabic-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../../public/Fonts/IBMPlexSansArabic-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-ibm-plex",
  display: "swap",
});
