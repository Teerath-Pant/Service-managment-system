import { and, eq, or } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";

import {
  packageAddons,
  packageFeatures,
  serviceCategories,
  servicePackages,
  serviceSubCategories,
} from "./schema";

export type SeedPackage = {
  name: string;
  description: string;
  durationMinutes: number;
  basePrice: string;
  discountPrice?: string;
  isFeatured?: boolean;
  features: string[];
  addons?: [string, string][];
};

export type SeedSubCategory = {
  name: string;
  slug: string;
  description: string;
  packages: SeedPackage[];
};

export type SeedCategory = {
  name: string;
  slug: string;
  icon: string;
  isFeatured?: boolean;
  subs: SeedSubCategory[];
};

export const catalog: SeedCategory[] = [
  {
    name: "Quick Home Help",
    slug: "quick-home-help",
    icon: "⚡",
    isFeatured: true,
    subs: [
      {
        name: "Sweep & Mop Assist",
        slug: "quick-sweep-mop",
        description: "Rapid hourly floor sweeping, wet mopping, and tidy-up help.",
        packages: [
          {
            name: "Rapid Floor Sweep & Wet Mop",
            description: "Quick 1-hour floor care covering rooms, hallways, and balconies.",
            durationMinutes: 60,
            basePrice: "199",
            discountPrice: "149",
            isFeatured: true,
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
        name: "Laundry Folding & Linen",
        slug: "quick-laundry-folding",
        description: "On-demand clothes folding, drying rack help, and bed reset.",
        packages: [
          {
            name: "Clothes Folding & Wardrobe Reset",
            description: "Focused 60-minute garment folding, hanger sorting, and linen swap.",
            durationMinutes: 60,
            basePrice: "199",
            discountPrice: "149",
            features: [
              "One full hour of neat garment folding and closet stacking",
              "Hanging washed clothes or clearing drying stands",
              "Fresh bedsheet spread and pillow cover swap",
            ],
            addons: [["Extra wardrobe shelf organize", "79"]],
          },
        ],
      },
      {
        name: "Daily Chore Support",
        slug: "quick-daily-chores",
        description: "Flexible hourly domestic assistance for everyday household tasks.",
        packages: [
          {
            name: "Flexible 60-Min Household Helper",
            description: "Custom hourly assistance tailored to routine home upkeep.",
            durationMinutes: 60,
            basePrice: "229",
            discountPrice: "169",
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
    name: "Home Deep Cleaning",
    slug: "home-deep-cleaning",
    icon: "🧹",
    isFeatured: true,
    subs: [
      {
        name: "Furnished Flat Care",
        slug: "furnished-flat-care",
        description: "Full top-to-bottom cleaning for occupied apartments.",
        packages: [
          {
            name: "Furnished Flat Intensive Clean",
            description: "Detailed deep clean of rooms, bathrooms, kitchen, and fixtures.",
            durationMinutes: 180,
            basePrice: "3499",
            discountPrice: "2499",
            isFeatured: true,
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
            name: "Furnished Flat Standard Refresh",
            description: "Routine maintenance cleaning for furnished homes.",
            durationMinutes: 120,
            basePrice: "2499",
            discountPrice: "1499",
            features: [
              "Thorough dry vacuuming and mopping of all rooms",
              "Washroom tile wipe-down and kitchen platform clean",
              "Cobweb clearing and surface dusting of tables and shelves",
            ],
            addons: [["Upgrade to 2 BHK size", "799"]],
          },
        ],
      },
      {
        name: "Vacant Flat Care",
        slug: "vacant-flat-care",
        description: "Move-in and move-out deep sanitation for empty apartments.",
        packages: [
          {
            name: "Vacant Flat Move-In Intensive",
            description: "Deep scrubbing of empty rooms, empty cupboards, and balconies.",
            durationMinutes: 120,
            basePrice: "2999",
            discountPrice: "1999",
            features: [
              "Single-disc floor scrubbing across vacant rooms and halls",
              "Interior wipe of empty wardrobes, kitchen cabinets, and lofts",
              "Window glass, grille, and switchboard stain removal",
            ],
            addons: [["Upgrade to 2 BHK empty flat", "899"]],
          },
          {
            name: "Vacant Flat Essential Clean",
            description: "Quick broom, wet mop, and washroom rinse for vacant flats.",
            durationMinutes: 120,
            basePrice: "2199",
            discountPrice: "1299",
            features: [
              "Full sweep, mopping, and balcony wash for empty units",
              "Wiping of doors, window sills, and accessible storage racks",
              "Bathroom floor, basin, and WC sanitization",
            ],
          },
        ],
      },
      {
        name: "Furnished Villa Care",
        slug: "furnished-villa-care",
        description: "Multi-level deep cleaning for occupied independent homes and villas.",
        packages: [
          {
            name: "Furnished Villa Complete Overhaul",
            description: "Comprehensive multi-room, staircase, and terrace deep cleaning.",
            durationMinutes: 300,
            basePrice: "6999",
            discountPrice: "5999",
            features: [
              "Deep scrubbing across bedrooms, living zones, and internal stairs",
              "Full kitchen cabinet exterior degrease and bathroom descaling",
              "Detailed wipe-down of doors, windows, fans, and wood trim",
            ],
            addons: [["Extra terrace/porch wash", "699"]],
          },
          {
            name: "Furnished Villa Routine Care",
            description: "Scheduled full-home upkeep for furnished villas.",
            durationMinutes: 180,
            basePrice: "3999",
            discountPrice: "3499",
            features: [
              "Dry dusting, vacuuming, and disinfecting floor mopping",
              "Staircase railing, balcony, and glass partition wipe",
              "Surface polish for dining tables, consoles, and shelving",
            ],
          },
        ],
      },
      {
        name: "Vacant Villa Care",
        slug: "vacant-villa-care",
        description: "Pre-occupancy deep wash for unfurnished villas and bungalows.",
        packages: [
          {
            name: "Vacant Villa Rapid Sweep & Wash",
            description: "Fast turnaround sweep and disinfectant wash for empty villas.",
            durationMinutes: 180,
            basePrice: "3499",
            discountPrice: "2899",
            features: [
              "Full-house dust removal across rooms, halls, and terraces",
              "Antibacterial wet mopping on all floor levels",
              "Quick chemical wash of toilets, basins, and bath tiles",
            ],
          },
          {
            name: "Vacant Villa Deep Restoration",
            description: "Heavy-duty scrubbing for newly built or empty villas.",
            durationMinutes: 240,
            basePrice: "4999",
            discountPrice: "4499",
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
    name: "Bathroom Sanitization",
    slug: "bathroom-sanitization",
    icon: "🛁",
    isFeatured: true,
    subs: [
      {
        name: "Intensive Bath Descaling",
        slug: "intensive-bath-descaling",
        description: "Machine scrubbing, hard-water scale removal, and grout brightening.",
        packages: [
          {
            name: "Machine-Scrubbed Bath Deep Clean",
            description: "Deep tile, tap, and glass enclosure restoration per bathroom.",
            durationMinutes: 40,
            basePrice: "599",
            discountPrice: "499",
            isFeatured: true,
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
        name: "Routine Washroom Refresh",
        slug: "routine-washroom-refresh",
        description: "Gentle acid-free manual tile wash and everyday hygiene care.",
        packages: [
          {
            name: "Standard Washroom Hygiene Clean",
            description: "Thorough manual scrub for regular weekly washroom upkeep.",
            durationMinutes: 30,
            basePrice: "499",
            discountPrice: "299",
            features: [
              "Antibacterial scrub of toilet bowl, basin, and floor tiles",
              "Soap scum removal from shower zone and shelf corners",
              "Streak-free mirror and chrome fixture wipe",
            ],
            addons: [["Additional bathroom", "269"]],
          },
        ],
      },
      {
        name: "Bath Mini Fixes",
        slug: "bath-mini-fixes",
        description: "Targeted add-on cleanups for basins, commodes, and shower glass.",
        packages: [
          {
            name: "Basin, Tap & Mirror Descale",
            description: "Focused mineral deposit and soap residue cleanup on vanity areas.",
            durationMinutes: 25,
            basePrice: "199",
            discountPrice: "149",
            features: [
              "Ceramic washbasin stain and toothpaste residue scrub",
              "Chrome faucet and drain strainer scale removal",
              "Crystal-clear mirror and glass ledge polishing",
            ],
          },
          {
            name: "Commode & Jet Spray Sanitization",
            description: "Deep under-rim descaling and germicidal seat disinfection.",
            durationMinutes: 30,
            basePrice: "249",
            discountPrice: "199",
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
    name: "Sofa & Upholstery Care",
    slug: "sofa-upholstery-care",
    icon: "🛋️",
    subs: [
      {
        name: "Couch & Sofa Care",
        slug: "couch-sofa-care",
        description: "Dry vacuuming and foam injection-extraction for fabric seating.",
        packages: [
          {
            name: "Sofa Dry Vacuum Refresh",
            description: "High-suction dust, crumb, and pet-hair extraction per 3 seats.",
            durationMinutes: 30,
            basePrice: "249",
            discountPrice: "199",
            features: [
              "Deep HEPA vacuuming of seat cushions, arms, and backrests",
              "Crevice cleaning for crumbs, lint, and pet hair",
              "Dry wipe of removable cushions and wooden frame legs",
            ],
            addons: [["Extra sofa seat", "69"]],
          },
          {
            name: "Sofa & Cushion Deep Extraction",
            description: "Fabric-safe foam shampooing and wet vacuum extraction.",
            durationMinutes: 60,
            basePrice: "399",
            discountPrice: "249",
            features: [
              "Pre-vacuuming plus gentle spot treatment on stains",
              "pH-neutral upholstery shampooing and moisture extraction",
              "Cushion sanitization with quick-dry finish",
            ],
            addons: [["Extra sofa seat", "89"]],
          },
        ],
      },
      {
        name: "Rug & Carpet Care",
        slug: "rug-carpet-care",
        description: "Deep fiber washing and odor neutralization for area rugs.",
        packages: [
          {
            name: "Carpet Shampoo & Extraction",
            description: "Thorough pile brushing and wet extraction for living room rugs.",
            durationMinutes: 45,
            basePrice: "399",
            discountPrice: "299",
            features: [
              "Edge-to-edge dust extraction from carpet weave",
              "Soft-brush foam shampooing to lift trapped grime",
              "High-suction water recovery for faster air drying",
            ],
          },
        ],
      },
      {
        name: "Mattress Sanitization",
        slug: "mattress-sanitization",
        description: "Allergen, dust-mite, and stain reduction for single or double beds.",
        packages: [
          {
            name: "Bed & Mattress Deep Clean",
            description: "Dual-side vacuuming and fabric-safe deodorizing treatment.",
            durationMinutes: 40,
            basePrice: "499",
            discountPrice: "399",
            features: [
              "High-powered dust-mite and dead-skin vacuum extraction",
              "Headboard and side-rail upholstery spot cleaning",
              "Fresh antibacterial mist for odor control",
            ],
            addons: [["King-size upgrade", "149"]],
          },
        ],
      },
      {
        name: "Dining & Accent Chairs",
        slug: "dining-accent-chairs",
        description: "Spot removal and upholstery refresh for fabric dining chairs.",
        packages: [
          {
            name: "Upholstered Chair Clean (Set of 4)",
            description: "Foam scrub and stain lift for fabric dining or study chairs.",
            durationMinutes: 30,
            basePrice: "299",
            discountPrice: "199",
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
    name: "Kitchen Care & Degreasing",
    slug: "kitchen-care",
    icon: "🍳",
    subs: [
      {
        name: "Heavy Kitchen Degreasing",
        slug: "heavy-kitchen-degreasing",
        description: "Deep grease removal for tiles, cabinets, exhaust, and chimney.",
        packages: [
          {
            name: "Complete Kitchen + Chimney Clean",
            description: "Full oil-cut degreasing of slabs, backsplash, cabinets, and hood.",
            durationMinutes: 120,
            basePrice: "1499",
            discountPrice: "1199",
            isFeatured: true,
            features: [
              "Hot degreasing of cooking platform, sink, and wall tiles",
              "Interior/exterior cleaning of accessible modular cabinets",
              "Chimney hood wipe-down and removable baffle filter degrease",
            ],
            addons: [["Loft top cleaning", "199"]],
          },
          {
            name: "Complete Kitchen Clean (No Chimney)",
            description: "Deep grease and grime cleanup across slabs, tiles, and storage.",
            durationMinutes: 90,
            basePrice: "1499",
            discountPrice: "999",
            features: [
              "Degreasing of kitchen counters, sinks, taps, and wall tiles",
              "Cleaning of cabinet fronts and empty storage racks",
              "Floor machine scrubbing and corner cobweb removal",
            ],
          },
        ],
      },
      {
        name: "Routine Kitchen Hygiene",
        slug: "routine-kitchen-hygiene",
        description: "Regular upkeep for countertops, cabinet faces, and appliances.",
        packages: [
          {
            name: "Standard Kitchen + Hood Wipe",
            description: "Periodic hygiene refresh covering slabs, fronts, and chimney exterior.",
            durationMinutes: 60,
            basePrice: "899",
            discountPrice: "599",
            features: [
              "Food-safe degreasing of hob counter, backsplash, and sink",
              "Wipe-down of modular shutters and shelf exteriors",
              "Outer chimney body and basic filter surface clean",
            ],
          },
          {
            name: "Everyday Kitchen Refresh",
            description: "Quick 1-hour wipe and sanitize for tidy daily kitchens.",
            durationMinutes: 60,
            basePrice: "799",
            discountPrice: "499",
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
        packages: [
          {
            name: "Single-Door Fridge Sanitization",
            description: "Shelf, crisper tray, and rubber gasket antibacterial wash.",
            durationMinutes: 40,
            basePrice: "449",
            discountPrice: "199",
            features: [
              "Deep interior wash using food-safe mild cleanser",
              "Cleaning of removable shelves, egg trays, and freezer box",
              "Door seal gasket wipe and exterior polish",
            ],
          },
          {
            name: "Double-Door Fridge Sanitization",
            description: "Complete cleaning of both freezer and fresh-food compartments.",
            durationMinutes: 60,
            basePrice: "599",
            discountPrice: "299",
            features: [
              "Full wipe-down of twin compartments and air vents",
              "Washing of glass shelves, vegetable bins, and bottle racks",
              "Magnetic door gasket cleanup and odor neutralization",
            ],
          },
        ],
      },
      {
        name: "Kitchen Mini Fixes",
        slug: "kitchen-mini-fixes",
        description: "Quick add-on cleaning for sinks, exhaust fans, and gas stoves.",
        packages: [
          {
            name: "Kitchen Sink & Drain Polish",
            description: "Scale removal and buffing for steel or quartz sink basins.",
            durationMinutes: 25,
            basePrice: "269",
            discountPrice: "199",
            features: [
              "Deep scrub of sink basin walls and corners",
              "Strainer basket descaling and drain odor flush",
              "Kitchen mixer tap chrome shine",
            ],
          },
          {
            name: "Exhaust Fan Grease Wash",
            description: "Alkaline soak and scrub for sticky exhaust blades and louver.",
            durationMinutes: 35,
            basePrice: "329",
            discountPrice: "149",
            features: [
              "Grease-cut soak and scrub of fan blades",
              "Outer frame and louver degreasing",
              "Restores smooth kitchen air extraction",
            ],
          },
          {
            name: "Gas Stove & Hob Deep Clean",
            description: "Burner ring degreasing and scratch-free glass or steel polish.",
            durationMinutes: 25,
            basePrice: "199",
            discountPrice: "99",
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
    name: "Home Painting & Polish",
    slug: "home-painting",
    icon: "🎨",
    isFeatured: true,
    subs: [
      {
        name: "Complete Home Repainting",
        slug: "complete-home-repainting",
        description: "Full interior wall and ceiling repainting with clean floor masking.",
        packages: [
          {
            name: "Full Home Walls & Ceiling Coat",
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
            name: "Rental Express Repaint",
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
        name: "Single Room & Ceiling",
        slug: "single-room-painting",
        description: "Targeted single-bedroom, living room, or ceiling repainting.",
        packages: [
          {
            name: "Single Room Full Makeover",
            description: "Walls and ceiling refresh for one bedroom or living zone.",
            durationMinutes: 360,
            basePrice: "2999",
            discountPrice: "2499",
            features: [
              "Complete masking of bed, wardrobe, and flooring",
              "Old flaking scrape, crack fill, and putty smoothing",
              "Two rich coats of branded interior emulsion",
            ],
          },
          {
            name: "Ceiling Whitewash & Anti-Fungal",
            description: "Bright ultra-matte ceiling finish with damp-resistant barrier.",
            durationMinutes: 180,
            basePrice: "1599",
            discountPrice: "1299",
            features: [
              "High-reflectance bright white ceiling coat",
              "Anti-fungal and mild moisture protection layer",
              "Masking of ceiling fans and light fixtures",
            ],
          },
        ],
      },
      {
        name: "Damp Proofing & Putty",
        slug: "waterproofing-wall-putty",
        description: "Seepage barriers, white-cement putty, and hairline crack treatment.",
        packages: [
          {
            name: "Anti-Damp Wall Waterproof Seal",
            description: "Moisture check, loose paint removal, and elastomeric waterproofing.",
            durationMinutes: 240,
            basePrice: "2299",
            discountPrice: "1899",
            features: [
              "Moisture meter wall inspection to trace damp zones",
              "Complete scraping of bubbling paint and salt efflorescence",
              "Two fiber-reinforced waterproof sealant coats",
            ],
          },
          {
            name: "Dual-Coat Wall Putty & Sanding",
            description: "Smooth wall leveling with dust-controlled orbital disc sanding.",
            durationMinutes: 300,
            basePrice: "1999",
            discountPrice: "1599",
            features: [
              "Polymer-modified white cement putty for strong bond",
              "Double skim coats for crisp surface flatness",
              "Fine mechanical sanding for paint-ready finish",
            ],
          },
        ],
      },
      {
        name: "Feature Wall Textures",
        slug: "feature-wall-textures",
        description: "Metallic finishes, geometric stencils, and designer accent walls.",
        packages: [
          {
            name: "Metallic Designer Accent Wall",
            description: "Artisan textured base coat sealed with subtle metallic glaze.",
            durationMinutes: 300,
            basePrice: "4299",
            discountPrice: "3499",
            features: [
              "Heavy-body textured base applied by trained artisan",
              "Custom comb or spatula pattern styling",
              "Washable protective metallic top glaze",
            ],
          },
          {
            name: "Geometric Stencil Accent Wall",
            description: "Precision multi-tone stencil artwork on one focal wall.",
            durationMinutes: 240,
            basePrice: "2799",
            discountPrice: "2299",
            features: [
              "Crisp laser-cut geometric stencil layout",
              "Bleed-free multi-shade sponge and roller work",
              "Matte or satin protective top sealer",
            ],
          },
        ],
      },
      {
        name: "Wood & Grill Enamel",
        slug: "wood-metal-enamel",
        description: "PU wood polish for doors and rust-shield enamel for window grills.",
        packages: [
          {
            name: "Wooden Door PU / Melamine Polish",
            description: "Natural grain sanding, stain toning, and satin protective coat.",
            durationMinutes: 240,
            basePrice: "1499",
            discountPrice: "1199",
            features: [
              "Thorough sanding down to smooth wood grain",
              "Custom wood tint (Teak, Walnut, or Natural Oak)",
              "Durable gloss or matte melamine/PU topcoat",
            ],
          },
          {
            name: "Window Grill & Railing Enamel",
            description: "Rust scraping, red-oxide primer, and tough gloss enamel finish.",
            durationMinutes: 180,
            basePrice: "1099",
            discountPrice: "899",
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
    name: "Daily Home Helper",
    slug: "daily-home-helper",
    icon: "🏡",
    subs: [
      {
        name: "Sweep & Mop Session",
        slug: "helper-sweep-mop",
        description: "Trusted background-checked helper for floors and routine upkeep.",
        packages: [
          {
            name: "Standard Home Helper (1 Hour)",
            description: "Floor sweeping, mopping, and light surface tidying.",
            durationMinutes: 60,
            basePrice: "199",
            discountPrice: "149",
            features: [
              "Verified doorstep helper for sweeping and wet mopping",
              "Light utensil rinse and kitchen platform wipe",
              "Bed straightening and living room declutter",
            ],
          },
        ],
      },
      {
        name: "Utensil & Kitchen Aid",
        slug: "helper-dishwashing-kitchen",
        description: "Sink load washing, cookware scrubbing, and stove wipe-down.",
        packages: [
          {
            name: "Kitchen Dish & Counter Helper",
            description: "1-hour dedicated utensil scrub, rinse, and counter cleanup.",
            durationMinutes: 60,
            basePrice: "199",
            discountPrice: "149",
            features: [
              "Warm soak for heavy pots and burnt cookware",
              "Sponge gel wash, clean rinse, and rack stacking",
              "Sink basin, faucet, and stove top wipe",
            ],
          },
        ],
      },
      {
        name: "Dusting & Clothes Help",
        slug: "helper-dusting-folding",
        description: "Furniture dusting, bed making, and laundry folding support.",
        packages: [
          {
            name: "Dusting & Wardrobe Folding Aid",
            description: "1-hour furniture dusting and washed garment sorting.",
            durationMinutes: 60,
            basePrice: "199",
            discountPrice: "149",
            features: [
              "Dry dusting of bedroom and dining furniture",
              "Neatly folding washed laundry into shelf piles",
              "Bed making, cushion fluffing, and room tidy-up",
            ],
          },
        ],
      },
      {
        name: "All-Round Home Helper",
        slug: "helper-full-house",
        description: "Extended 2-hour multi-chore domestic support session.",
        packages: [
          {
            name: "2-Hour Multi-Chore Home Helper",
            description: "Combined sweeping, dishes, dusting, and kitchen counter wipe.",
            durationMinutes: 120,
            basePrice: "399",
            discountPrice: "299",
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
    icon: "🔧",
    isFeatured: true,
    subs: [
      {
        name: "Carpentry & Woodwork",
        slug: "carpentry-woodwork",
        description: "Door hinges, locks, drawer channels, and shelf mounting.",
        packages: [
          {
            name: "Carpenter Inspection & Minor Fix",
            description: "Door alignment, hinge tightening, or lock check visit.",
            durationMinutes: 45,
            basePrice: "149",
            discountPrice: "99",
            features: [
              "Trained Premium Serve carpenter with precision hand & power tools",
              "Diagnosis plus minor hinge, latch, or handle adjustment",
              "Upfront spare estimate before any replacement work",
            ],
            addons: [["Extra door hinge replacement", "129"]],
          },
          {
            name: "Furniture Assembly & Wall Mount",
            description: "Flat-pack furniture setup, curtain rods, or shelf drilling.",
            durationMinutes: 60,
            basePrice: "299",
            discountPrice: "249",
            features: [
              "Laser-leveled wall marking and anchor drilling",
              "Sturdy assembly of racks, desks, or cabinets",
              "Cleanup of sawdust and packaging debris",
            ],
          },
        ],
      },
      {
        name: "Electrical & Switchgear",
        slug: "electrical-switchgear",
        description: "Switches, sockets, ceiling fans, MCBs, and home wiring checks.",
        packages: [
          {
            name: "Switchboard & Socket Repair",
            description: "Safe replacement of faulty switches, sockets, or regulators.",
            durationMinutes: 30,
            basePrice: "199",
            discountPrice: "149",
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
            features: [
              "Secure downrod mounting and canopy alignment",
              "Capacitor and regulator wiring connection",
              "Noise and speed performance test",
            ],
            addons: [["Fan box / hook fitting", "149"]],
          },
        ],
      },
      {
        name: "Plumbing & Leak Fixes",
        slug: "plumbing-leak-fixes",
        description: "Taps, mixers, jet sprays, pipe joints, and drain clearing.",
        packages: [
          {
            name: "Tap & Mixer Repair / Swap",
            description: "Fix dripping bib taps, angle valves, or basin mixers.",
            durationMinutes: 30,
            basePrice: "199",
            discountPrice: "149",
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
            features: [
              "Leak source tracing across exposed bathroom/kitchen lines",
              "Pipe joint re-sealing or trap unblocking",
              "Post-fix flow and pressure verification",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "AC & Appliance Care",
    slug: "ac-appliance-care",
    icon: "❄️",
    isFeatured: true,
    subs: [
      {
        name: "AC Diagnostics & Service",
        slug: "ac-diagnostics-service",
        description: "Cooling inspection, filter wash, and foam-jet servicing.",
        packages: [
          {
            name: "AC Cooling & Error Inspection",
            description: "Full temperature, amperage, PCB, and gas pressure checkup.",
            durationMinutes: 45,
            basePrice: "399",
            discountPrice: "299",
            isFeatured: true,
            features: [
              "Airflow temperature differential & compressor amp draw test",
              "Indoor/outdoor PCB, capacitor, and thermistor check",
              "Clear written quote before any repair work begins",
            ],
          },
          {
            name: "Foam-Jet Split AC Deep Wash",
            description: "Mess-free jacketed high-pressure wash of indoor & outdoor coils.",
            durationMinutes: 60,
            basePrice: "699",
            discountPrice: "549",
            features: [
              "Waterproof splash jacket protecting adjacent bedroom walls",
              "Foam-jet coil spray, blower wash, and drain line flush",
              "Final cooling and airflow performance check",
            ],
            addons: [["Window AC second unit service", "449"]],
          },
        ],
      },
      {
        name: "AC Refrigerant & Leak",
        slug: "ac-refrigerant-leak",
        description: "Nitrogen pressure testing, flare brazing, and weighed gas refill.",
        packages: [
          {
            name: "AC Gas Refill & Leak Check",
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
        name: "AC Install & Removal",
        slug: "ac-install-removal",
        description: "Split and window AC mounting, piping connection, and safe removal.",
        packages: [
          {
            name: "Split / Window AC Installation",
            description: "Levelled indoor plate mount, outdoor stand fix, and test run.",
            durationMinutes: 90,
            basePrice: "1299",
            discountPrice: "1039",
            features: [
              "Precision spirit-level wall drilling and bracket mounting",
              "Copper line flare connection and drain slope setup",
              "30-day installation workmanship warranty",
            ],
            addons: [["Window AC installation option", "699"]],
          },
          {
            name: "Safe Gas-Lock AC Uninstallation",
            description: "Refrigerant pump-down before dismantling indoor/outdoor units.",
            durationMinutes: 45,
            basePrice: "799",
            discountPrice: "669",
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
        packages: [
          {
            name: "Washing Machine Checkup & Fix",
            description: "Front-load and top-load spin, drain, or PCB inspection.",
            durationMinutes: 60,
            basePrice: "349",
            discountPrice: "249",
            features: [
              "Inlet valve, drain pump, and drum motor diagnosis",
              "Vibration leveling and minor blockage clearing",
              "Transparent spare pricing before replacement",
            ],
          },
          {
            name: "Refrigerator & Microwave Inspection",
            description: "Cooling loss, thermostat, or magnetron fault checkup.",
            durationMinutes: 45,
            basePrice: "299",
            discountPrice: "199",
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
    name: "Pest Protection",
    slug: "pest-protection",
    icon: "🛡️",
    subs: [
      {
        name: "Cockroach & Ant Control",
        slug: "cockroach-ant-control",
        description: "Odorless gel baiting and herbal crevice spray for kitchens and baths.",
        packages: [
          {
            name: "Kitchen & Bath Gel Pest Shield",
            description: "Zero-smell gel dots and cabinet hinge treatment for 1-2 BHK.",
            durationMinutes: 60,
            basePrice: "899",
            discountPrice: "699",
            features: [
              "Government-approved odorless gel bait in cabinet hinges",
              "Targeted perimeter spray around drains and utility corners",
              "Safe for households with no need to vacate kitchen",
            ],
            addons: [["Upgrade to 3 BHK home", "299"]],
          },
        ],
      },
      {
        name: "Termite & Bed Bug Care",
        slug: "termite-bedbug-care",
        description: "Drill-fill-seal termite barriers and dual-session bed bug treatment.",
        packages: [
          {
            name: "Drill-Seal Termite Barrier",
            description: "Skirting injection barrier protecting wooden doors and wardrobes.",
            durationMinutes: 150,
            basePrice: "3499",
            discountPrice: "2999",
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
    name: "Laundry & Garment Care",
    slug: "laundry-garment-care",
    icon: "🧺",
    subs: [
      {
        name: "Wash, Fold & Steam Press",
        slug: "wash-fold-steam-press",
        description: "Doorstep pickup, hygienic fabric wash, and crisp steam ironing.",
        packages: [
          {
            name: "Everyday Wash & Fold (Per 5 Kg)",
            description: "Color-sorted wash, soft-conditioner rinse, and neat fold.",
            durationMinutes: 45,
            basePrice: "449",
            discountPrice: "349",
            features: [
              "Separate dark and light load washing with mild detergent",
              "Tumble dry and hygienic folded packaging",
              "Quick doorstep pickup and 48-hour delivery",
            ],
          },
          {
            name: "Wash & Steam Iron (Per 5 Kg)",
            description: "Hygienic wash paired with crease-free steam pressing.",
            durationMinutes: 60,
            basePrice: "599",
            discountPrice: "499",
            features: [
              "Gentle cycle wash with fabric softener rinse",
              "Temperature-controlled steam press for shirts & trousers",
              "Hanger or crisp folded delivery at your door",
            ],
          },
        ],
      },
      {
        name: "Dry Clean & Curtain Care",
        slug: "dry-clean-curtain-care",
        description: "Delicate solvent cleaning for winterwear, ethnic wear, and drapes.",
        packages: [
          {
            name: "Winterwear & Blazer Dry Clean",
            description: "Stain spotting and gentle dry cleaning for 2 heavy garments.",
            durationMinutes: 45,
            basePrice: "599",
            discountPrice: "449",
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
    name: "Solar, Auto & Office Wash",
    slug: "solar-auto-commercial-wash",
    icon: "☀️",
    subs: [
      {
        name: "Solar Panel Cleaning",
        slug: "solar-panel-cleaning",
        description: "Spot-free soft-brush rooftop PV panel wash for peak output.",
        packages: [
          {
            name: "Rooftop Solar Array Wash (Up to 5 kW)",
            description: "Non-abrasive de-ionized water rinse and soft squeegee finish.",
            durationMinutes: 60,
            basePrice: "799",
            discountPrice: "599",
            features: [
              "Early-morning cool-panel wash avoiding thermal shock",
              "Soft microfiber solar brush removing bird droppings & dust",
              "Frame rail wipe and visual junction box check",
            ],
            addons: [["Extra 5 kW array capacity", "499"]],
          },
        ],
      },
      {
        name: "Doorstep Car Care",
        slug: "doorstep-car-care",
        description: "Water-efficient foam exterior wash and interior vacuum detailing.",
        packages: [
          {
            name: "Doorstep Car Foam & Interior Vacuum",
            description: "Complete exterior foam wash, mat scrub, and cabin vacuum.",
            durationMinutes: 60,
            basePrice: "699",
            discountPrice: "499",
            features: [
              "pH-neutral snow foam wash and microfiber swirl-free dry",
              "Deep cabin vacuuming of seats, floor mats, and boot",
              "Dashboard UV dressing and tire sidewall shine",
            ],
            addons: [["SUV / 7-seater upgrade", "199"]],
          },
        ],
      },
      {
        name: "Commercial & Office Care",
        slug: "commercial-office-care",
        description: "Workstation sanitization, glass wiping, and carpet care for offices.",
        packages: [
          {
            name: "Small Office Deep Refresh (Up to 1000 Sq Ft)",
            description: "Desks, conference glass, pantry, and washroom deep cleaning.",
            durationMinutes: 180,
            basePrice: "2999",
            discountPrice: "2499",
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

export async function seedCatalog(
  db: PostgresJsDatabase
): Promise<{
  categories: number;
  subCategories: number;
  packages: number;
  totalCreated: number;
}> {
  let categories = 0;
  let subCategories = 0;
  let packages = 0;

  for (const [i, cat] of catalog.entries()) {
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
            icon: cat.icon,
            isFeatured: cat.isFeatured ?? false,
            sortOrder: i,
          })
          .returning()
    );
    if (c.created) {
      categories += 1;
    }

    for (const sub of cat.subs) {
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
              description: sub.description,
            })
            .returning()
      );
      if (s.created) {
        subCategories += 1;
      }

      for (const pkg of sub.packages) {
        // oxlint-disable-next-line eslint/no-await-in-loop
        const existing = await db
          .select()
          .from(servicePackages)
          .where(eq(servicePackages.subcategoryId, s.row.id));
        if (existing.some((p) => p.name === pkg.name)) {
          continue;
        }

        // oxlint-disable-next-line eslint/no-await-in-loop
        const [createdPkg] = await db
          .insert(servicePackages)
          .values({
            subcategoryId: s.row.id,
            name: pkg.name,
            description: pkg.description,
            durationMinutes: pkg.durationMinutes,
            basePrice: pkg.basePrice,
            discountPrice: pkg.discountPrice ?? null,
            isFeatured: pkg.isFeatured ?? false,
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
              pkg.addons.map(([name, price]) => ({
                packageId: createdPkg.id,
                name,
                price,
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
    totalCreated: categories + subCategories + packages,
  };
}
