// import { useState } from "react";
// import { useQuery } from "@tanstack/react-query";
// import { rpc } from "@/lib/rpc";
// import { PackageSearch, Loader2 } from "lucide-react";
// import ModalWrapper from "./modal";
// import { useNavigate } from "@tanstack/react-router";

// export default function HomeServicePage() {
//   const [open, setOpen] = useState(false);
//   const navigate = useNavigate();
//   const [selectedCategory, setSelectedCategory] = useState<{
//     id: string;
//     name?: string;
//     slug: string;
//   } | null>(null);

//   // Fetch all categories (public route)
//   const { data: categoriesData, isLoading: categoriesLoading } = useQuery(
//     rpc.services.categories.list.queryOptions({
//       input: { page: 1, pageSize: 50 },
//     }),
//   );

//   // Backend doesn't filter isActive itself — do it here
//   const activeCategories = (categoriesData?.items ?? []).filter(
//     (cat) => cat.isActive,
//   );

//   // Fetch sub-categories only for the currently selected category
//   const { data: subCategoriesData, isLoading: subCategoriesLoading } = useQuery(
//     rpc.services.subCategories.list.queryOptions({
//       input: {
//         page: 1,
//         pageSize: 50,
//         category: { id: selectedCategory?.id ?? "" },
//       },
//       enabled: !!selectedCategory,
//     }),
//   );

//   const activeSubCategories = (subCategoriesData?.items ?? []).filter(
//     (sub) => sub.isActive,
//   );

//   const handleCategoryClick = (category: {
//     id: string;
//     name: string;
//     slug: string;
//   }) => {
//     setSelectedCategory(category);
//     setOpen(true);
//   };

//   return (
//     <>
//       <section
//         id="our-services"
//         className="py-16 sm:py-20 lg:py-28 scroll-mt-6 bg-white"
//       >
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="text-center max-w-3xl mx-auto mb-16">
//             <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
//               What do you need help with today?
//             </h2>
//             <p className="mt-3 text-base sm:text-lg text-slate-500">
//               Select a service below to view custom pricing and assign top-rated
//               experts nearby.
//             </p>
//           </div>

//           <div className="border p-1 py-2 sm:p-3 rounded-3xl border-gray-300 w-full">
//             {categoriesLoading ? (
//               <div className="flex items-center justify-center gap-2 py-10 text-slate-400 text-sm">
//                 <Loader2 size={18} className="animate-spin" /> Loading
//                 categories...
//               </div>
//             ) : (activeCategories.length === 0 ? (
//               <p className="text-center text-sm text-slate-400 py-10">
//                 No services available right now.
//               </p>
//             ) : (
//               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
//                 {activeCategories.map((category) => (
//                   <div
//                     key={category.id}
//                     onClick={() => {
//                       handleCategoryClick(category);
//                     }}
//                     className="group relative p-2 rounded-2xl mx-auto flex flex-col items-center text-left gap-3 hover:-translate-y-1 shrink-0 cursor-pointer"
//                   >
//                     <div className="h-30 w-30 bg-[#F8FAFC] flex items-center justify-center rounded-xl overflow-hidden">
//                       {category.image !== null &&
//                       category.image !== undefined ? (
//                         <img
//                           src={category.image}
//                           alt={category.name}
//                           className="w-full h-full object-cover"
//                         />
//                       ) : (category.icon !== null &&
//                         category.icon !== undefined ? (
//                         <span className="text-4xl" aria-hidden="true">
//                           {category.icon}
//                         </span>
//                       ) : (
//                         <PackageSearch
//                           className="h-8 w-8 text-slate-400"
//                           aria-hidden="true"
//                         />
//                       ))}
//                     </div>
//                     <h1 className="text-sm font-semibold text-center">
//                       {category.name}
//                     </h1>
//                   </div>
//                 ))}
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       <ModalWrapper
//         isOpen={open}
//         onClose={() => {
//           setOpen(false);
//         }}
//       >
//         {selectedCategory && (
//           <div className="space-y-6">
//             <h1 className="text-3xl font-bold">{selectedCategory.name}</h1>

//             {subCategoriesLoading ? (
//               <div className="flex items-center justify-center gap-2 py-10 text-slate-400 text-sm">
//                 <Loader2 size={18} className="animate-spin" /> Loading
//                 sub-categories...
//               </div>
//             ) : (activeSubCategories.length === 0 ? (
//               <p className="text-sm text-slate-400 text-center py-6">
//                 No sub-categories available for this service yet.
//               </p>
//             ) : (
//               <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
//                 {activeSubCategories.map((sub) => (
//                   <div
//                     key={sub.id}
//                     onClick={() => {
//                       void navigate({
//                         to: "/service",
//                         search: { city: "default", slug: sub.slug } as {
//                           city: string;
//                           slug?: string;
//                           id?: string;
//                         },
//                       });
//                     }}
//                     className="bg-slate-50 hover:bg-slate-100 rounded-xl p-4 flex flex-col items-center gap-2 transition cursor-pointer"
//                   >
//                     <div className="w-20 h-20 rounded-lg overflow-hidden bg-white flex items-center justify-center">
//                       {sub.image !== null && sub.image !== undefined ? (
//                         <img
//                           src={sub.image}
//                           alt={sub.name}
//                           className="w-full h-full object-cover"
//                         />
//                       ) : (
//                         <PackageSearch className="w-6 h-6 text-slate-400" />
//                       )}
//                     </div>
//                     <span className="text-sm font-medium text-center">
//                       {sub.name}
//                     </span>
//                   </div>
//                 ))}
//               </div>
//             ))}
//           </div>
//         )}
//       </ModalWrapper>
//     </>
//   );
// }

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@/lib/rpc";
import { PackageSearch, Loader2 } from "lucide-react";
import ModalWrapper from "./modal";
import { useNavigate } from "@tanstack/react-router";

interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  icon?: string | null;
}

interface SubCategory {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
}

function CategoryVisual({ category }: { category: Category }) {
  if (category.image !== null && category.image !== undefined) {
    return (
      <img
        src={category.image}
        alt={category.name}
        className="w-full h-full object-cover"
      />
    );
  }

  if (category.icon !== null && category.icon !== undefined) {
    return (
      <span className="text-4xl" aria-hidden="true">
        {category.icon}
      </span>
    );
  }

  return (
    <PackageSearch className="h-8 w-8 text-slate-400" aria-hidden="true" />
  );
}

function CategoriesGrid({
  isLoading,
  categories,
  onSelect,
}: {
  isLoading: boolean;
  categories: Category[];
  onSelect: (category: Category) => void;
}) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-slate-400 text-sm">
        <Loader2 size={18} className="animate-spin" /> Loading categories...
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <p className="text-center text-sm text-slate-400 py-10">
        No services available right now.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
      {categories.map((category) => (
        <button
          type="button"
          key={category.id}
          onClick={() => {
            onSelect(category);
          }}
          className="group relative p-2 rounded-2xl mx-auto flex flex-col items-center text-center gap-3 hover:-translate-y-1 shrink-0 cursor-pointer bg-transparent border-0"
        >
          <div className="h-30 w-30 bg-[#F8FAFC] flex items-center justify-center rounded-xl overflow-hidden">
            <CategoryVisual category={category} />
          </div>
          <h1 className="text-sm font-semibold text-center">{category.name}</h1>
        </button>
      ))}
    </div>
  );
}

function SubCategoriesGrid({
  isLoading,
  subCategories,
  onSelect,
}: {
  isLoading: boolean;
  subCategories: SubCategory[];
  onSelect: (sub: SubCategory) => void;
}) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-slate-400 text-sm">
        <Loader2 size={18} className="animate-spin" /> Loading sub-categories...
      </div>
    );
  }

  if (subCategories.length === 0) {
    return (
      <p className="text-sm text-slate-400 text-center py-6">
        No sub-categories available for this service yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {subCategories.map((sub) => (
        <button
          type="button"
          key={sub.id}
          onClick={() => {
            onSelect(sub);
          }}
          className="bg-slate-50 hover:bg-slate-100 rounded-xl p-4 flex flex-col items-center gap-2 transition cursor-pointer border-0"
        >
          <div className="w-20 h-20 rounded-lg overflow-hidden bg-white flex items-center justify-center">
            {sub.image !== null && sub.image !== undefined ? (
              <img
                src={sub.image}
                alt={sub.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <PackageSearch className="w-6 h-6 text-slate-400" />
            )}
          </div>
          <span className="text-sm font-medium text-center">{sub.name}</span>
        </button>
      ))}
    </div>
  );
}

export default function HomeServicePage() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<{
    id: string;
    name?: string;
    slug: string;
  } | null>(null);

  // Fetch all categories (public route)
  const { data: categoriesData, isLoading: categoriesLoading } = useQuery(
    rpc.services.categories.list.queryOptions({
      input: { page: 1, pageSize: 50 },
    }),
  );

  // Backend doesn't filter isActive itself — do it here
  const activeCategories = (categoriesData?.items ?? []).filter(
    (cat) => cat.isActive,
  );

  // Fetch sub-categories only for the currently selected category
  const { data: subCategoriesData, isLoading: subCategoriesLoading } = useQuery(
    rpc.services.subCategories.list.queryOptions({
      input: {
        page: 1,
        pageSize: 50,
        category: { id: selectedCategory?.id ?? "" },
      },
      enabled: !!selectedCategory,
    }),
  );

  const activeSubCategories = (subCategoriesData?.items ?? []).filter(
    (sub) => sub.isActive,
  );

  const handleCategoryClick = (category: {
    id: string;
    name: string;
    slug: string;
  }) => {
    setSelectedCategory(category);
    setOpen(true);
  };

  const handleSubCategoryClick = (sub: SubCategory) => {
    void navigate({
      to: "/service",
      search: { city: "default", slug: sub.slug } as {
        city: string;
        slug?: string;
        id?: string;
      },
    });
  };

  return (
    <>
      <section
        id="our-services"
        className="py-16 sm:py-20 lg:py-28 scroll-mt-6 bg-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              What do you need help with today?
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-500">
              Select a service below to view custom pricing and assign top-rated
              experts nearby.
            </p>
          </div>

          <div className="border p-1 py-2 sm:p-3 rounded-3xl border-gray-300 w-full">
            <CategoriesGrid
              isLoading={categoriesLoading}
              categories={activeCategories}
              onSelect={handleCategoryClick}
            />
          </div>
        </div>
      </section>

      <ModalWrapper
        isOpen={open}
        onClose={() => {
          setOpen(false);
        }}
      >
        {selectedCategory && (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold">{selectedCategory.name}</h1>

            <SubCategoriesGrid
              isLoading={subCategoriesLoading}
              subCategories={activeSubCategories}
              onSelect={handleSubCategoryClick}
            />
          </div>
        )}
      </ModalWrapper>
    </>
  );
}
