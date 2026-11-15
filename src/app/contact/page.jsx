import ContactPage from "./ContactClient";

export const metadata = {
  title: "Contact Us | RoadNest",
  description:
    "Contact Us for queries and support. Get in touch with us for any assistance you need.",
  openGraph: {
    title: "List Your Car | RoadNest",
    description:
      "Make your vehicle available for rent with RoadNest. Create your car listing today.",
    type: "website",
  },
};

export default function Page() {
  return <ContactPage />;
}
