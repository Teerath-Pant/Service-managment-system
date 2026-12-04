export const sidebar = "sidebar"

// import { SlidersHorizontal } from "lucide-react";

// interface CategoryFilter {
//   name: string;
//   count: number;
// }

// const ratings = [5, 4, 3];

// interface SidebarProps {
//   categories: CategoryFilter[];
//   selectedCategories: string[];
//   onCategoryChange: (category: string, isChecked: boolean) => void;
//   selectedRatings: number[];
//   onRatingChange: (rating: number, isChecked: boolean) => void;
// }

// const Sidebar = ({
//   categories,
//   selectedCategories,
//   onCategoryChange,
//   selectedRatings,
//   onRatingChange,
// }: SidebarProps) => {
//   return (
//     <aside className="w-full lg:w-64 xl:w-72 shrink-0">
//       <div className="bg-white p-6 rounded-2xl shadow-sm">
//         <div className="flex items-center justify-between mb-6">
//           <h2 className="text-xl font-bold text-gray-900">Filters</h2>
//           <SlidersHorizontal className="h-6 w-6 text-gray-500" />
//         </div>

//         {/* Category Filter */}
//         <div className="border-t border-gray-200 pt-6">
//           <h3 className="text-lg font-semibold text-gray-800 mb-4">Category</h3>
//           <ul className="space-y-3">
//             {categories.map((category) => (
//               <li
//                 key={category.name}
//                 className="flex items-center justify-between"
//               >
//                 <div className="flex items-center">
//                   <input
//                     id={`category-${category.name}`}
//                     name="category[]"
//                     type="checkbox"
//                     checked={selectedCategories.includes(category.name)}
//                     onChange={(e) =>
//                       onCategoryChange(category.name, e.target.checked)
//                     }
//                     className="h-4 w-4 rounded border-gray-300 text-[#ff8c00] focus:ring-orange-500"
//                   />
//                   <label
//                     htmlFor={`category-${category.name}`}
//                     className="ml-3 text-sm text-gray-600 cursor-pointer"
//                   >
//                     {category.name}
//                   </label>
//                 </div>
//                 <span className="text-xs font-medium text-gray-400">
//                   {category.count}
//                 </span>
//               </li>
//             ))}
//           </ul>
//         </div>

//         {/* Rating Filter */}
//         <div className="border-t border-gray-200 pt-6 mt-6">
//           <h3 className="text-lg font-semibold text-gray-800 mb-4">Rating</h3>
//           <ul className="space-y-3">
//             {ratings.map((rating) => (
//               <li key={rating} className="flex items-center">
//                 <input
//                   id={`rating-${rating}`}
//                   name="rating[]"
//                   type="checkbox"
//                   checked={selectedRatings.includes(rating)}
//                   onChange={(e) => onRatingChange(rating, e.target.checked)}
//                   className="h-4 w-4 rounded border-gray-300 text-[#ff8c00] focus:ring-orange-500"
//                 />
//                 <label
//                   htmlFor={`rating-${rating}`}
//                   className="ml-3 text-sm text-gray-600 cursor-pointer"
//                 >
//                   {rating} stars & up
//                 </label>
//               </li>
//             ))}
//           </ul>
//         </div>

//         {/* Price Range Filter */}
//         <div className="border-t border-gray-200 pt-6 mt-6">
//           <h3 className="text-lg font-semibold text-gray-800 mb-4">
//             Price Range
//           </h3>
//           <p className="text-sm text-gray-500">Price filter UI to be added.</p>
//         </div>
//       </div>
//     </aside>
//   );
// };

// export default Sidebar;
