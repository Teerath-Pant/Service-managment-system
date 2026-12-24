import { slugify } from "@repo/shared/utils/slug";
import { and, eq, or } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";

import {
  packageAddons,
  packageFeatures,
  serviceCategories,
  servicePackages,
  serviceSubCategories,
} from "./schema";

// The catalog below mirrors what the admin built in the panel: names, descriptions, prices and
// images (image URLs point at the media bucket). Leave a field out to use the column default.
export type SeedPackage = {
  name: string;
  description?: string;
  durationMinutes: number;
  basePrice: string;
  discountPrice?: string;
  taxPercentage?: string;
  image?: string;
  isFeatured?: boolean;
  isActive?: boolean;
  features: string[];
  /** [name, price, isActive?] */
  addons?: [string, string, boolean?][];
};

export type SeedSubCategory = {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive?: boolean;
  packages: SeedPackage[];
};

export type SeedCategory = {
  name: string;
  slug: string;
  icon?: string;
  image?: string;
  isFeatured?: boolean;
  isActive?: boolean;
  subs: SeedSubCategory[];
};

export const catalog: SeedCategory[] = [
  {
    name: "Home Help",
    slug: "home-help",
    image: "https://premiumserve.zanthiumtechnosoft.com/media/service-categories/quick-home-help-85be186f.webp",
    isFeatured: true,
    subs: [
      {
        name: "Floor Cleaning",
        slug: "floor-cleaning",
        description: "Rapid hourly floor sweeping, wet mopping, and tidy-up help.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/sweep-mop-assist-96021de8.webp",
        packages: [
          {
            name: "Floor Cleaning",
            description: "Quick 1-hour floor care covering rooms, hallways, and balconies.",
            durationMinutes: 60,
            basePrice: "199",
            discountPrice: "149",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/floor-cleaning-83653e45.webp",
            features: [
              "Dry sweeping of bedrooms, living areas, and balconies",
              "Double-pass floor mopping with gentle home disinfectant",
              "Surface straightening for cushions, throws, and entry racks",
            ],
            addons: [
              ["Extra 30-min helper slot", "79"],
              ["Balcony glass & sill wipe", "59"],
            ],
          },
        ],
      },
      {
        name: "Clothes Folding",
        slug: "clothes-folding",
        description: "On-demand clothes folding, drying rack help, and bed reset.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/laundry-folding-linen-4f5d7dff.webp",
        packages: [
          {
            name: "Folding Clothes & Arranging Clothes ",
            description: "Focused 60-minute garment folding, hanger sorting, and linen swap.",
            durationMinutes: 60,
            basePrice: "199",
            discountPrice: "149",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/folding-clothes-arranging-clothes-bf95ad5f.webp",
            features: [
              "One full hour of neat garment folding and closet stacking",
              "Hanging washed clothes or clearing drying stands",
              "Fresh bedsheet spread and pillow cover swap",
            ],
            addons: [
              ["Extra wardrobe shelf organize", "79"],
            ],
          },
        ],
      },
      {
        name: "House Help",
        slug: "house-help",
        description: "Flexible hourly domestic assistance for everyday household tasks.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/daily-chore-support-7dc23c61.webp",
        packages: [
          {
            name: "1-Hour House Help",
            description: "Custom hourly assistance tailored to routine home upkeep.",
            durationMinutes: 60,
            basePrice: "229",
            discountPrice: "169",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/1-hour-house-help-a7577756.webp",
            features: [
              "Verified doorstep helper arrival in quick slots",
              "Combination of dusting, dishes, or light room tidying",
              "Transparent hourly billing with zero lock-in",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Full Home Cleaning",
    slug: "full-home-cleaning",
    image: "https://premiumserve.zanthiumtechnosoft.com/media/service-categories/home-deep-cleaning-fde77bcc.webp",
    isFeatured: true,
    subs: [
      {
        name: "Full Flat Cleaning (With Furniture)",
        slug: "full-flat-cleaning-with-furniture",
        description: "Full top-to-bottom cleaning for occupied apartments.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/furnished-flat-care-936202ea.webp",
        packages: [
          {
            name: "Flat Deep Cleaning (With Furniture)",
            description: "Detailed deep clean of rooms, bathrooms, kitchen, and fixtures.",
            durationMinutes: 180,
            basePrice: "3499",
            discountPrice: "2499",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/flat-deep-cleaning-with-furniture-c67a4a35.webp",
            features: [
              "Machine floor scrubbing and deep stain treatment",
              "Kitchen slab degreasing and bathroom descaling",
              "Dusting of furniture, doors, window tracks, and ceiling fans",
            ],
            addons: [
              ["Upgrade to 2 BHK size", "999"],
              ["Upgrade to 3 BHK size", "1799"],
              ["Balcony pressure wash", "299"],
            ],
          },
          {
            name: "Flat Cleaning (With Furniture)",
            description: "Routine maintenance cleaning for furnished homes.",
            durationMinutes: 120,
            basePrice: "2499",
            discountPrice: "1499",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/flat-cleaning-with-furniture-27f8abc3.webp",
            features: [
              "Thorough dry vacuuming and mopping of all rooms",
              "Washroom tile wipe-down and kitchen platform clean",
              "Cobweb clearing and surface dusting of tables and shelves",
            ],
            addons: [
              ["Upgrade to 2 BHK size", "799"],
            ],
          },
        ],
      },
      {
        name: "Empty Flat Cleaning",
        slug: "empty-flat-cleaning",
        description: "Move-in and move-out deep sanitation for empty apartments.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/vacant-flat-care-b7f0ac7e.webp",
        packages: [
          {
            name: "Empty Flat Deep Cleaning",
            description: "Deep scrubbing of empty rooms, empty cupboards, and balconies.",
            durationMinutes: 120,
            basePrice: "2999",
            discountPrice: "1999",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/empty-flat-deep-cleaning-a43166dc.webp",
            features: [
              "Single-disc floor scrubbing across vacant rooms and halls",
              "Interior wipe of empty wardrobes, kitchen cabinets, and lofts",
              "Window glass, grille, and switchboard stain removal",
            ],
            addons: [
              ["Upgrade to 2 BHK empty flat", "899"],
            ],
          },
          {
            name: "Empty Flat Basic Cleaning",
            description: "Quick broom, wet mop, and washroom rinse for vacant flats.",
            durationMinutes: 120,
            basePrice: "2199",
            discountPrice: "1299",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/empty-flat-basic-cleaning-fa2931a2.webp",
            features: [
              "Full sweep, mopping, and balcony wash for empty units",
              "Wiping of doors, window sills, and accessible storage racks",
              "Bathroom floor, basin, and WC sanitization",
            ],
          },
        ],
      },
      {
        name: "Full House Cleaning (With Furniture)",
        slug: "full-house-cleaning-with-furniture",
        description: "Multi-level deep cleaning for occupied independent homes and villas.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/furnished-villa-care-29028906.webp",
        packages: [
          {
            name: "Full House Deep Cleaning (With Furniture)",
            description: "Comprehensive multi-room, staircase, and terrace deep cleaning.",
            durationMinutes: 300,
            basePrice: "6999",
            discountPrice: "5999",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/full-house-deep-cleaning-with-furniture-e3ddeb63.webp",
            features: [
              "Deep scrubbing across bedrooms, living zones, and internal stairs",
              "Full kitchen cabinet exterior degrease and bathroom descaling",
              "Detailed wipe-down of doors, windows, fans, and wood trim",
            ],
            addons: [
              ["Extra terrace/porch wash", "699"],
            ],
          },
          {
            name: "House Cleaning (With Furniture)",
            description: "Scheduled full-home upkeep for furnished villas.",
            durationMinutes: 180,
            basePrice: "3999",
            discountPrice: "3499",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/house-cleaning-with-furniture-c5157950.webp",
            features: [
              "Dry dusting, vacuuming, and disinfecting floor mopping",
              "Staircase railing, balcony, and glass partition wipe",
              "Surface polish for dining tables, consoles, and shelving",
            ],
          },
        ],
      },
      {
        name: "Empty House Cleaning",
        slug: "empty-house-cleaning",
        description: "Pre-occupancy deep wash for unfurnished villas and bungalows.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/vacant-villa-care-b3ef613a.webp",
        packages: [
          {
            name: "Empty House Basic Cleaning",
            description: "Fast turnaround sweep and disinfectant wash for empty villas.",
            durationMinutes: 180,
            basePrice: "3499",
            discountPrice: "2899",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/empty-house-basic-cleaning-5fdb21b8.webp",
            features: [
              "Full-house dust removal across rooms, halls, and terraces",
              "Antibacterial wet mopping on all floor levels",
              "Quick chemical wash of toilets, basins, and bath tiles",
            ],
          },
          {
            name: "Empty House Deep Cleaning",
            description: "Heavy-duty scrubbing for newly built or empty villas.",
            durationMinutes: 240,
            basePrice: "4999",
            discountPrice: "4499",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/empty-house-deep-cleaning-6e5f6cf6.webp",
            features: [
              "Machine floor polishing and paint-drop removal",
              "Inside-out cleaning of empty kitchen and wardrobe boxes",
              "Balcony, porch, and stairwell pressure rinsing",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Bathroom Wash",
    slug: "bathroom-wash",
    image: "https://premiumserve.zanthiumtechnosoft.com/media/service-categories/bathroom-sanitization-a4e44000.webp",
    isFeatured: true,
    subs: [
      {
        name: "Bathroom Deep Cleaning",
        slug: "bathroom-deep-cleaning",
        description: "Machine scrubbing, hard-water scale removal, and grout brightening.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/intensive-bath-descaling-b88168b0.webp",
        packages: [
          {
            name: "Bathroom Hard Stain Cleaning",
            description: "Deep tile, tap, and glass enclosure restoration per bathroom.",
            durationMinutes: 40,
            basePrice: "599",
            discountPrice: "499",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/bathroom-hard-stain-cleaning-00d49fb3.webp",
            features: [
              "Rotary brush scrubbing of bathroom floor and wall tiles",
              "Hard-water scale removal on taps, showers, and mixers",
              "Deep WC, washbasin, exhaust, and mirror sanitization",
            ],
            addons: [
              ["Additional bathroom", "449"],
              ["Glass partition hard-water polish", "149"],
            ],
          },
        ],
      },
      {
        name: "Bathroom Normal Cleaning",
        slug: "bathroom-normal-cleaning",
        description: "Gentle acid-free manual tile wash and everyday hygiene care.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/routine-washroom-refresh-cf2bca39.webp",
        packages: [
          {
            name: "Bathroom Basic Cleaning",
            description: "Thorough manual scrub for regular weekly washroom upkeep.",
            durationMinutes: 30,
            basePrice: "499",
            discountPrice: "299",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/bathroom-basic-cleaning-a9897362.webp",
            features: [
              "Antibacterial scrub of toilet bowl, basin, and floor tiles",
              "Soap scum removal from shower zone and shelf corners",
              "Streak-free mirror and chrome fixture wipe",
            ],
            addons: [
              ["Additional bathroom", "269"],
            ],
          },
        ],
      },
      {
        name: "Basin, Toilet & Glass Cleaning",
        slug: "basin-toilet-glass-cleaning",
        description: "Targeted add-on cleanups for basins, commodes, and shower glass.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/bath-mini-fixes-5ab1a65f.webp",
        packages: [
          {
            name: "Basin, Tap & Mirror Cleaning",
            description: "Focused mineral deposit and soap residue cleanup on vanity areas.",
            durationMinutes: 25,
            basePrice: "199",
            discountPrice: "149",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/basin-tap-mirror-cleaning-724ce668.webp",
            features: [
              "Ceramic washbasin stain and toothpaste residue scrub",
              "Chrome faucet and drain strainer scale removal",
              "Crystal-clear mirror and glass ledge polishing",
            ],
          },
          {
            name: "Toilet & Jet Spray Cleaning",
            description: "Deep under-rim descaling and germicidal seat disinfection.",
            durationMinutes: 30,
            basePrice: "249",
            discountPrice: "199",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/toilet-jet-spray-cleaning-3c68cbd6.webp",
            features: [
              "Under-rim yellow scale and mineral ring removal",
              "Seat hinges, flush tank, and lid disinfection",
              "Health faucet jet spray nozzle descaling",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Sofa Cleaning",
    slug: "sofa-cleaning",
    image: "https://premiumserve.zanthiumtechnosoft.com/media/service-categories/sofa-upholstery-care-1de15cd4.webp",
    subs: [
      {
        name: "Couch &Sofa Cleaning",
        slug: "couch-sofa-cleaning",
        description: "Dry vacuuming and foam injection-extraction for fabric seating.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/couch-sofa-care-2f03f217.webp",
        packages: [
          {
            name: "Sofa Dust Cleaning",
            description: "High-suction dust, crumb, and pet-hair extraction per 3 seats.",
            durationMinutes: 30,
            basePrice: "249",
            discountPrice: "199",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/sofa-dust-cleaning-bebd487b.webp",
            features: [
              "Deep HEPA vacuuming of seat cushions, arms, and backrests",
              "Crevice cleaning for crumbs, lint, and pet hair",
              "Dry wipe of removable cushions and wooden frame legs",
            ],
            addons: [
              ["Extra sofa seat", "69"],
            ],
          },
          {
            name: "Sofa & Cushion Deep Cleaning",
            description: "Fabric-safe foam shampooing and wet vacuum extraction.",
            durationMinutes: 60,
            basePrice: "399",
            discountPrice: "249",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/sofa-cushion-deep-cleaning-e9492a81.webp",
            features: [
              "Pre-vacuuming plus gentle spot treatment on stains",
              "pH-neutral upholstery shampooing and moisture extraction",
              "Cushion sanitization with quick-dry finish",
            ],
            addons: [
              ["Extra sofa seat", "89"],
            ],
          },
        ],
      },
      {
        name: "Carpet Cleaning",
        slug: "carpet-cleaning",
        description: "Deep fiber washing and odor neutralization for area rugs.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/rug-carpet-care-a7b1c572.webp",
        packages: [
          {
            name: "Carpet Washing & Deep Cleaning",
            description: "Thorough pile brushing and wet extraction for living room rugs.",
            durationMinutes: 45,
            basePrice: "399",
            discountPrice: "299",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/carpet-washing-deep-cleaning-fa3beeb3.webp",
            features: [
              "Edge-to-edge dust extraction from carpet weave",
              "Soft-brush foam shampooing to lift trapped grime",
              "High-suction water recovery for faster air drying",
            ],
          },
        ],
      },
      {
        name: "Bed Mattress Cleaning",
        slug: "bed-mattress-cleaning",
        description: "Allergen, dust-mite, and stain reduction for single or double beds.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/mattress-sanitization-0b956e46.webp",
        packages: [
          {
            name: "Bed & Mattress Cleaning",
            description: "Dual-side vacuuming and fabric-safe deodorizing treatment.",
            durationMinutes: 40,
            basePrice: "499",
            discountPrice: "399",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/bed-mattress-cleaning-0dd53763.webp",
            features: [
              "High-powered dust-mite and dead-skin vacuum extraction",
              "Headboard and side-rail upholstery spot cleaning",
              "Fresh antibacterial mist for odor control",
            ],
            addons: [
              ["King-size upgrade", "149"],
            ],
          },
        ],
      },
      {
        name: "Chair Cleaning",
        slug: "chair-cleaning",
        description: "Spot removal and upholstery refresh for fabric dining chairs.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/dining-accent-chairs-639fc687.webp",
        packages: [
          {
            name: "Dining Chair Cleaning (4 Chairs)",
            description: "Foam scrub and stain lift for fabric dining or study chairs.",
            durationMinutes: 30,
            basePrice: "299",
            discountPrice: "199",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/dining-chair-cleaning-4-chairs-598fcb66.webp",
            features: [
              "Food-spill spot pre-treatment on seat pads",
              "Gentle upholstery shampooing and fabric brush scrub",
              "Dry wipe of wooden or metal chair legs",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Kitchen Cleaning",
    slug: "kitchen-cleaning",
    image: "https://premiumserve.zanthiumtechnosoft.com/media/service-categories/kitchen-care-degreasing-431cca9d.webp",
    subs: [
      {
        name: "Kitchen Deep Cleaning",
        slug: "kitchen-deep-cleaning",
        description: "Deep grease removal for tiles, cabinets, exhaust, and chimney.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/heavy-kitchen-degreasing-c24a212c.webp",
        packages: [
          {
            name: "Full Kitchen Cleaning (With Chimney)",
            description: "Full oil-cut degreasing of slabs, backsplash, cabinets, and hood.",
            durationMinutes: 120,
            basePrice: "1499",
            discountPrice: "1199",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/full-kitchen-cleaning-with-chimney-f3b9b99c.webp",
            features: [
              "Hot degreasing of cooking platform, sink, and wall tiles",
              "Interior/exterior cleaning of accessible modular cabinets",
              "Chimney hood wipe-down and removable baffle filter degrease",
            ],
            addons: [
              ["Loft top cleaning", "199"],
            ],
          },
          {
            name: "Full Kitchen Cleaning (Without Chimney)",
            description: "Deep grease and grime cleanup across slabs, tiles, and storage.",
            durationMinutes: 90,
            basePrice: "1499",
            discountPrice: "999",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/full-kitchen-cleaning-without-chimney-25049239.webp",
            features: [
              "Degreasing of kitchen counters, sinks, taps, and wall tiles",
              "Cleaning of cabinet fronts and empty storage racks",
              "Floor machine scrubbing and corner cobweb removal",
            ],
          },
        ],
      },
      {
        name: "Kitchen Regular Cleaning",
        slug: "kitchen-regular-cleaning",
        description: "Regular upkeep for countertops, cabinet faces, and appliances.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/routine-kitchen-hygiene-5db63ce6.webp",
        packages: [
          {
            name: "Kitchen & Chimney Cleaning",
            description: "Periodic hygiene refresh covering slabs, fronts, and chimney exterior.",
            durationMinutes: 60,
            basePrice: "899",
            discountPrice: "599",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/kitchen-chimney-cleaning-594c9af8.webp",
            features: [
              "Food-safe degreasing of hob counter, backsplash, and sink",
              "Wipe-down of modular shutters and shelf exteriors",
              "Outer chimney body and basic filter surface clean",
            ],
          },
          {
            name: "Kitchen Regular Cleaning",
            description: "Quick 1-hour wipe and sanitize for tidy daily kitchens.",
            durationMinutes: 60,
            basePrice: "799",
            discountPrice: "499",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/kitchen-regular-cleaning-ea831f3b.webp",
            features: [
              "Countertop, stove surround, and tap fixture sanitization",
              "Cabinet handle and outer drawer wipe-down",
              "Floor sweep and disinfectant wet mop",
            ],
          },
        ],
      },
      {
        name: "Fridge & Appliance Clean",
        slug: "fridge-appliance-clean",
        description: "Odor-free interior wash for single and double-door refrigerators.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/fridge-appliance-clean-215cbcb4.webp",
        packages: [
          {
            name: "Single Door Fridge Cleaning",
            description: "Shelf, crisper tray, and rubber gasket antibacterial wash.",
            durationMinutes: 40,
            basePrice: "449",
            discountPrice: "199",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/single-door-fridge-cleaning-4a3b91ec.webp",
            features: [
              "Deep interior wash using food-safe mild cleanser",
              "Cleaning of removable shelves, egg trays, and freezer box",
              "Door seal gasket wipe and exterior polish",
            ],
          },
          {
            name: "Double Door Fridge Cleaning",
            description: "Complete cleaning of both freezer and fresh-food compartments.",
            durationMinutes: 60,
            basePrice: "599",
            discountPrice: "299",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/double-door-fridge-cleaning-7a28f70d.webp",
            features: [
              "Full wipe-down of twin compartments and air vents",
              "Washing of glass shelves, vegetable bins, and bottle racks",
              "Magnetic door gasket cleanup and odor neutralization",
            ],
          },
        ],
      },
      {
        name: "Gas Stove, Sink & Fan Cleaning",
        slug: "gas-stove-sink-fan-cleaning",
        description: "Quick add-on cleaning for sinks, exhaust fans, and gas stoves.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/kitchen-mini-fixes-418fc1ec.webp",
        packages: [
          {
            name: "Kitchen Sink & Drain Cleaning",
            description: "Scale removal and buffing for steel or quartz sink basins.",
            durationMinutes: 25,
            basePrice: "269",
            discountPrice: "199",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/kitchen-sink-drain-cleaning-7a791652.webp",
            features: [
              "Deep scrub of sink basin walls and corners",
              "Strainer basket descaling and drain odor flush",
              "Kitchen mixer tap chrome shine",
            ],
          },
          {
            name: "Kitchen Exhaust Fan Cleaning",
            description: "Alkaline soak and scrub for sticky exhaust blades and louver.",
            durationMinutes: 35,
            basePrice: "329",
            discountPrice: "149",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/kitchen-exhaust-fan-cleaning-3b8adabc.webp",
            features: [
              "Grease-cut soak and scrub of fan blades",
              "Outer frame and louver degreasing",
              "Restores smooth kitchen air extraction",
            ],
          },
          {
            name: "Gas Stove Deep Cleaning",
            description: "Burner ring degreasing and scratch-free glass or steel polish.",
            durationMinutes: 25,
            basePrice: "199",
            discountPrice: "99",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/gas-stove-deep-cleaning-d6a05988.webp",
            features: [
              "Soaking and brushing of burner caps, pan supports, and knobs",
              "Streak-free shine on toughened glass or steel top",
              "Unblocking clogged burner ports for even blue flame",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Painting",
    slug: "painting",
    image: "https://premiumserve.zanthiumtechnosoft.com/media/service-categories/home-painting-polish-ac1db6bb.webp",
    isFeatured: true,
    subs: [
      {
        name: "Full House Painting",
        slug: "full-house-painting",
        description: "Full interior wall and ceiling repainting with clean floor masking.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/complete-home-repainting-1eb5bb3c.webp",
        packages: [
          {
            name: "Full House Wall & Ceiling Painting",
            description: "Two-coat washable emulsion finish with furniture masking.",
            durationMinutes: 720,
            basePrice: "10999",
            discountPrice: "8999",
            features: [
              "Protective plastic sheeting over floors, furniture, and switches",
              "Crack filling, acrylic putty touch-up, and smooth sanding",
              "Two finish coats of low-VOC washable interior emulsion",
            ],
            addons: [
              ["2 BHK full package upgrade", "4500"],
              ["Anti-fungal primer coat", "1200"],
            ],
          },
          {
            name: "Quick House Painting for Rent",
            description: "Fast 24-48 hour turnaround fresh coat before move-out or handover.",
            durationMinutes: 480,
            basePrice: "7999",
            discountPrice: "6499",
            features: [
              "Rapid crew execution within 1 to 2 days",
              "Nail-hole patching and spot putty leveling",
              "Fresh uniform wall coat covering scuffs and marks",
            ],
          },
        ],
      },
      {
        name: "Room & Ceiling Painting",
        slug: "room-ceiling-painting",
        description: "Targeted single-bedroom, living room, or ceiling repainting.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/single-room-ceiling-d6401395.webp",
        packages: [
          {
            name: "Complete Room Painting & Decoration",
            description: "Walls and ceiling refresh for one bedroom or living zone.",
            durationMinutes: 360,
            basePrice: "2999",
            discountPrice: "2499",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/complete-room-painting-decoration-c301edb2.webp",
            features: [
              "Complete masking of bed, wardrobe, and flooring",
              "Old flaking scrape, crack fill, and putty smoothing",
              "Two rich coats of branded interior emulsion",
            ],
          },
          {
            name: "Ceiling White Paint & Fungus Protection",
            description: "Bright ultra-matte ceiling finish with damp-resistant barrier.",
            durationMinutes: 180,
            basePrice: "1599",
            discountPrice: "1299",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/ceiling-white-paint-fungus-protection-59821197.webp",
            features: [
              "High-reflectance bright white ceiling coat",
              "Anti-fungal and mild moisture protection layer",
              "Masking of ceiling fans and light fixtures",
            ],
          },
        ],
      },
      {
        name: "Wall Proofing & Putty",
        slug: "wall-proofing-putty",
        description: "Seepage barriers, white-cement putty, and hairline crack treatment.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/damp-proofing-putty-33836d7f.webp",
        packages: [
          {
            name: "Wall Seepage & Waterproofing",
            description: "Moisture check, loose paint removal, and elastomeric waterproofing.",
            durationMinutes: 240,
            basePrice: "2299",
            discountPrice: "1899",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/wall-seepage-waterproofing-0692a8de.webp",
            features: [
              "Moisture meter wall inspection to trace damp zones",
              "Complete scraping of bubbling paint and salt efflorescence",
              "Two fiber-reinforced waterproof sealant coats",
            ],
          },
          {
            name: "Wall Putty & Smooth Finish",
            description: "Smooth wall leveling with dust-controlled orbital disc sanding.",
            durationMinutes: 300,
            basePrice: "1999",
            discountPrice: "1599",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/wall-putty-smooth-finish-3b509d83.webp",
            features: [
              "Polymer-modified white cement putty for strong bond",
              "Double skim coats for crisp surface flatness",
              "Fine mechanical sanding for paint-ready finish",
            ],
          },
        ],
      },
      {
        name: "Wall Design & Texture Painting",
        slug: "wall-design-texture-painting",
        description: "Metallic finishes, geometric stencils, and designer accent walls.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/feature-wall-textures-63712d7d.webp",
        packages: [
          {
            name: "Wall Painting with Shiny Design",
            description: "Artisan textured base coat sealed with subtle metallic glaze.",
            durationMinutes: 300,
            basePrice: "4299",
            discountPrice: "3499",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/wall-painting-with-shiny-design-037087fc.webp",
            features: [
              "Heavy-body textured base applied by trained artisan",
              "Custom comb or spatula pattern styling",
              "Washable protective metallic top glaze",
            ],
          },
          {
            name: "Wall Painting with Shapes & Designs",
            description: "Precision multi-tone stencil artwork on one focal wall.",
            durationMinutes: 240,
            basePrice: "2799",
            discountPrice: "2299",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/wall-painting-with-shapes-designs-1702f504.webp",
            features: [
              "Crisp laser-cut geometric stencil layout",
              "Bleed-free multi-shade sponge and roller work",
              "Matte or satin protective top sealer",
            ],
          },
        ],
      },
      {
        name: "Door Polish & Window Grill Paint",
        slug: "door-polish-window-grill-paint",
        description: "PU wood polish for doors and rust-shield enamel for window grills.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/wood-grill-enamel-c40a0181.webp",
        packages: [
          {
            name: "Wooden Door Polish & Shine",
            description: "Natural grain sanding, stain toning, and satin protective coat.",
            durationMinutes: 240,
            basePrice: "1499",
            discountPrice: "1199",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/wooden-door-polish-shine-31743c6a.webp",
            features: [
              "Thorough sanding down to smooth wood grain",
              "Custom wood tint (Teak, Walnut, or Natural Oak)",
              "Durable gloss or matte melamine/PU topcoat",
            ],
          },
          {
            name: "Window Grill & Railing Painting",
            description: "Rust scraping, red-oxide primer, and tough gloss enamel finish.",
            durationMinutes: 180,
            basePrice: "1099",
            discountPrice: "899",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/window-grill-railing-painting-a5fe8cb3.webp",
            features: [
              "Wire-brush rust removal and metal degreasing",
              "Zinc-chromate red oxide anti-corrosion primer coat",
              "Two coats of weatherproof synthetic enamel",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Maid Service",
    slug: "maid-service",
    image: "https://premiumserve.zanthiumtechnosoft.com/media/service-categories/daily-home-helper-6c17df68.webp",
    isFeatured: true,
    subs: [
      {
        name: "Floor Sweeping & Mopping",
        slug: "floor-sweeping-mopping",
        description: "Trusted background-checked helper for floors and routine upkeep.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/sweep-mop-session-4b1c6eed.webp",
        packages: [
          {
            name: "1-Hour Home Help",
            description: "Floor sweeping, mopping, and light surface tidying.",
            durationMinutes: 60,
            basePrice: "199",
            discountPrice: "149",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/1-hour-home-help-e3434ab6.webp",
            features: [
              "Verified doorstep helper for sweeping and wet mopping",
              "Light utensil rinse and kitchen platform wipe",
              "Bed straightening and living room declutter",
            ],
          },
        ],
      },
      {
        name: "Dish Washing & Kitchen Cleaning",
        slug: "dish-washing-kitchen-cleaning",
        description: "Sink load washing, cookware scrubbing, and stove wipe-down.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/utensil-kitchen-aid-f2bc3e87.webp",
        packages: [
          {
            name: "Washing Dishes & Cleaning Kitchen",
            description: "1-hour dedicated utensil scrub, rinse, and counter cleanup.",
            durationMinutes: 60,
            basePrice: "199",
            discountPrice: "149",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/washing-dishes-cleaning-kitchen-562524da.webp",
            features: [
              "Warm soak for heavy pots and burnt cookware",
              "Sponge gel wash, clean rinse, and rack stacking",
              "Sink basin, faucet, and stove top wipe",
            ],
          },
        ],
      },
      {
        name: "Home Dusting & Clothes Folding",
        slug: "home-dusting-clothes-folding",
        description: "Furniture dusting, bed making, and laundry folding support.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/dusting-clothes-help-1de522c5.webp",
        packages: [
          {
            name: "Furniture Cleaning & Clothes Folding",
            description: "1-hour furniture dusting and washed garment sorting.",
            durationMinutes: 60,
            basePrice: "199",
            discountPrice: "149",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/furniture-cleaning-clothes-folding-bf295974.webp",
            features: [
              "Dry dusting of bedroom and dining furniture",
              "Neatly folding washed laundry into shelf piles",
              "Bed making, cushion fluffing, and room tidy-up",
            ],
          },
        ],
      },
      {
        name: "All Home Tasks Help",
        slug: "all-home-tasks-help",
        description: "Extended 2-hour multi-chore domestic support session.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/all-round-home-helper-8d1fbce5.webp",
        packages: [
          {
            name: "2-Hour Help with Daily Home Tasks",
            description: "Combined sweeping, dishes, dusting, and kitchen counter wipe.",
            durationMinutes: 120,
            basePrice: "399",
            discountPrice: "299",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/2-hour-help-with-daily-home-tasks-76d253f3.webp",
            features: [
              "Flexible mix of sweeping, mopping, dishes, and dusting",
              "Continuous dedicated assistance for 120 minutes",
              "Kitchen counter and sink cleanup before wrap-up",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Electrician, Plumbing & Carpentry",
    slug: "electrician-plumbing-carpentry",
    image: "https://premiumserve.zanthiumtechnosoft.com/media/service-categories/electrician-plumbing-carpentry-50bf25b0.webp",
    isFeatured: true,
    subs: [
      {
        name: "Carpenter",
        slug: "carpenter",
        description: "Door hinges, locks, drawer channels, and shelf mounting.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/carpenter-34affab6.webp",
        packages: [
          {
            name: "Carpenter Inspection & Minor Fix",
            description: "Door alignment, hinge tightening, or lock check visit.",
            durationMinutes: 45,
            basePrice: "149",
            discountPrice: "99",
            isActive: false,
            features: [
              "Trained Premium Serve carpenter with precision hand & power tools",
              "Diagnosis plus minor hinge, latch, or handle adjustment",
              "Upfront spare estimate before any replacement work",
            ],
            addons: [
              ["Extra door hinge replacement", "129"],
            ],
          },
          {
            name: "Furniture Assembly & Wall Mount",
            description: "Flat-pack furniture setup, curtain rods, or shelf drilling.",
            durationMinutes: 60,
            basePrice: "299",
            discountPrice: "249",
            isActive: false,
            features: [
              "Laser-leveled wall marking and anchor drilling",
              "Sturdy assembly of racks, desks, or cabinets",
              "Cleanup of sawdust and packaging debris",
            ],
          },
          {
            name: "Carpenter Visit & Inspection",
            description: "Our carpenter will visit, check the work, take measurements if needed and give you a final quote. Visit charge covers inspection only. Repair, installation and materials are charged extra.",
            durationMinutes: 30,
            basePrice: "199",
            discountPrice: "149",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/carpenter-visit-inspection-55fd6a62.webp",
            features: [
              "Doorstep carpenter visit",
              "Work inspection and measurement",
              "Final cost estimate before any work",
              "Repair and materials not included",
            ],
          },
        ],
      },
      {
        name: "Electrician",
        slug: "electrician",
        description: "Switches, sockets, ceiling fans, MCBs, and home wiring checks.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/electrician-7692afc5.webp",
        packages: [
          {
            name: "Switchboard & Socket Repair",
            description: "Safe replacement of faulty switches, sockets, or regulators.",
            durationMinutes: 30,
            basePrice: "199",
            discountPrice: "149",
            isActive: false,
            features: [
              "Voltage testing and loose-wire terminal tightening",
              "Safe replacement of burnt switch or socket module",
              "30-day workmanship assurance on completed fix",
            ],
          },
          {
            name: "Ceiling Fan Install & Balancing",
            description: "Mounting, wiring hookup, and wobble-free speed check.",
            durationMinutes: 45,
            basePrice: "299",
            discountPrice: "249",
            isActive: false,
            features: [
              "Secure downrod mounting and canopy alignment",
              "Capacitor and regulator wiring connection",
              "Noise and speed performance test",
            ],
            addons: [
              ["Fan box / hook fitting", "149"],
            ],
          },
          {
            name: "Electrician Visit & Inspection",
            description: "Our electrician will visit, inspect the problem and give you a final quote. Visit charge covers inspection only. Repair, installation and parts are charged extra.",
            durationMinutes: 30,
            basePrice: "199",
            discountPrice: "149",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/electrician-visit-inspection-1c3beed9.webp",
            features: [
              "Doorstep electrician visit",
              "Problem inspection and diagnosis",
              "Final cost estimate before any work",
              "Repair and parts not included",
            ],
          },
        ],
      },
      {
        name: "Plumber",
        slug: "plumber",
        description: "Taps, mixers, jet sprays, pipe joints, and drain clearing.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/plumber-af169e11.webp",
        packages: [
          {
            name: "Tap & Mixer Repair / Swap",
            description: "Fix dripping bib taps, angle valves, or basin mixers.",
            durationMinutes: 30,
            basePrice: "199",
            discountPrice: "149",
            isActive: false,
            features: [
              "Spindle/washer replacement or fresh tap fitting",
              "Teflon sealing to stop thread drips",
              "Water pressure and shut-off leak check",
            ],
          },
          {
            name: "Pipe Leakage & Drain Unblock",
            description: "Exposed pipe sealing and sink/floor trap drain clearing.",
            durationMinutes: 60,
            basePrice: "349",
            discountPrice: "299",
            isActive: false,
            features: [
              "Leak source tracing across exposed bathroom/kitchen lines",
              "Pipe joint re-sealing or trap unblocking",
              "Post-fix flow and pressure verification",
            ],
          },
          {
            name: "Plumber Visit & Inspection",
            description: "Our plumber will visit, inspect the problem and give you a final quote. Visit charge covers inspection only. Repair, installation and parts are charged extra.",
            durationMinutes: 30,
            basePrice: "199",
            discountPrice: "149",
            taxPercentage: "0",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/plumber-visit-inspection-25c5aa26.webp",
            features: [
              "Doorstep plumber visit",
              "Leakage and blockage inspection",
              "Final cost estimate before any work",
              "Repair and parts not included",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "AC Services & Appliance Repair",
    slug: "ac-services-appliance-repair",
    image: "https://premiumserve.zanthiumtechnosoft.com/media/service-categories/ac-appliance-care-120a7657.webp",
    isFeatured: true,
    subs: [
      {
        name: "AC Checkup & General Service",
        slug: "ac-checkup-general-service",
        description: "Cooling inspection, filter wash, and foam-jet servicing.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/ac-diagnostics-service-9c1fa26d.webp",
        packages: [
          {
            name: "AC Cooling Check & Problem Finding",
            description: "Full temperature, amperage, PCB, and gas pressure checkup.",
            durationMinutes: 45,
            basePrice: "399",
            discountPrice: "299",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/ac-cooling-check-problem-finding-b17db7ea.webp",
            features: [
              "Airflow temperature differential & compressor amp draw test",
              "Indoor/outdoor PCB, capacitor, and thermistor check",
              "Clear written quote before any repair work begins",
            ],
          },
          {
            name: "Split AC Full Cleaning with Foam Wash",
            description: "Mess-free jacketed high-pressure wash of indoor & outdoor coils.",
            durationMinutes: 60,
            basePrice: "699",
            discountPrice: "549",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/split-ac-full-cleaning-with-foam-wash-1c798a87.webp",
            features: [
              "Waterproof splash jacket protecting adjacent bedroom walls",
              "Foam-jet coil spray, blower wash, and drain line flush",
              "Final cooling and airflow performance check",
            ],
            addons: [
              ["Window AC second unit service", "449"],
            ],
          },
        ],
      },
      {
        name: "AC Gas Filling & Leak Repair",
        slug: "ac-gas-filling-leak-repair",
        description: "Nitrogen pressure testing, flare brazing, and weighed gas refill.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/ac-refrigerant-leak-82311067.webp",
        packages: [
          {
            name: "AC Gas Filling & Leak Checking",
            description: "Leak testing, vacuuming, and pure R32 / R410A / R22 top-up.",
            durationMinutes: 90,
            basePrice: "2999",
            discountPrice: "2499",
            features: [
              "Nitrogen leak detection and flare nut joint tightening",
              "Vacuum pump moisture purge before charging copper lines",
              "Scale-weighed genuine R32, R410A, or R22 refrigerant fill",
            ],
          },
        ],
      },
      {
        name: "AC Fitting & Unfitting",
        slug: "ac-fitting-unfitting",
        description: "Split and window AC mounting, piping connection, and safe removal.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/ac-install-removal-e1eb5f74.webp",
        packages: [
          {
            name: "AC Fitting",
            description: "Levelled indoor plate mount, outdoor stand fix, and test run.",
            durationMinutes: 90,
            basePrice: "1299",
            discountPrice: "1039",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/ac-fitting-6b02c4d9.webp",
            features: [
              "Precision spirit-level wall drilling and bracket mounting",
              "Copper line flare connection and drain slope setup",
              "30-day installation workmanship warranty",
            ],
            addons: [
              ["Window AC installation option", "699"],
            ],
          },
          {
            name: "AC Removing",
            description: "Refrigerant pump-down before dismantling indoor/outdoor units.",
            durationMinutes: 45,
            basePrice: "799",
            discountPrice: "669",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/ac-removing-d9559bd4.webp",
            features: [
              "Compressor pump-down to safely store gas in outdoor unit",
              "Careful pipe uncoupling and wall bracket removal",
              "Unit packed ready for shifting or storage",
            ],
          },
        ],
      },
      {
        name: "Home Appliance Repairs",
        slug: "home-appliance-repairs",
        description: "Diagnosis and repair for washing machines, fridges, and microwaves.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/home-appliance-repairs-0c471adb.webp",
        packages: [
          {
            name: "Washing Machine Repair (Consulting)",
            description: "Front-load and top-load spin, drain, or PCB inspection.",
            durationMinutes: 60,
            basePrice: "349",
            discountPrice: "249",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/washing-machine-repair-consulting-0f4247fe.webp",
            features: [
              "Inlet valve, drain pump, and drum motor diagnosis",
              "Vibration leveling and minor blockage clearing",
              "Transparent spare pricing before replacement",
            ],
          },
          {
            name: "Fridge & Microwave Repair (Consulting)",
            description: "Cooling loss, thermostat, or magnetron fault checkup.",
            durationMinutes: 45,
            basePrice: "299",
            discountPrice: "199",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/fridge-microwave-repair-consulting-a6a1f258.webp",
            features: [
              "Relay, overload protector, and thermostat check",
              "Heating coil and door switch continuity test",
              "Clear repair estimate approved by customer first",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Pest Control",
    slug: "pest-control",
    image: "https://premiumserve.zanthiumtechnosoft.com/media/service-categories/pest-protection-6d01a127.webp",
    subs: [
      {
        name: "Cockroach & Ant Cleaning",
        slug: "cockroach-ant-cleaning",
        description: "Odorless gel baiting and herbal crevice spray for kitchens and baths.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/cockroach-ant-control-2e5aabeb.webp",
        packages: [
          {
            name: "Kitchen & Bathroom Pest Treatment",
            description: "Zero-smell gel dots and cabinet hinge treatment for 1-2 BHK.",
            durationMinutes: 60,
            basePrice: "899",
            discountPrice: "699",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/kitchen-bathroom-pest-treatment-ca148afb.webp",
            features: [
              "Government-approved odorless gel bait in cabinet hinges",
              "Targeted perimeter spray around drains and utility corners",
              "Safe for households with no need to vacate kitchen",
            ],
            addons: [
              ["Upgrade to 3 BHK home", "299"],
            ],
          },
        ],
      },
      {
        name: "White Ant & Bed Bug Cleaning",
        slug: "white-ant-bed-bug-cleaning",
        description: "Drill-fill-seal termite barriers and dual-session bed bug treatment.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/termite-bed-bug-care-d9bb1dbf.webp",
        packages: [
          {
            name: "House Bug and White Ant Treatment",
            description: "Skirting injection barrier protecting wooden doors and wardrobes.",
            durationMinutes: 150,
            basePrice: "3499",
            discountPrice: "2999",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/house-bug-and-white-ant-treatment-f7f9ee60.webp",
            features: [
              "Precision wall-floor junction drilling at 1-ft intervals",
              "Termiticide injection followed by color-matched white cement seal",
              "Wooden frame and wardrobe back-panel protective mist",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Clothes Washing",
    slug: "clothes-washing",
    image: "https://premiumserve.zanthiumtechnosoft.com/media/service-categories/laundry-garment-care-fdd44703.webp",
    isFeatured: true,
    subs: [
      {
        name: "Clothes Washing, Folding & Ironing",
        slug: "clothes-washing-folding-ironing",
        description: "Doorstep pickup, hygienic fabric wash, and crisp steam ironing.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/wash-fold-steam-press-814ab0f8.webp",
        packages: [
          {
            name: "Clothes Washing & Folding (5 Kg)",
            description: "Color-sorted wash, soft-conditioner rinse, and neat fold.",
            durationMinutes: 45,
            basePrice: "449",
            discountPrice: "349",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/clothes-washing-folding-5-kg-c567c2ac.webp",
            features: [
              "Separate dark and light load washing with mild detergent",
              "Tumble dry and hygienic folded packaging",
              "Quick doorstep pickup and 48-hour delivery",
            ],
          },
          {
            name: "Clothes Washing & Ironing (5 Kg)",
            description: "Hygienic wash paired with crease-free steam pressing.",
            durationMinutes: 60,
            basePrice: "599",
            discountPrice: "499",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/clothes-washing-ironing-5-kg-e39ee30f.webp",
            features: [
              "Gentle cycle wash with fabric softener rinse",
              "Temperature-controlled steam press for shirts & trousers",
              "Hanger or crisp folded delivery at your door",
            ],
          },
        ],
      },
      {
        name: "Dry Cleaning & Curtain Washing",
        slug: "dry-cleaning-curtain-washing",
        description: "Delicate solvent cleaning for winterwear, ethnic wear, and drapes.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/dry-clean-curtain-care-f117d22e.webp",
        packages: [
          {
            name: "Winter Clothes & Blazer Cleaning",
            description: "Stain spotting and gentle dry cleaning for 2 heavy garments.",
            durationMinutes: 45,
            basePrice: "599",
            discountPrice: "449",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/winter-clothes-blazer-cleaning-c14817d8.webp",
            features: [
              "Collar, cuff, and spot stain pre-treatment",
              "Fabric-safe solvent clean preserving wool and lining",
              "Steam finishing with protective garment sleeve",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Vehicle & Solar Panel Cleaning",
    slug: "vehicle-solar-panel-cleaning",
    image: "https://premiumserve.zanthiumtechnosoft.com/media/service-categories/solar-auto-office-wash-9eb1acd6.webp",
    subs: [
      {
        name: "Solar Panel Washing",
        slug: "solar-panel-washing",
        description: "Spot-free soft-brush rooftop PV panel wash for peak output.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/solar-panel-cleaning-f63bbf0e.webp",
        packages: [
          {
            name: "Home Solar Panel Washing (Up to 5 kW)",
            description: "Non-abrasive de-ionized water rinse and soft squeegee finish.",
            durationMinutes: 60,
            basePrice: "799",
            discountPrice: "599",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/home-solar-panel-washing-up-to-5-kw-4ba6e479.webp",
            features: [
              "Early-morning cool-panel wash avoiding thermal shock",
              "Soft microfiber solar brush removing bird droppings & dust",
              "Frame rail wipe and visual junction box check",
            ],
            addons: [
              ["Extra 5 kW array capacity", "499"],
            ],
          },
        ],
      },
      {
        name: "Car Washing at Home",
        slug: "car-washing-at-home",
        description: "Water-efficient foam exterior wash and interior vacuum detailing.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/doorstep-car-care-d9716c84.webp",
        packages: [
          {
            name: "Car Foam Wash & Inside Cleaning",
            description: "Complete exterior foam wash, mat scrub, and cabin vacuum.",
            durationMinutes: 60,
            basePrice: "699",
            discountPrice: "499",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/car-foam-wash-inside-cleaning-982f623a.webp",
            features: [
              "pH-neutral snow foam wash and microfiber swirl-free dry",
              "Deep cabin vacuuming of seats, floor mats, and boot",
              "Dashboard UV dressing and tire sidewall shine",
            ],
            addons: [
              ["SUV / 7-seater upgrade", "199"],
            ],
          },
        ],
      },
      {
        name: "Office & Shop Cleaning",
        slug: "office-shop-cleaning",
        description: "Workstation sanitization, glass wiping, and carpet care for offices.",
        image: "https://premiumserve.zanthiumtechnosoft.com/media/service-sub-categories/commercial-office-care-152ea55c.webp",
        packages: [
          {
            name: "Complete Small Office Cleaning (Up to 1000 Sq Ft)",
            description: "Desks, conference glass, pantry, and washroom deep cleaning.",
            durationMinutes: 180,
            basePrice: "2999",
            discountPrice: "2499",
            image: "https://premiumserve.zanthiumtechnosoft.com/media/service-packages/complete-small-office-cleaning-up-to-1000-sq-ft-3a0fbd0f.webp",
            features: [
              "Desk, chair, and partition glass streak-free wipe",
              "Floor machine scrub and reception carpet vacuuming",
              "Office pantry counter and shared washroom sanitization",
            ],
          },
        ],
      },
    ],
  },
];

async function getOrInsert<T extends { id: string }>(
  find: () => Promise<T[]>,
  insert: () => Promise<T[]>
): Promise<{ row: T; created: boolean }> {
  const [existing] = await find();
  if (existing) {
    return { row: existing, created: false };
  }
  const [row] = await insert();
  if (!row) {
    throw new Error("Insert returned no row");
  }
  return { row, created: true };
}

export type SeedImageFolder =
  | "service-categories"
  | "service-sub-categories"
  | "service-packages";

export type SeedCatalogOptions = {
  /**
   * Optional local-asset uploader. Return a CDN URL to store for this item,
   * or `undefined` if no local image was provided (keeps fallback / existing DB URL).
   */
  resolveImage?: (folder: SeedImageFolder, slug: string) => Promise<string | undefined>;
  /** When true, existing DB rows also get their `image` column updated if `resolveImage` returns a URL. */
  updateExistingImages?: boolean;
};

// oxlint-disable-next-line typescript/no-explicit-any
export async function seedCatalog(
  db: PostgresJsDatabase<any>,
  options: SeedCatalogOptions = {}
): Promise<{
  categories: number;
  subCategories: number;
  packages: number;
  imagesUpdated: number;
  totalCreated: number;
}> {
  let categories = 0;
  let subCategories = 0;
  let packages = 0;
  let imagesUpdated = 0;

  const { resolveImage, updateExistingImages = false } = options;

  for (const [i, cat] of catalog.entries()) {
    // oxlint-disable-next-line eslint/no-await-in-loop
    const catResolvedImage = await resolveImage?.("service-categories", cat.slug);

    // oxlint-disable-next-line eslint/no-await-in-loop
    const c = await getOrInsert(
      async () =>
        await db
          .select()
          .from(serviceCategories)
          .where(
            or(
              eq(serviceCategories.slug, cat.slug),
              eq(serviceCategories.name, cat.name)
            )
          ),
      async () =>
        await db
          .insert(serviceCategories)
          .values({
            name: cat.name,
            slug: cat.slug,
            icon: cat.icon ?? "",
            image: catResolvedImage ?? cat.image ?? null,
            isFeatured: cat.isFeatured ?? false,
            isActive: cat.isActive ?? true,
            sortOrder: i,
          })
          .returning()
    );
    if (c.created) {
      categories += 1;
    } else if (
      updateExistingImages &&
      catResolvedImage !== undefined &&
      c.row.image !== catResolvedImage
    ) {
      // oxlint-disable-next-line eslint/no-await-in-loop
      await db
        .update(serviceCategories)
        .set({ image: catResolvedImage })
        .where(eq(serviceCategories.id, c.row.id));
      imagesUpdated += 1;
    }

    for (const sub of cat.subs) {
      // oxlint-disable-next-line eslint/no-await-in-loop
      const subResolvedImage = await resolveImage?.(
        "service-sub-categories",
        sub.slug
      );

      // oxlint-disable-next-line eslint/no-await-in-loop
      const s = await getOrInsert(
        async () =>
          await db
            .select()
            .from(serviceSubCategories)
            .where(
              or(
                eq(serviceSubCategories.slug, sub.slug),
                and(
                  eq(serviceSubCategories.categoryId, c.row.id),
                  eq(serviceSubCategories.name, sub.name)
                )
              )
            ),
        async () =>
          await db
            .insert(serviceSubCategories)
            .values({
              categoryId: c.row.id,
              name: sub.name,
              slug: sub.slug,
              description: sub.description ?? null,
              image: subResolvedImage ?? sub.image ?? null,
              isActive: sub.isActive ?? true,
            })
            .returning()
      );
      if (s.created) {
        subCategories += 1;
      } else if (
        updateExistingImages &&
        subResolvedImage !== undefined &&
        s.row.image !== subResolvedImage
      ) {
        // oxlint-disable-next-line eslint/no-await-in-loop
        await db
          .update(serviceSubCategories)
          .set({ image: subResolvedImage })
          .where(eq(serviceSubCategories.id, s.row.id));
        imagesUpdated += 1;
      }

      for (const pkg of sub.packages) {
        // oxlint-disable-next-line eslint/no-await-in-loop
        const pkgResolvedImage = await resolveImage?.(
          "service-packages",
          slugify(pkg.name)
        );

        // oxlint-disable-next-line eslint/no-await-in-loop
        const existing = await db
          .select()
          .from(servicePackages)
          .where(eq(servicePackages.subcategoryId, s.row.id));
        const existingPkg = existing.find((p) => p.name === pkg.name);
        if (existingPkg) {
          if (
            updateExistingImages &&
            pkgResolvedImage !== undefined &&
            existingPkg.image !== pkgResolvedImage
          ) {
            // oxlint-disable-next-line eslint/no-await-in-loop
            await db
              .update(servicePackages)
              .set({ image: pkgResolvedImage })
              .where(eq(servicePackages.id, existingPkg.id));
            imagesUpdated += 1;
          }
          continue;
        }

        // oxlint-disable-next-line eslint/no-await-in-loop
        const [createdPkg] = await db
          .insert(servicePackages)
          .values({
            subcategoryId: s.row.id,
            name: pkg.name,
            description: pkg.description ?? null,
            durationMinutes: pkg.durationMinutes,
            basePrice: pkg.basePrice,
            discountPrice: pkg.discountPrice ?? null,
            ...(pkg.taxPercentage === undefined
              ? {}
              : { taxPercentage: pkg.taxPercentage }),
            image: pkgResolvedImage ?? pkg.image ?? null,
            isFeatured: pkg.isFeatured ?? false,
            isActive: pkg.isActive ?? true,
          })
          .returning();

        if (!createdPkg) {
          throw new Error(`Failed to insert package: ${pkg.name}`);
        }
        packages += 1;

        const inserts: Promise<unknown>[] = [
          db.insert(packageFeatures).values(
            pkg.features.map((title, displayOrder) => ({
              packageId: createdPkg.id,
              title,
              displayOrder,
            }))
          ),
        ];

        if (pkg.addons && pkg.addons.length > 0) {
          inserts.push(
            db.insert(packageAddons).values(
              pkg.addons.map(([name, price, isActive]) => ({
                packageId: createdPkg.id,
                name,
                price,
                isActive: isActive ?? true,
              }))
            )
          );
        }

        // oxlint-disable-next-line eslint/no-await-in-loop
        await Promise.all(inserts);
      }
    }
  }

  return {
    categories,
    subCategories,
    packages,
    imagesUpdated,
    totalCreated: categories + subCategories + packages,
  };
}
