import { createFileRoute } from "@tanstack/react-router";
import HeroBanner from "@/components/user/hero-banner";
import HomeServicePage from "@/components/user/home-service-page";
import OffersCarousel from "@/components/user/offers-carousel";
import FeaturedCategoriesSection from "@/components/user/featured-categories-section";
import AboutSection from "@/components/user/Homeabout";
import WhyHovisuSection from "@/components/user/why-us";
import { FAQSection } from "@/components/user/faq-section";


const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    // 1. Your company
    {
      "@type": "Organization",
      "@id": "https://hovisu.com/#organization",
      name: "Hovisu",
      url: "https://hovisu.com/",
      logo: {
        "@type": "ImageObject",
        url: "https://hovisu.com/logo.png", // change to your real logo path
      },
      description:
        "Hovisu connects customers with verified home service professionals for AC repair, plumbing, electrical work, cleaning, painting and pest control, and gives service businesses field service management in one place.",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        url: "https://hovisu.com/contact-us",
        areaServed: "IN",
        availableLanguage: ["en"],
      },
      // Uncomment and add your real social profile links:
      // sameAs: [
      //   "https://www.instagram.com/hovisu",
      //   "https://www.facebook.com/hovisu",
      //   "https://www.linkedin.com/company/hovisu",
      // ],
    },

    // 2. The website
    {
      "@type": "WebSite",
      "@id": "https://hovisu.com/#website",
      url: "https://hovisu.com/",
      name: "Hovisu",
      publisher: { "@id": "https://hovisu.com/#organization" },
      inLanguage: "en-IN",
    },

    // 3. This page
    {
      "@type": "WebPage",
      "@id": "https://hovisu.com/#webpage",
      url: "https://hovisu.com/",
      name: "Book AC Repair, Plumbers & Cleaning Near You | Hovisu",
      description:
        "Book verified AC repair, plumbers, electricians, deep cleaning, painting and pest control at your doorstep. See the price before you confirm.",
      isPartOf: { "@id": "https://hovisu.com/#website" },
      about: { "@id": "https://hovisu.com/#organization" },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: "https://hovisu.com/about.png",
      },
      mainEntity: { "@id": "https://hovisu.com/#services" },
      inLanguage: "en-IN",
    },

    // 4. The services listed on the page
    {
      "@type": "ItemList",
      "@id": "https://hovisu.com/#services",
      name: "Home services available on Hovisu",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          item: {
            "@type": "Service",
            name: "AC Repair and Service",
            serviceType: "AC Repair",
            description:
              "AC repair, gas refilling, installation and routine servicing by verified technicians.",
            provider: { "@id": "https://hovisu.com/#organization" },
            areaServed: { "@type": "Country", name: "India" },
          },
        },
        {
          "@type": "ListItem",
          position: 2,
          item: {
            "@type": "Service",
            name: "Plumber",
            serviceType: "Plumbing",
            description:
              "Leak repairs, tap and fitting replacement, blockages and bathroom plumbing work.",
            provider: { "@id": "https://hovisu.com/#organization" },
            areaServed: { "@type": "Country", name: "India" },
          },
        },
        {
          "@type": "ListItem",
          position: 3,
          item: {
            "@type": "Service",
            name: "Electrician",
            serviceType: "Electrical Services",
            description:
              "Wiring, switchboard, fan and light installation and electrical fault repairs.",
            provider: { "@id": "https://hovisu.com/#organization" },
            areaServed: { "@type": "Country", name: "India" },
          },
        },
        {
          "@type": "ListItem",
          position: 4,
          item: {
            "@type": "Service",
            name: "Home Deep Cleaning",
            serviceType: "House Cleaning",
            description:
              "Full home, kitchen and bathroom deep cleaning by trained professionals.",
            provider: { "@id": "https://hovisu.com/#organization" },
            areaServed: { "@type": "Country", name: "India" },
          },
        },
        {
          "@type": "ListItem",
          position: 5,
          item: {
            "@type": "Service",
            name: "Painting",
            serviceType: "House Painting",
            description: "Interior and exterior home painting with transparent pricing.",
            provider: { "@id": "https://hovisu.com/#organization" },
            areaServed: { "@type": "Country", name: "India" },
          },
        },
        {
          "@type": "ListItem",
          position: 6,
          item: {
            "@type": "Service",
            name: "Pest Control",
            serviceType: "Pest Control",
            description:
              "Treatment for cockroaches, termites, mosquitoes, bed bugs and other pests.",
            provider: { "@id": "https://hovisu.com/#organization" },
            areaServed: { "@type": "Country", name: "India" },
          },
        },
      ],
    },
  ],
};

export const Route = createFileRoute("/_user/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "Book AC Repair, Plumbers & Cleaning Near You | Hovisu" },
      { name: "description", content: "Book verified AC repair, plumbers, electricians, deep cleaning, painting and pest control at your doorstep. See the price before you confirm." },
      { name: "robots", content: "index, follow" },

      // Open Graph (WhatsApp, Facebook, LinkedIn)
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Hovisu" },
      { property: "og:locale", content: "en_IN" },
      { property: "og:url", content: "http://hovisu.com/" },
      { property: "og:title", content: "Book AC Repair, Plumbers & Cleaning Near You | Hovisu" },
      { property: "og:description", content: "Book verified AC repair, plumbers, electricians, deep cleaning, painting and pest control at your doorstep. See the price before you confirm." },
      { property: "og:image", content: "http://hovisu.com/about.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "http://hovisu.com/about.png" },

      // Twitter / X
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Book AC Repair, Plumbers & Cleaning Near You | Hovisu" },
      { name: "twitter:description", content: "Book verified AC repair, plumbers, electricians, deep cleaning, painting and pest control at your doorstep. See the price before you confirm." },
      { name: "twitter:image", content: "http://hovisu.com/about.png" },
      { name: "twitter:image:alt", content: "Home - Hovisu" },
    ],
    links: [{ rel: "canonical", href: "http://hovisu.com/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(jsonLd),
      },
    ],
  }),
});

function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroBanner />
      <AboutSection />
      < WhyHovisuSection />
      <HomeServicePage />
      <OffersCarousel />
      <FeaturedCategoriesSection />
      < FAQSection />
    </div>
  );
}
