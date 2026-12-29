
import "./globals.css";
import { archivo } from "./fonts";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StyledJsxRegistry from "@/components/StyledJsxRegistry";

export const viewport = {
  themeColor: "#05080f",
  viewportFit: "cover",
};

export const metadata = {
  title: "RoadNest | Car rentals in Bangladesh",
  description:
    "Rent premium cars or list your own and earn. Simple booking, transparent pricing, 24/7 support.",
};

// Runs before the first paint, so a saved light theme never flashes navy.
const THEME = `(function(){
  try {
    if (localStorage.getItem("rn_theme") === "light") {
      var el = document.documentElement;
      el.classList.replace("dark", "light");
      el.dataset.theme = "light";
    }
  } catch (e) {}
})();`;

const SCROLL_FIX = `(function(){
  try {
    var navigation = performance.getEntriesByType("navigation")[0];

    if (navigation && navigation.type === "reload") {
      history.scrollRestoration = "manual";
      window.scrollTo(0, 0);

      window.addEventListener("load", function() {
        window.scrollTo(0, 0);

        setTimeout(function() {
          history.scrollRestoration = "auto";
        }, 300);
      });
    }
  } catch (e) {}
})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`dark ${archivo.variable}`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
        <script dangerouslySetInnerHTML={{ __html: SCROLL_FIX }} />
      </head>

      <body className="bg-page text-ink antialiased">
        <StyledJsxRegistry>
          <div className="site-shell">
            <Navbar />

            <div className="site-content">
              {children}
            </div>

            <Footer />

          </div>
        </StyledJsxRegistry>
      </body>
    </html>
  );
}
