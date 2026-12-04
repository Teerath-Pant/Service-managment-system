import { createFileRoute } from "@tanstack/react-router";
import HeroBanner from "@/components/user/hero-banner";
import HomeServicePage from "@/components/user/home-service-page";
import OffersCarousel from "@/components/user/offers-carousel";
import FeaturedCategoriesSection from "@/components/user/featured-categories-section";
import AboutSection from "@/components/user/Homeabout";
export const Route = createFileRoute("/_user/")({
  
  component: HomePage,
});

function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroBanner />
      <AboutSection />
      <HomeServicePage />
      <OffersCarousel />
      <FeaturedCategoriesSection />
    </div>
  );
}
