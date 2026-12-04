export const data = "nothing"

// import React, { useRef } from "react";
// import {
//   ChevronLeft,
//   ChevronRight,
//   Star,
//   Zap,
//   ArrowUpRight,
// } from "lucide-react";
// import { useNavigate } from "@tanstack/react-router";

// interface ServiceItem {
//   id: number;
//   title: string;
//   rating: number;
//   isInstant: boolean;
//   price: number;
//   originalPrice?: number;
//   imageSrc: string;
// }

// const PLUMBING_SERVICES: ServiceItem[] = [
//   {
//     id: 1,
//     title: "Tap & Mixer Repair",
//     rating: 4.68,
//     isInstant: true,
//     price: 99,
//     imageSrc:
//       "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?q=80&w=600",
//   },
//   {
//     id: 2,
//     title: "Water Leakage Detection",
//     rating: 4.79,
//     isInstant: false,
//     price: 399,
//     originalPrice: 499,
//     imageSrc:
//       "https://images.unsplash.com/photo-1605705658744-884849ecb2d1?q=80&w=600",
//   },
//   {
//     id: 3,
//     title: "Drain Blockage Removal",
//     rating: 4.81,
//     isInstant: true,
//     price: 299,
//     imageSrc:
//       "https://images.unsplash.com/photo-1542013936693-8848e57423e3?q=80&w=600",
//   },
//   {
//     id: 4,
//     title: "Flush Tank / Commode Repair",
//     rating: 4.7,
//     isInstant: true,
//     price: 199,
//     imageSrc:
//       "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=600",
//   },
// ];

// const PlumbingSolutionsSlider: React.FC = () => {
//   const containerRef = useRef<HTMLDivElement>(null);
//   const navigate = useNavigate();
//   const scroll = (dir: "l" | "r") => {
//     if (containerRef.current) {
//       const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
//       const amt = clientWidth;
//       containerRef.current.scrollTo({
//         left:
//           dir === "l"
//             ? scrollLeft <= 20
//               ? scrollWidth - clientWidth
//               : scrollLeft - amt
//             : scrollLeft + clientWidth >= scrollWidth - 20
//               ? 0
//               : scrollLeft + amt,
//         behavior: "smooth",
//       });
//     }
//   };

//   return (
//     <section className="relative w-full max-w-7xl mx-auto px-6 py-8 sm:py-10 bg-white group select-none">
//       <div className="flex items-end justify-between mb-8">
//         <div>
//           <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
//             Plumbing Solutions
//           </h2>
//           <p className="text-sm text-blue-600 font-medium mt-1">
//             💧 Fix leakages, blocks and tap problems instantly
//           </p>
//         </div>
//         <button
//           onClick={() =>{
//             void navigate({
//               to: "/service",
//               search: { city: "default", slug: "tap-repair" },
//             })}
//           }
//           className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 border border-slate-200 px-4 py-2 rounded-xl shadow-sm transition-colors"
//         >
//           See all <ArrowUpRight className="w-4 h-4" />
//         </button>
//       </div>

//       <div className="relative">
//         <button
//           onClick={() => {scroll("l")}}
//           className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border opacity-0 group-hover:opacity-100 transition-opacity"
//         >
//           <ChevronLeft className="w-5 h-5 text-slate-600" />
//         </button>
//         <div
//           ref={containerRef}
//           className="flex gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth pb-4"
//           style={{ scrollbarWidth: "none" }}
//         >
//           {PLUMBING_SERVICES.map((item) => (
//             <div
//               key={item.id}
//               className="flex-none w-[85%] md:w-[46%] lg:w-[calc(33.333%-16px)] snap-start p-3 t flex flex-col justify-between"
//             >
//               <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-100">
//                 <img
//                   src={item.imageSrc}
//                   alt={item.title}
//                   className="w-full h-full object-cover"
//                 />
//                 {item.isInstant && (
//                   <div className="absolute top-3 left-3 bg-blue-600 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 shadow-sm">
//                     <Zap className="w-3 h-3 text-white fill-white" /> FAST FIX
//                   </div>
//                 )}
//               </div>
//               <div className="mt-1 px-1 flex-1 flex flex-col gap-2">
//                 <div className="flex flex-col gap-2">
//                   <h3 className="font-semibold text-slate-800 text-base md:text-lg line-clamp-2">
//                     {item.title}
//                   </h3>
//                   <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100 w-fit">
//                     <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
//                     <span className="text-xs font-bold text-amber-700">
//                       {item.rating.toFixed(2)}
//                     </span>
//                   </div>
//                 </div>
//                 <div className="flex items-baseline gap-2 mt-1 pt-1 border-t border-slate-200/60">
//                   <span className="text-xl font-extrabold text-slate-900">
//                     ₹{item.price}
//                   </span>
//                   {item.originalPrice!==null && item.originalPrice !== undefined && (
//                     <span className="text-sm line-through text-slate-400">
//                       ₹{item.originalPrice}
//                     </span>
//                   )}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//         <button
//           onClick={() => {scroll("r")}}
//           className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border opacity-0 group-hover:opacity-100 transition-opacity"
//         >
//           <ChevronRight className="w-5 h-5 text-slate-600" />
//         </button>
//       </div>
//     </section>
//   );
// };

// export default PlumbingSolutionsSlider;
