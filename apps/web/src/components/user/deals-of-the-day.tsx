export const DealsOfTheDay = "DealsOfTheDay";

// import { Link } from "@tanstack/react-router";
// import { Star, Clock } from "lucide-react";
// import { useEffect, useState } from "react";

// const deals = [
//   {
//     id: 1,
//     name: "AC Gas Top-up",
//     category: "AC Repair",
//     href: "#",
//     price: "₹899",
//     originalPrice: "₹1,299",
//     imageSrc:
//       "https://images.unsplash.com/photo-1533750438186-a70b444b5a77?q=80&w=1974&auto=format&fit=crop",
//     rating: 4.7,
//     reviewCount: 98,
//   },
//   {
//     id: 2,
//     name: "Complete Water Purifier Cleaning",
//     category: "Water Purifiers",
//     href: "#",
//     price: "₹499",
//     originalPrice: "₹799",
//     imageSrc:
//       "https://images.unsplash.com/photo-1621002029242-35c939651048?q=80&w=1887&auto=format&fit=crop",
//     rating: 4.9,
//     reviewCount: 152,
//   },
// ];

// const Countdown = () => {
//   const calculateTimeLeft = () => {
//     const difference = +new Date().setHours(24, 0, 0, 0) - +new Date();
//     let timeLeft = { hours: 0, minutes: 0, seconds: 0 };

//     if (difference > 0) {
//       timeLeft = {
//         hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
//         minutes: Math.floor((difference / 1000 / 60) % 60),
//         seconds: Math.floor((difference / 1000) % 60),
//       };
//     }

//     return timeLeft;
//   };

//   const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setTimeLeft(calculateTimeLeft());
//     }, 1000);

//     return () => clearTimeout(timer);
//   });

//   const formatTime = (time: number) => String(time).padStart(2, "0");

//   return (
//     <div className="flex items-center space-x-2 text-gray-800">
//       <Clock className="h-6 w-6 text-[#ff8c00]" />
//       <span className="font-semibold">Ends in:</span>
//       <span className="bg-orange-100 text-[#ff8c00] font-bold px-2 py-1 rounded-md">
//         {formatTime(timeLeft.hours)}
//       </span>
//       <span>:</span>
//       <span className="bg-orange-100 text-[#ff8c00] font-bold px-2 py-1 rounded-md">
//         {formatTime(timeLeft.minutes)}
//       </span>
//       <span>:</span>
//       <span className="bg-orange-100 text-[#ff8c00] font-bold px-2 py-1 rounded-md">
//         {formatTime(timeLeft.seconds)}
//       </span>
//     </div>
//   );
// };

// export default function DealsOfTheDay() {
//   return (
//     <div className="bg-orange-50">
//       <div className="max-w-7xl mx-auto py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
//         <div className="sm:flex sm:items-center sm:justify-between mb-12">
//           <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
//             Deals of the Day
//           </h2>
//           <div className="hidden sm:block">
//             <Countdown />
//           </div>
//         </div>
//         <div className="sm:hidden mb-8">
//           <Countdown />
//         </div>

//         <div className="grid grid-cols-1 gap-y-12 sm:grid-cols-2 sm:gap-x-6 lg:gap-x-8">
//           {deals.map((deal) => (
//             <div
//               key={deal.id}
//               className="group relative bg-white border border-gray-200 rounded-2xl flex flex-col overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300"
//             >
//               <div className="aspect-w-3 aspect-h-2 bg-gray-200 group-hover:opacity-80 transition-opacity duration-300">
//                 <img
//                   src={deal.imageSrc}
//                   alt={deal.name}
//                   className="w-full h-full object-center object-cover"
//                 />
//               </div>
//               <div className="flex-1 p-4 space-y-2 flex flex-col">
//                 <h3 className="text-lg font-semibold text-gray-900">
//                   <Link to={deal.href}>
//                     <span aria-hidden="true" className="absolute inset-0" />
//                     {deal.name}
//                   </Link>
//                 </h3>
//                 <div className="flex items-center">
//                   <div className="flex items-center">
//                     {[0, 1, 2, 3, 4].map((rating) => (
//                       <Star
//                         key={rating}
//                         className={`h-5 w-5 shrink-0 ${deal.rating > rating ? "text-yellow-400" : "text-gray-300"}`}
//                         fill="currentColor"
//                         aria-hidden="true"
//                       />
//                     ))}
//                   </div>
//                   <p className="ml-2 text-sm text-gray-500">
//                     {deal.reviewCount} reviews
//                   </p>
//                 </div>
//                 <div className="flex-1 flex flex-col justify-end">
//                   <div className="flex items-baseline gap-2">
//                     <p className="text-2xl font-bold text-gray-900">
//                       {deal.price}
//                     </p>
//                     <p className="text-md font-medium text-gray-500 line-through">
//                       {deal.originalPrice}
//                     </p>
//                   </div>
//                   <button className="mt-4 w-full bg-[#ff8c00] text-white font-semibold py-2 px-4 rounded-lg hover:bg-orange-600 transition-colors duration-300">
//                     Book Now
//                   </button>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }
// export const DealsOfTheDay = () => {
//   return null
// }