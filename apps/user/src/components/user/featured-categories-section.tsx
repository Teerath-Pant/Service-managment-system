import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Loader2 } from "lucide-react";
import type { ComponentType } from "react";
import PremiumTemplate from "@/components/user/categoryTemplates/premium-template";
import ApplianceTemplate from "@/components/user/categoryTemplates/appliance-template";
import CyanOverlayTemplate from "@/components/user/categoryTemplates/cyan-overlay-template";
import AmberPortraitTemplate from "@/components/user/categoryTemplates/amber-portrait-template";
import BlueSquareTemplate from "@/components/user/categoryTemplates/blue-square-template";
import OrangeBorderedTemplate from "@/components/user/categoryTemplates/orange-bordered-template";
import TealOverlayTemplate from "@/components/user/categoryTemplates/teal-overlay-template";
import type { CategoryTemplateProps } from "@/components/user/categoryTemplates/shared";
import { FadeIn } from "@/components/user/motion-primitives";
import { useActivePostalCode } from "@/hooks/use-active-postal-code";

const TEMPLATES: ComponentType<CategoryTemplateProps>[] = [
  PremiumTemplate,
  CyanOverlayTemplate,
  ApplianceTemplate,
  AmberPortraitTemplate,
  TealOverlayTemplate,
  BlueSquareTemplate,
  OrangeBorderedTemplate,
];

const FeaturedCategoriesSection = () => {
  const postalCode = useActivePostalCode();
  const homeFeaturedQuery = rpc.services.categories.homeFeatured.queryOptions({
    input: postalCode === undefined ? undefined : { postalCode },
  });
  const { data, isLoading } = useQuery(homeFeaturedQuery);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-slate-400">
        <Loader2 size={20} className="animate-spin" />
        <span className="text-sm font-medium">Loading services...</span>
      </div>
    );
  }

  if (!data || data.length === 0) {return null;}

  return (
    <>
      {data.map((category, index) => {
        // Cycles back to the first template once we run out — supports
        // any number of featured categories, not just 7.
        const Template = TEMPLATES[index % TEMPLATES.length];
        return (
          <FadeIn key={category.id} y={24} duration={0.55}>
            <Template category={category} />
          </FadeIn>
        );
      })}
    </>
  );
};

export default FeaturedCategoriesSection;