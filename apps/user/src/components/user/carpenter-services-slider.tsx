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

// const CARPENTRY_SERVICES: ServiceItem[] = [
//   {
//     id: 1,
//     title: "Furniture Assembly (Bed/Wardrobe)",
//     rating: 4.88,
//     isInstant: false,
//     price: 599,
//     originalPrice: 799,
//     imageSrc:
//       "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?q=80&w=600",
//   },
//   {
//     id: 2,
//     title: "Door Lock & Handle Fitting",
//     rating: 4.74,
//     isInstant: true,
//     price: 199,
//     imageSrc:
//       "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=600",
//   },
//   {
//     id: 3,
//     title: "Drawer Channel Repair & Alignment",
//     rating: 4.65,
//     isInstant: true,
//     price: 149,
//     imageSrc:
//       "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=600",
//   },
// ];

// const CarpenterServicesSlider: React.FC = () => {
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
//     <section className="relative w-full max-w-7xl mx-auto px-6 py-10 bg-white group select-none">
//       <div className="flex items-end justify-between mb-8">
//         <div>
//           <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
//             Carpenter Services
//           </h2>
//           <p className="text-sm text-orange-700 font-medium mt-1">
//             🪚 Expert wooden repairs & custom furniture setup
//           </p>
//         </div>
//         <button
//           // onClick={() =>{
//           //   navigate({
//           //     to: "/service",
//           //     search: { city: "default" },
//           //   })}
//           // }
//           onClick={() =>
//             void navigate({
//               to: "/service",
//               search: { city: "default" },
//             })
//           }
//           className="flex items-center gap-1 text-sm font-semibold text-orange-700 hover:text-orange-800 border border-slate-200 px-4 py-2 rounded-xl shadow-sm transition-colors"
//         >
//           See all <ArrowUpRight className="w-4 h-4" />
//         </button>
//       </div>

//       <div className="relative">
//         <button
//           onClick={() => {
//             scroll("l");
//           }}
//           className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border opacity-0 group-hover:opacity-100 transition-opacity"
//         >
//           <ChevronLeft className="w-5 h-5 text-slate-600" />
//         </button>
//         <div
//           ref={containerRef}
//           className="flex gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth pb-4"
//           style={{ scrollbarWidth: "none" }}
//         >
//           {CARPENTRY_SERVICES.map((item) => (
//             <div
//               key={item.id}
//               className="flex-none w-[85%] md:w-[46%] lg:w-[calc(33.333%-16px)] snap-start bg-white rounded-2xl p-3 border border-slate-100/40 hover:shadow-xl transition-shadow flex flex-col justify-between"
//             >
//               <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-slate-100">
//                 <img
//                   src={item.imageSrc}
//                   alt={item.title}
//                   className="w-full h-full object-cover"
//                 />
//                 {item.isInstant && (
//                   <div className="absolute top-3 left-3 bg-white text-slate-800 border border-slate-100 px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 shadow-sm">
//                     <Zap className="w-3 h-3 text-orange-500 fill-orange-500" />{" "}
//                     ON-DEMAND
//                   </div>
//                 )}
//               </div>
//               <div className="mt-4 px-1 flex-1 flex flex-col justify-between">
//                 <div>
//                   <h3 className="font-semibold text-slate-800 text-base md:text-lg line-clamp-2 min-h-12">
//                     {item.title}
//                   </h3>
//                   <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100 w-fit mt-2">
//                     <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
//                     <span className="text-xs font-bold text-amber-700">
//                       {item.rating.toFixed(2)}
//                     </span>
//                   </div>
//                 </div>
//                 <div className="flex items-baseline gap-2 mt-4 pt-3 border-t border-slate-200/60">
//                   <span className="text-xl font-extrabold text-slate-900">
//                     ₹{item.price}
//                   </span>
//                   {item.originalPrice!==undefined && item.originalPrice !== null && (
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
//           onClick={() => {
//             scroll("r");
//           }}
//           className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border opacity-0 group-hover:opacity-100 transition-opacity"
//         >
//           <ChevronRight className="w-5 h-5 text-slate-600" />
//         </button>
//       </div>
//     </section>
//   );
// };

// export default CarpenterServicesSlider;
