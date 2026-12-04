export const PremiumServicesSlider = "PremiumServicesSlider";


// import React, { useRef } from 'react';
// import { ArrowLeft, ArrowRight, Star, Zap } from 'lucide-react';

// interface ServiceItem {
//   id: number;
//   title: string;
//   rating: number;
//   isInstant: boolean;
//   price: number;
//   originalPrice: number;
//   discountBadge?: string;
//   imageSrc: string;
// }

// const PREMIUM_SERVICES: ServiceItem[] = [
//   {
//     id: 1,
//     title: 'Foam-jet service (2 ACs)',
//     rating: 4.76,
//     isInstant: true,
//     price: 1098,
//     originalPrice: 1198,
//     imageSrc: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=600',
//   },
//   {
//     id: 2,
//     title: 'Intense cleaning (2 bathrooms)',
//     rating: 4.80,
//     isInstant: false,
//     price: 872,
//     originalPrice: 1038,
//     discountBadge: '8% OFF',
//     imageSrc: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=600',
//   },
//   {
//     id: 3,
//     title: 'Spatula waxing (Full arms, legs & underarms)',
//     rating: 4.86,
//     isInstant: false,
//     price: 599,
//     originalPrice: 749,
//     imageSrc: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?q=80&w=600',
//   },
//   {
//     id: 4,
//     title: 'Classic cleaning (2 bathrooms)',
//     rating: 4.82,
//     isInstant: false,
//     price: 794,
//     originalPrice: 858,
//     imageSrc: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?q=80&w=600',
//   },
//   {
//     id: 5,
//     title: 'Deep Kitchen Degreasing',
//     rating: 4.91,
//     isInstant: true,
//     price: 1499,
//     originalPrice: 1799,
//     discountBadge: '15% OFF',
//     imageSrc: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=600',
//   },
//   {
//     id: 6,
//     title: 'Complete Sofa Spa & Revive',
//     rating: 4.88,
//     isInstant: false,
//     price: 699,
//     originalPrice: 899,
//     imageSrc: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=600',
//   },
// ];

// const PremiumServicesSlider: React.FC = () => {
//   const scrollContainerRef = useRef<HTMLDivElement>(null);

//   const handleScroll = (direction: 'left' | 'right') => {
//     if (scrollContainerRef.current) {
//       const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
//       const scrollAmount = clientWidth; // 1 click = Poore 3 cards slide

//       if (direction === 'left') {
//         if (scrollLeft <= 20) {
//           scrollContainerRef.current.scrollTo({
//             left: scrollWidth - clientWidth,
//             behavior: 'smooth',
//           });
//         } else {
//           scrollContainerRef.current.scrollTo({
//             left: scrollLeft - scrollAmount,
//             behavior: 'smooth',
//           });
//         }
//       } else {
//         if (scrollLeft + clientWidth >= scrollWidth - 20) {
//           scrollContainerRef.current.scrollTo({
//             left: 0,
//             behavior: 'smooth',
//           });
//         } else {
//           scrollContainerRef.current.scrollTo({
//             left: scrollLeft + scrollAmount,
//             behavior: 'smooth',
//           });
//         }
//       }
//     }
//   };

//   return (
//     <section className="w-full max-w-7xl mx-auto px-6 py-3 my-3">
      
//       {/* Header Area with Controls on Right */}
//       <div className="flex items-center justify-between mb-8 border-b border-gray-300 pb-4">
//         <div>
//           <span className="text-xs font-semibold uppercase tracking-widest text-gray-600">User Favorites</span>
//           <h2 className="text-3xl font-extrabold tracking-tight mt-1">
//             Trending Premium Services
//           </h2>
//         </div>
        
//         {/* Modern Sleek Navigation Buttons */}
//         <div className="flex gap-3">
//           <button
//             onClick={() => {handleScroll('left')}}
//             className="p-3 rounded-xl border hover:bg-slate-100 active:scale-95 transition-all text-slate-500"
//             aria-label="Previous page"
//           >
//             <ArrowLeft className="w-5 h-5" />
//           </button>
//           <button
//             onClick={() => {handleScroll('right')}}
//             className="p-3 rounded-xl border hover:bg-slate-100 active:scale-95 transition-all text-slate-500"
//             aria-label="Next page"
//           >
//             <ArrowRight className="w-5 h-5" />
//           </button>
//         </div>
//       </div>

//       {/* Slider Viewport */}
//       <div className="relative">
//         <div
//           ref={scrollContainerRef}
//           className="flex gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth"
//           style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
//         >
//           {PREMIUM_SERVICES.map((service) => (
//             <div
//               key={service.id}
//             className="flex-none w-[88%] md:w-[47%] lg:w-[calc(20%-19.2px)] snap-start group cursor-pointer"
//             >
//               {/* Image Box Container */}
//               <div className="relative aspect-square rounded-2xl overflow-hidden mb-4 bg-slate-900">
//                 <img
//                   src={service.imageSrc}
//                   alt={service.title}
//                   className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
//                   loading="lazy"
//                 />
                
//                 {/* Custom Offer Badge */}
//                 {service.discountBadge!==null && service.discountBadge!==undefined && (
//                   <span className="absolute top-3 left-3 bg-emerald-500 text-slate-950 font-bold text-xs px-2.5 py-1 rounded-md shadow-md tracking-wider">
//                     {service.discountBadge}
//                   </span>
//                 )}

//                 {/* Instant Badge Overlay */}
//                 {service.isInstant && (
//                   <span className="absolute bottom-3 right-3 bg-slate-950/80 backdrop-blur-md text-amber-400 font-medium text-xs px-2.5 py-1 rounded-md flex items-center gap-1 border border-amber-400/20">
//                     <Zap className="w-3 h-3 fill-amber-400 text-amber-400" /> Instant
//                   </span>
//                 )}
//               </div>

//               {/* Text / Info Stack */}
//               <div className="space-y-1.5 px-1">
//                 <h3 className="font-semibold text-base md:text-lg text-slate-700 group-hover:text-slate-950 transition-colors line-clamp-1">
//                   {service.title}
//                 </h3>
                
//                 {/* Rating row */}
//                 <div className="flex items-center gap-1 text-sm text-slate-400">
//                   <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
//                   <span className="font-medium text-slate-700">{service.rating.toFixed(2)}</span>
//                 </div>

//                 {/* Pricing row */}
//                 <div className="flex items-baseline gap-2 pt-1">
//                   <span className="text-lg font-bold text-black">₹{service.price}</span>
//                   <span className="text-sm line-through text-slate-500">₹{service.originalPrice}</span>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>

//     </section>
//   );
// };

// export default PremiumServicesSlider;