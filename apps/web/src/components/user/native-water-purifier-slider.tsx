export const nativeWaterPurifierSlider = "nativeWaterPurifierSlider";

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

// const PURIFIER_SERVICES: ServiceItem[] = [
//   {
//     id: 1,
//     title: "RO Service & Filter Replacement",
//     rating: 4.92,
//     isInstant: false,
//     price: 1899,
//     originalPrice: 2299,
//     imageSrc:
//       "https://images.unsplash.com/photo-1585837575652-267c041d77d4?q=80&w=600",
//   },
//   {
//     id: 2,
//     title: "Water Purifier Installation",
//     rating: 4.8,
//     isInstant: true,
//     price: 499,
//     imageSrc:
//       "https://images.unsplash.com/photo-1610557892470-55d9e80e0b9b?q=80&w=600",
//   },
//   {
//     id: 3,
//     title: "TDS Testing & Comprehensive Checkup",
//     rating: 4.76,
//     isInstant: true,
//     price: 199,
//     originalPrice: 299,
//     imageSrc:
//       "https://images.unsplash.com/photo-1574269664601-e51098664664?q=80&w=600",
//   },
// ];

// const NativeWaterPurifierSlider: React.FC = () => {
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
//             Native Water Purifier
//           </h2>
//           <p className="text-sm text-teal-600 font-medium mt-1">
//             🧪 Pure, mineral-rich & clean drinking water optimization
//           </p>
//         </div>
//         <button
//           onClick={() =>{
//             void navigate({ to: "/service", search: { city: "default" } })}
//           }
//           className="flex items-center gap-1 text-sm font-semibold text-teal-600 hover:text-teal-700 border border-slate-200 px-4 py-2 rounded-xl shadow-sm transition-colors"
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
//           {PURIFIER_SERVICES.map((item) => (
//             <div
//               key={item.id}
//               className="flex-none w-[85%] md:w-[46%] lg:w-[calc(33.333%-16px)] h-95 snap-start rounded-2xl overflow-hidden relative group shadow-md hover:shadow-xl transition-all duration-300"
//             >
//               {/* Background Image */}
//               <img
//                 src={item.imageSrc}
//                 alt={item.title}
//                 className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
//               />

//               {/* Overlay */}
//               <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent" />

//               {/* Badge */}
//               {item.isInstant && (
//                 <div className="absolute top-3 left-3 z-20 bg-teal-600/90 backdrop-blur px-2.5 py-1 rounded-lg text-[11px] font-bold text-white flex items-center gap-1 shadow-sm">
//                   <Zap className="w-3 h-3 text-white fill-white" />
//                   CERTS
//                 </div>
//               )}

//               {/* Content */}
//               <div className="absolute bottom-0 left-0 right-0 z-10 p-5 text-white">
//                 <h3 className="font-bold text-lg leading-tight line-clamp-2">
//                   {item.title}
//                 </h3>

//                 <div className="flex items-center gap-1 mt-2">
//                   <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
//                   <span className="text-sm font-medium">
//                     {item.rating.toFixed(2)}
//                   </span>
//                 </div>

//                 <div className="flex items-center gap-2 mt-3">
//                   <span className="text-2xl font-bold">₹{item.price}</span>

//                   {item.originalPrice !== undefined && item.originalPrice !== null && (
//                     <span className="text-sm text-white/70 line-through">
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

// export default NativeWaterPurifierSlider;
