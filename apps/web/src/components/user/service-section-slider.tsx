export const serviceSectionSlider = "serviceSectionSlider";


// import React, { useRef } from 'react';
// import { ChevronLeft, ChevronRight, Star, Zap, ArrowUpRight } from 'lucide-react';

// // Common Structure for Service Items
// export interface ServiceItem {
//   id: number;
//   title: string;
//   rating: number;
//   isInstant: boolean;
//   price: number;
//   originalPrice?: number;
//   imageSrc: string;
// }

// // Props defined to make the component highly dynamic
// interface ServiceSectionSliderProps {
//   title: string;
//   subtitle?: string;
//   services: ServiceItem[];
//   onSeeAllClick?: () => void;
// }

// export const ServiceSectionSlider: React.FC<ServiceSectionSliderProps> = ({
//   title,
//   subtitle,
//   services,
//   onSeeAllClick,
// }) => {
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
//     <section className="relative w-full max-w-7xl mx-auto px-6 py-10 bg-white select-none group">
      
//       {/* Top Bar: Dynamic Title & See All Button */}
//       <div className="flex items-end justify-between mb-8">
//         <div>
//           <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
//             {title}
//           </h2>
//           {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
//         </div>

//         <button 
//           onClick={onSeeAllClick}
//           className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors border border-slate-200 hover:border-indigo-200 px-4 py-2 rounded-xl shadow-sm"
//         >
//           See all <ArrowUpRight className="w-4 h-4" />
//         </button>
//       </div>

//       {/* Slider Viewport Container */}
//       <div className="relative">
        
//         {/* Left Floating Arrow */}
//         <button
//           onClick={() => handleScroll('left')}
//           className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border border-slate-100 hover:bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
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
//           {services.map((service) => (
//             <div
//               key={service.id}
//               className="flex-none w-[85%] md:w-[46%] lg:w-[calc(33.333%-16px)] snap-start bg-slate-50 rounded-2xl p-3 border border-slate-100 hover:shadow-md transition-shadow duration-300 flex flex-col justify-between"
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
//               <div className="mt-4 px-1 flex-1 flex flex-col justify-between">
//                 <div>
//                   <h3 className="font-semibold text-slate-800 text-base md:text-lg leading-snug line-clamp-2 min-h-12">
//                     {service.title}
//                   </h3>
                  
//                   {/* Rating Block */}
//                   <div className="flex items-center gap-1.5 mt-2">
//                     <div className="flex items-center gap-0.5 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
//                       <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
//                       <span className="text-xs font-bold text-amber-700">{service.rating.toFixed(2)}</span>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Pricing Block */}
//                 <div className="flex items-baseline gap-2 mt-4 pt-3 border-t border-slate-200/60">
//                   <span className="text-xl font-extrabold text-slate-900">₹{service.price}</span>
//                   {service.originalPrice && (
//                     <span className="text-sm line-through text-slate-400 font-medium">₹{service.originalPrice}</span>
//                   )}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Right Floating Arrow */}
//         <button
//           onClick={() => handleScroll('right')}
//           className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md border border-slate-100 hover:bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
//           aria-label="Next services"
//         >
//           <ChevronRight className="w-5 h-5 text-slate-600" />
//         </button>

//       </div>
//     </section>
//   );
// };

// export const ServiceSectionSlider = () => {
//   return null
// }