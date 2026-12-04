export const FeaturedServices = "FeaturedServices";

// import { Link } from "@tanstack/react-router";
// import { Star } from "lucide-react";

// const services = [
//   {
//     id: 1,
//     name: "Full Home AC Service",
//     category: "AC Repair",
//     href: "#",
//     price: "₹499",
//     imageSrc:
//       "https://images.unsplash.com/photo-1542883339-f27c634c54d2?q=80&w=2070&auto=format&fit=crop",
//     rating: 4.8,
//     reviewCount: 124,
//   },
//   {
//     id: 2,
//     name: "RO Water Purifier Service",
//     category: "Water Purifiers",
//     href: "#",
//     price: "₹399",
//     imageSrc:
//       "https://images.unsplash.com/photo-1563502310794-9141ca443927?q=80&w=1887&auto=format&fit=crop",
//     rating: 4.9,
//     reviewCount: 210,
//   },
//   {
//     id: 3,
//     name: "Premium Bathroom Fitting",
//     category: "Bathroom Fittings",
//     href: "#",
//     price: "₹799",
//     imageSrc:
//       "https://images.unsplash.com/photo-1600566752355-70a8524457c7?q=80&w=2070&auto=format&fit=crop",
//     rating: 4.7,
//     reviewCount: 89,
//   },
//   {
//     id: 4,
//     name: "AC Installation (Split)",
//     category: "AC Repair",
//     href: "#",
//     price: "₹1,299",
//     imageSrc:
//       "https://images.unsplash.com/photo-1625210288213-576a539355a3?q=80&w=2070&auto=format&fit=crop",
//     rating: 4.8,
//     reviewCount: 156,
//   },
// ];

// export default function FeaturedServices() {
//   return (
//     <div className="bg-white">
//       <div className="max-w-7xl mx-auto py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
//         <div className="text-center">
//           <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
//             Featured Services
//           </h2>
//           <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-500">
//             Top-rated services, trusted by thousands of customers.
//           </p>
//         </div>

//         <div className="mt-16 grid grid-cols-1 gap-y-12 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 xl:gap-x-8">
//           {services.map((service) => (
//             <div
//               key={service.id}
//               className="group relative bg-white border border-gray-200 rounded-2xl flex flex-col overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300"
//             >
//               <div className="aspect-w-3 aspect-h-2 bg-gray-200 group-hover:opacity-80 transition-opacity duration-300">
//                 <img
//                   src={service.imageSrc}
//                   alt={service.name}
//                   className="w-full h-full object-center object-cover"
//                 />
//               </div>
//               <div className="flex-1 p-4 space-y-2 flex flex-col">
//                 <h3 className="text-lg font-semibold text-gray-900">
//                   <Link to={service.href}>
//                     <span aria-hidden="true" className="absolute inset-0" />
//                     {service.name}
//                   </Link>
//                 </h3>
//                 <div className="flex items-center">
//                   <div className="flex items-center">
//                     {[0, 1, 2, 3, 4].map((rating) => (
//                       <Star
//                         key={rating}
//                         className={`h-5 w-5 shrink-0 ${service.rating > rating ? "text-yellow-400" : "text-gray-300"}`}
//                         fill="currentColor"
//                         aria-hidden="true"
//                       />
//                     ))}
//                   </div>
//                   <p className="ml-2 text-sm text-gray-500">
//                     {service.reviewCount} reviews
//                   </p>
//                 </div>
//                 <div className="flex-1 flex flex-col justify-end">
//                   <p className="text-xl font-bold text-gray-900">
//                     {service.price}
//                   </p>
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
