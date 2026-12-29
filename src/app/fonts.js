import { Archivo } from "next/font/google";

// One variable family for the whole site. The width axis does the work a second
// typeface would: expanded for headings (like the lettering on a car's boot),
// normal width for reading.
export const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});
