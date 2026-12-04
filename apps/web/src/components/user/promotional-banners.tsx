export const PromotionalBanners = "PromotionalBanners";

// import { Link } from "@tanstack/react-router";

// const banners = [
//   {
//     title: "Flat 15% Off",
//     subtitle: "On your first AC service. Use code: FIRSTAC",
//     href: "/services",
//     imageSrc:
//       "https://images.unsplash.com/photo-1603048455934-351d39a6918f?q=80&w=2070&auto=format&fit=crop",
//   },
//   {
//     title: "Free Installation",
//     subtitle: "On all new water purifiers. Limited time offer!",
//     href: "/services",
//     imageSrc:
//       "https://images.unsplash.com/photo-1567630691345-3537a1b7077a?q=80&w=1887&auto=format&fit=crop",
//   },
// ];

// export default function PromotionalBanners() {
//   return (
//     <div className="bg-white">
//       <div className="max-w-7xl mx-auto py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
//         <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
//           {banners.map((banner) => (
//             <div
//               key={banner.title}
//               className="relative bg-gray-900 rounded-2xl shadow-xl overflow-hidden group"
//             >
//               <div aria-hidden="true" className="absolute inset-0">
//                 <img
//                   src={banner.imageSrc}
//                   alt={banner.title}
//                   className="w-full h-full object-center object-cover transition-transform duration-500 group-hover:scale-110"
//                 />
//               </div>
//               <div
//                 aria-hidden="true"
//                 className="absolute inset-0 bg-gray-900 bg-opacity-60"
//               />
//               <div className="relative p-12 flex flex-col items-start text-white">
//                 <h2 className="text-3xl font-extrabold tracking-tight">
//                   {banner.title}
//                 </h2>
//                 <p className="mt-2 text-lg">{banner.subtitle}</p>
//                 <Link
//                   to={banner.href}
//                   className="mt-8 inline-block bg-white text-[#ff8c00] font-bold py-3 px-8 rounded-full hover:bg-orange-100 transition-colors duration-300"
//                 >
//                   Explore Now
//                 </Link>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }
