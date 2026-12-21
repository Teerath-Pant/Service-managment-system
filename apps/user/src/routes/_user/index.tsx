import { createFileRoute } from "@tanstack/react-router";
import HeroBanner from "@/components/user/hero-banner";
import OffersCarousel from "@/components/user/offers-carousel";
import FeaturedCategoriesSection from "@/components/user/featured-categories-section";
import AboutSection from "@/components/user/Homeabout";
import WhyHovisuSection from "@/components/user/why-us";
import { FAQSection } from "@/components/user/faq-section";



const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    // 1. OdyNow organization
    {
      "@type": "Organization",
      "@id": "https://services.odynow.com/#organization",
      name: "OdyNow",
      url: "https://services.odynow.com/",
      logo: {
        "@type": "ImageObject",
        url: "https://services.odynow.com/logo.png", // Replace with your actual logo path
      },
      description:
        "OdyNow is a home services platform connecting customers with verified professionals for AC repair, plumbing, electrical work, deep cleaning, house painting and pest control. It also helps service businesses manage bookings, technicians and payments.",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "odynow01@gmail.com",
        url: "https://services.odynow.com/contact-us",
        areaServed: "IN",
        availableLanguage: ["English"],
      },
    },

    // 2. Website
    {
      "@type": "WebSite",
      "@id": "https://services.odynow.com/#website",
      url: "https://services.odynow.com/",
      name: "OdyNow",
      publisher: {
        "@id": "https://services.odynow.com/#organization",
      },
      inLanguage: "en-IN",
    },

    // 3. Homepage
    {
      "@type": "WebPage",
      "@id": "https://services.odynow.com/#webpage",
      url: "https://services.odynow.com/",
      name: "Home Services Near You | AC Repair, Plumbers & Cleaning | OdyNow",
      description:
        "Book verified home service professionals with OdyNow. Get AC repair, plumbing, electrical services, deep cleaning, house painting and pest control with prices shown before booking.",
      isPartOf: {
        "@id": "https://services.odynow.com/#website",
      },
      about: {
        "@id": "https://services.odynow.com/#organization",
      },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: "https://services.odynow.com/about.png", // Replace with your actual homepage image
      },
      mainEntity: {
        "@id": "https://services.odynow.com/#services",
      },
      inLanguage: "en-IN",
    },

    // 4. Home services available on OdyNow
    {
      "@type": "ItemList",
      "@id": "https://services.odynow.com/#services",
      name: "Home Services Available on OdyNow",
      description:
        "Book verified professionals for home repair, maintenance, cleaning and pest control services.",
      numberOfItems: 6,
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          item: {
            "@type": "Service",
            name: "AC Repair and Service",
            serviceType: "Air Conditioning Repair and Maintenance",
            description:
              "AC repair, routine servicing, gas refilling and installation for split and window air conditioners.",
            provider: {
              "@id": "https://services.odynow.com/#organization",
            },
            areaServed: {
              "@type": "Country",
              name: "India",
            },
          },
        },
        {
          "@type": "ListItem",
          position: 2,
          item: {
            "@type": "Service",
            name: "Plumbing Services",
            serviceType: "Plumbing and Pipe Repair",
            description:
              "Tap repair, leakage repair, blocked drain cleaning, pipe fitting and bathroom fittings.",
            provider: {
              "@id": "https://services.odynow.com/#organization",
            },
            areaServed: {
              "@type": "Country",
              name: "India",
            },
          },
        },
        {
          "@type": "ListItem",
          position: 3,
          item: {
            "@type": "Service",
            name: "Electrician Services",
            serviceType: "Electrical Repair and Installation",
            description:
              "Fan, light and switch installation, faulty socket replacement, switchboard repairs and wiring fault diagnosis.",
            provider: {
              "@id": "https://services.odynow.com/#organization",
            },
            areaServed: {
              "@type": "Country",
              name: "India",
            },
          },
        },
        {
          "@type": "ListItem",
          position: 4,
          item: {
            "@type": "Service",
            name: "Home Deep Cleaning",
            serviceType: "Residential Deep Cleaning",
            description:
              "Full home, kitchen, bathroom and sofa deep cleaning services.",
            provider: {
              "@id": "https://services.odynow.com/#organization",
            },
            areaServed: {
              "@type": "Country",
              name: "India",
            },
          },
        },
        {
          "@type": "ListItem",
          position: 5,
          item: {
            "@type": "Service",
            name: "House Painting",
            serviceType: "Interior and Exterior House Painting",
            description:
              "Interior and exterior home painting, including wall preparation and painting work.",
            provider: {
              "@id": "https://services.odynow.com/#organization",
            },
            areaServed: {
              "@type": "Country",
              name: "India",
            },
          },
        },
        {
          "@type": "ListItem",
          position: 6,
          item: {
            "@type": "Service",
            name: "Pest Control",
            serviceType: "Residential Pest Control",
            description:
              "Pest treatment services for cockroaches, termites, bed bugs and other common household pests.",
            provider: {
              "@id": "https://services.odynow.com/#organization",
            },
            areaServed: {
              "@type": "Country",
              name: "India",
            },
          },
        },
      ],
    },

    // 5. OdyNow booking and business management platform
    {
      "@type": "SoftwareApplication",
      "@id": "https://services.odynow.com/#software",
      name: "OdyNow",
      alternateName: "OdyNow Home Services Platform",
      applicationCategory: "BusinessApplication",
      applicationSubCategory:
        "Home Services Booking and Field Service Management",
      operatingSystem: "Web, Android, iOS",
      url: "https://services.odynow.com/",
      description:
        "OdyNow helps customers discover and book verified home service professionals with upfront pricing and available time slots. It also provides service businesses with tools to manage bookings, jobs, technicians and payments.",
      publisher: {
        "@id": "https://services.odynow.com/#organization",
      },
      featureList: [
        "Online home service booking",
        "AC repair and servicing",
        "Plumbing services",
        "Electrical repair and installation",
        "Home deep cleaning",
        "House painting",
        "Pest control",
        "Upfront service pricing",
        "Professional details before booking",
        "Available booking time slots",
        "Booking and job tracking",
        "Technician and payment management for service businesses",
      ],
    },

    // 6. Homepage FAQs
    {
      "@type": "FAQPage",
      "@id": "https://services.odynow.com/#faq",
      url: "https://services.odynow.com/#faq",
      name: "Frequently Asked Questions About OdyNow Home Services",
      isPartOf: {
        "@id": "https://services.odynow.com/#webpage",
      },
      mainEntity: [
        {
          "@type": "Question",
          name: "What is OdyNow?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "OdyNow is a home services platform where you can book verified professionals for AC repair, plumbing, electrical work, deep cleaning, painting and pest control. You see the price before you confirm, and you can follow the job until it's done.",
          },
        },
        {
          "@type": "Question",
          name: "Which home services can I book on OdyNow?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "You can book AC repair and servicing, plumbers, electricians, home deep cleaning, house painting and pest control. Each service lists its own tasks, such as AC gas refilling, tap repair, fan installation or sofa cleaning.",
          },
        },
        {
          "@type": "Question",
          name: "How do I book a home service on OdyNow?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Pick the service, check the price, and choose a time slot. A verified professional is assigned to your booking, and you can follow it from the request to the final payment.",
          },
        },
        {
          "@type": "Question",
          name: "Will I get the price before the professional arrives?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. You see the price for all services before confirming the booking. If additional parts or labor are necessary, the professional will provide you with the additional cost for your approval.",
          },
        },
        {
          "@type": "Question",
          name: "Can I book a plumber or electrician on the same day?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes, we can offer same-day slots for urgent jobs such as a burst pipe, leak or power fault. Availability depends on how many professionals are available in your area at that time.",
          },
        },
        {
          "@type": "Question",
          name: "How often should I get my AC serviced?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Most homes should service their AC at least once a year, ideally before summer starts. If you run it for long hours every day, a service every three to four months keeps it cooling well and helps catch problems early.",
          },
        },
        {
          "@type": "Question",
          name: "What does home deep cleaning include?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Our deep cleaning services can include kitchen degreasing, bathroom descaling, fan and light dusting, floor scrubbing, and cleaning inside cupboards and windows. You can book a full home deep clean or only the rooms you need.",
          },
        },
        {
          "@type": "Question",
          name: "Where does OdyNow operate?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "OdyNow serves selected cities and areas. When you book, enter your location to see the services and time slots available in your area.",
          },
        },
        {
          "@type": "Question",
          name: "How do I become a service professional at OdyNow?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Click Become a Partner and enter your details. Once you are verified, you can start receiving bookings from customers in your area and manage your jobs through the OdyNow app.",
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
      { title: "Home Services in Rudrapur: AC Repair, Plumber, Electrician | OdyNow" },
      { name: "description", content: "Book verified AC repair, plumbers, electricians, deep cleaning, painting and pest control in Rudrapur. See the price before you confirm. Same-day slots available." },
      { name: "robots", content: "index, follow" },

      // Open Graph (WhatsApp, Facebook, LinkedIn)
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "OdyNow" },
      { property: "og:locale", content: "en_IN" },
      { property: "og:url", content: "https://services.odynow.com/" },
      { property: "og:title", content: "Book AC Repair, Plumbers & Cleaning Near You | OdyNow" },
      { property: "og:description", content: "Book verified AC repair, plumbers, electricians, deep cleaning, painting and pest control at your doorstep. See the price before you confirm." },
      { property: "og:image", content: "https://services.odynow.com/about.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "https://services.odynow.com/about.png" },

      // Twitter / X
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Book AC Repair, Plumbers & Cleaning Near You | OdyNow" },
      { name: "twitter:description", content: "Book verified AC repair, plumbers, electricians, deep cleaning, painting and pest control at your doorstep. See the price before you confirm." },
      { name: "twitter:image", content: "https://services.odynow.com/about.png" },
      { name: "twitter:image:alt", content: "OdyNow verified home service professionals at your doorstep" },
    ],
    links: [{ rel: "canonical", href: "https://services.odynow.com/" }],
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
      <OffersCarousel />
      <FeaturedCategoriesSection />
      < FAQSection />
    </div>
  );
}
