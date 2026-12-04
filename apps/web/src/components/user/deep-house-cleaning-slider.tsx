export const deepHouseCleaningSlider = "nativeWaterPurifierSlider";


// import React, { useEffect, useRef, useState } from "react";
// import {
//   ChevronLeft,
//   ChevronRight,
//   Star,
//   Zap,
//   ArrowUpRight,
// } from "lucide-react";

// interface ServiceItem {
//   id: number;
//   title: string;
//   rating: number;
//   isInstant: boolean;
//   price: number;
//   originalPrice?: number;
//   imageSrc: string;
// }

// const CLEANING_SERVICES: ServiceItem[] = [
//   {
//     id: 1,
//     title: "Full House Deep Cleaning (3 BHK)",
//     rating: 4.89,
//     isInstant: false,
//     price: 4599,
//     originalPrice: 5299,
//     imageSrc:
//       "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=600",
//   },
//   {
//     id: 2,
//     title: "Kitchen Deep Cleaning",
//     rating: 4.78,
//     isInstant: true,
//     price: 1299,
//     imageSrc:
//       "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=600",
//   },
//   {
//     id: 3,
//     title: "Bathroom Scrubbing & Sanitization",
//     rating: 4.82,
//     isInstant: true,
//     price: 499,
//     originalPrice: 599,
//     imageSrc:
//       "https://images.unsplash.com/photo-1620626011761-996317b8d101?q=80&w=600",
//   },
//   {
//     id: 4,
//     title: "Sofa & Upholstery Deep Spa",
//     rating: 4.75,
//     isInstant: false,
//     price: 899,
//     imageSrc:
//       "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=600",
//   },
// ];

// const DeepHouseCleaningSlider: React.FC = () => {
//   const containerRef = useRef<HTMLDivElement>(null);
//   const [showArrows, setShowArrows] = useState(false);

//   useEffect(() => {
//     const checkOverflow = () => {
//       if (containerRef.current) {
//         setShowArrows(
//           containerRef.current.scrollWidth > containerRef.current.clientWidth,
//         );
//       }
//     };

//     checkOverflow();
//     window.addEventListener("resize", checkOverflow);

//     return () => {
//       window.removeEventListener("resize", checkOverflow);
//     };
//   }, []);

//   const scroll = (dir: "l" | "r") => {
//     if (!containerRef.current) return;

//     const amount = containerRef.current.clientWidth;

//     containerRef.current.scrollBy({
//       left: dir === "l" ? -amount : amount,
//       behavior: "smooth",
//     });
//   };

//   return (
//     <section className="relative w-full max-w-7xl mx-auto px-6 py-6 sm:py-10 bg-white group">
//       {/* Header */}
//       <div className="flex items-end justify-between mb-8">
//         <div>
//           <h2 className="text-3xl font-bold text-slate-950 tracking-tight">
//             Deep House Cleaning
//           </h2>
//           <p className="text-sm text-cyan-600 font-medium mt-1">
//             ✨ Flawless sanitization & premium scrubbing
//           </p>
//         </div>

//         <button className="flex items-center gap-1 text-sm font-semibold text-cyan-600 hover:text-cyan-700 border border-slate-200 px-4 py-2 rounded-xl shadow-sm">
//           See all
//           <ArrowUpRight className="w-4 h-4" />
//         </button>
//       </div>

//       <div className="relative">
//         {/* Left Arrow */}
//         {showArrows && (
//           <button
//             onClick={() => {
//               scroll("l");
//             }}
//             className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border opacity-0 group-hover:opacity-100 transition"
//           >
//             <ChevronLeft className="w-5 h-5 text-slate-700" />
//           </button>
//         )}

//         {/* Cards */}
//         <div
//           ref={containerRef}
//           className="flex gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth pb-4"
//           style={{ scrollbarWidth: "none" }}
//         >
//           {CLEANING_SERVICES.map((item) => (
//             <div
//               key={item.id}
//               className="flex-none w-[85%] md:w-[46%] xl:w-[calc((100%-96px)/5)] h-95 snap-start rounded-2xl overflow-hidden relative group shadow-md"
//             >
//               {/* Background Image */}
//               <img
//                 src={item.imageSrc}
//                 alt={item.title}
//                 className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
//               />

//               {/* Dark Gradient Overlay */}
//               <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent" />

//               {/* Instant Badge */}
//               {item.isInstant && (
//                 <div className="absolute top-3 left-3 z-20 bg-white/90 backdrop-blur px-2.5 py-1 rounded-lg text-[11px] font-bold text-cyan-800 flex items-center gap-1 shadow-sm">
//                   <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
//                   INSTANT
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

//                   {item.originalPrice !== null &&
//                     item.originalPrice !== undefined && (
//                       <span className="text-sm text-white/70 line-through">
//                         ₹{item.originalPrice}
//                       </span>
//                     )}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Right Arrow */}
//         {showArrows && (
//           <button
//             onClick={() => {
//               scroll("r");
//             }}
//             className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border opacity-0 group-hover:opacity-100 transition"
//           >
//             <ChevronRight className="w-5 h-5 text-slate-700" />
//           </button>
//         )}
//       </div>
//     </section>
//   );
// };

// export default DeepHouseCleaningSlider;
