export const data = "nothing"

// import React, { useRef } from 'react';
// import { ChevronLeft, ChevronRight, Star, Zap, ArrowUpRight } from 'lucide-react';

// interface ServiceItem {
//   id: number;
//   title: string;
//   rating: number;
//   isInstant: boolean;
//   price: number;
//   originalPrice?: number;
//   imageSrc: string;
// }

// const APPLIANCE_SERVICES: ServiceItem[] = [
//   {
//     id: 1,
//     title: 'Foam-jet AC service',
//     rating: 4.76,
//     isInstant: true,
//     price: 599,
//     imageSrc: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=600',
//   },
//   {
//     id: 2,
//     title: 'Foam-jet service (2 ACs)',
//     rating: 4.76,
//     isInstant: true,
//     price: 1098,
//     originalPrice: 1198,
//     imageSrc: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=600',
//   },
//   {
//     id: 3,
//     title: 'AC repair',
//     rating: 4.73,
//     isInstant: true,
//     price: 299,
//     imageSrc: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?q=80&w=600',
//   },
//   {
//     id: 4,
//     title: 'Automatic top load machine check-up',
//     rating: 4.77,
//     isInstant: false,
//     price: 199,
//     imageSrc: 'https://images.unsplash.com/photo-1610557892470-55d9e80e0b9b?q=80&w=600',
//   },
//   {
//     id: 5,
//     title: 'Refrigerator Gas Refilling',
//     rating: 4.85,
//     isInstant: true,
//     price: 899,
//     originalPrice: 1099,
//     imageSrc: 'https://images.unsplash.com/photo-1571175432244-5f02585f8096?q=80&w=600',
//   },
//   {
//     id: 6,
//     title: 'Microwave Oven Repair',
//     rating: 4.69,
//     isInstant: false,
//     price: 349,
//     imageSrc: 'https://images.unsplash.com/photo-1574269664601-e51098664664?q=80&w=600',
//   },
// ];

// const ApplianceServicesSlider: React.FC = () => {
//   const scrollContainerRef = useRef<HTMLDivElement>(null);

//   const handleScroll = (direction: 'left' | 'right') => {
//     if (scrollContainerRef.current) {
//       const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
//       const scrollAmount = clientWidth; // 1 click = Next 3 cards shift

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
//     <section className="relative w-full max-w-7xl mx-auto px-6 py-5 mt-5 bg-white select-none group">
      
//       {/* Top Bar: Title & See All Button */}
//       <div className="flex items-end justify-between mb-8">
//         <div>
//           <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
//             Appliance repair & service
//           </h2>
//           <p className="text-sm text-slate-500 mt-1">Expert fixing and maintenance at your doorstep</p>
//         </div>

//         <button  className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors border border-slate-200 hover:border-indigo-200 px-4 py-2 rounded-xl shadow-sm">
//           See all <ArrowUpRight className="w-4 h-4" />
//         </button>
//       </div>

//       {/* Slider Viewport Container */}
//       <div className="relative">
        
//         {/* Left Floating Arrow */}
//         <button
//           onClick={() => {handleScroll('left')}}
//           className="absolute left-5.5 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border border-slate-100 hover:bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
//           aria-label="Previous services"
//         >
//           <ChevronLeft className="w-5 h-5 text-slate-600" />
//         </button>

//         {/* Scroll Elements Wrapper */}
//         <div
//           ref={scrollContainerRef}
//           className="flex gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth pb-4"
//           style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
//         >
//           {APPLIANCE_SERVICES.map((service) => (
//             <div
//               key={service.id}
//               className="flex-none w-[85%] md:w-[46%] lg:w-[calc(33.333%-16px)] snap-start rounded-2xl p-3 transition-shadow duration-300 flex flex-col"
//             >
//               {/* Card Image Block */}
//               <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-200">
//                 <img
//                   src={service.imageSrc}
//                   alt={service.title}
//                   className="w-full h-full object-cover transform hover:scale-102 transition-transform duration-300"
//                   loading="lazy"
//                 />

//                 {/* Micro Instant Badge Overlay */}
//                 {service.isInstant && (
//                   <div className="absolute top-3 left-3 bg-white/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-800 flex items-center gap-1 shadow-sm border border-white/20">
//                     <Zap className="w-3 h-3 text-amber-500 fill-amber-500" /> INSTANT
//                   </div>
//                 )}
//               </div>

//               {/* Card Meta Content Stack */}
//               <div className="mt-3 px-1 flex flex-col gap-3">
//                 <div className="flex flex-col gap-1">
//                   <h3 className="font-semibold text-slate-800 text-base md:text-lg leading-snug line-clamp-2">
//                     {service.title}
//                   </h3>
                  
//                   {/* Rating Block */}
//                   <div className="flex items-center gap-1.5 mt-1">
//                     <div className="flex items-center gap-0.5 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
//                       <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
//                       <span className="text-xs font-bold text-amber-700">{service.rating.toFixed(2)}</span>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Pricing Block */}
//                 <div className="flex items-baseline gap-2 mt-1 pt-1 border-t border-slate-200/60">
//                   <span className="text-xl font-extrabold text-slate-900">₹{service.price}</span>
//                   {service.originalPrice !== undefined && service.originalPrice !== null && (
//                     <span className="text-sm line-through text-slate-400 font-medium">₹{service.originalPrice}</span>
//                   )}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Right Floating Arrow */}
//         <button
//           onClick={() => {handleScroll('right')}}
//           className="absolute right-5.5 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border border-slate-100 hover:bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
//           aria-label="Next services"
//         >
//           <ChevronRight className="w-5 h-5 text-slate-600" />
//         </button>

//       </div>
//     </section>
//   );
// };

// export default ApplianceServicesSlider;