import { useNavigate } from "@tanstack/react-router";

export type HomeFeaturedPackage = {
  id: string;
  name: string;
  image: string | null;
  basePrice: string;
  discountPrice: string | null;
  isFeatured: boolean;
  subcategoryId: string;
};

export type HomeFeaturedCategory = {
  id: string;
  name: string;
  icon: string | null;
  packages: HomeFeaturedPackage[];
};

export type CategoryTemplateProps = {
  category: HomeFeaturedCategory;
};

// Real packages don't carry a discount % — derive one from base vs discount
// price so templates that show a "X% OFF" badge still work with live data.
export const getDiscountPercent = (
  basePrice: string,
  discountPrice: string | null,
): number | null => {
  if (discountPrice===null||discountPrice==="") {return null;}
  const base = Number(basePrice);
  const discount = Number(discountPrice);
  if (base <= 0 || discount >= base) {return null;}
  return Math.round((1 - discount / base) * 100);
};

// Every template's "See all" button lands on the /service page for the
// first package's subcategory — homeFeatured flattens packages across
// subcategories, so there's no single category-level slug to link to.
export const useSeeAllNavigate = (category: HomeFeaturedCategory) => {
  const navigate = useNavigate();
  return () => {
    if (category.packages.length === 0) {return;}
    const [firstPackage] = category.packages;
    // if (!firstPackage) return;
    void navigate({
      to: "/service",
      search: { city: "default", id: firstPackage.subcategoryId },
    });
  };
};
