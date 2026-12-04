export const PopularCategories = "PopularCategories";

// import { Link } from "@tanstack/react-router";

// const categories = [
//   {
//     name: "AC Service & Repair",
//     href: "/services",
//     imageSrc:
//       "https://images.unsplash.com/photo-1617935493225-e5a1c361026c?q=80&w=1935&auto=format&fit=crop",
//   },
//   {
//     name: "Water Purifiers",
//     href: "/services",
//     imageSrc:
//       "https://images.unsplash.com/photo-1600172454295-4c7c343f5f59?q=80&w=1887&auto=format&fit=crop",
//   },
//   {
//     name: "Bathroom Fittings",
//     href: "/services",
//     imageSrc:
//       "https://images.unsplash.com/photo-1586798271654-01510153df42?q=80&w=1887&auto=format&fit=crop",
//   },
// ];

// export default function PopularCategories() {
//   return (
//     <div className="bg-gray-50">
//       <div className="max-w-7xl mx-auto py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
//         <div className="sm:flex sm:items-baseline sm:justify-between">
//           <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
//             Popular Categories
//           </h2>
//         </div>

//         <div className="mt-12 grid grid-cols-1 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 sm:gap-x-6 lg:gap-x-8">
//           {categories.map((category) => (
//             <Link
//               key={category.name}
//               to={category.href}
//               className="group block"
//             >
//               <div
//                 aria-hidden="true"
//                 className="aspect-w-3 aspect-h-2 rounded-2xl overflow-hidden shadow-lg group-hover:shadow-2xl transition-shadow duration-300"
//               >
//                 <img
//                   src={category.imageSrc}
//                   alt={category.name}
//                   className="w-full h-full object-center object-cover group-hover:scale-105 transform transition-transform duration-300"
//                 />
//               </div>
//               <h3 className="mt-4 text-lg font-semibold text-gray-900">
//                 {category.name}
//               </h3>
//               <p className="mt-1 text-sm text-gray-500">Shop now</p>
//             </Link>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }
