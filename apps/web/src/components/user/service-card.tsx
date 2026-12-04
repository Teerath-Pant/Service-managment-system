export const serviceCard = "serviceCard";

// import { Link } from "@tanstack/react-router";
// import { Star } from "lucide-react";
// import type { Service } from "../../types/service";

// interface ServiceCardProps {
//   service: Service;
// }
// export const ServiceCard = () => {
//   return null;
// }

// export default function ServiceCard({ service }: ServiceCardProps) {
//   return (
//     <div
//       key={service.id}
//       className="group relative bg-white border border-gray-200 rounded-2xl flex flex-col overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300"
//     >
//       <div className="aspect-w-3 aspect-h-2 bg-gray-200 group-hover:opacity-80 transition-opacity duration-300">
//         <img
//           src={service.imageSrc}
//           alt={service.name}
//           className="w-full h-full object-center object-cover"
//         />
//       </div>
//       <div className="flex-1 p-4 space-y-2 flex flex-col">
//         <h3 className="text-lg font-semibold text-gray-900">
//           <Link to={service.href} params={{ id: service.id.toString() }}>
//             <span aria-hidden="true" className="absolute inset-0" />
//             {service.name}
//           </Link>
//         </h3>
//         <div className="flex items-center">
//           <div className="flex items-center">
//             {[0, 1, 2, 3, 4].map((rating) => (
//               <Star
//                 key={rating}
//                 className={`h-5 w-5 shrink-0 ${service.rating > rating ? "text-yellow-400" : "text-gray-300"}`}
//                 fill="currentColor"
//                 aria-hidden="true"
//               />
//             ))}
//           </div>
//           <p className="ml-2 text-sm text-gray-500">
//             {service.reviewCount} reviews
//           </p>
//         </div>
//         <div className="flex-1 flex flex-col justify-end">
//           <p className="text-xl font-bold text-gray-900">{service.price}</p>
//           <button className="mt-4 w-full bg-[#ff8c00] text-white font-semibold py-2 px-4 rounded-lg hover:bg-orange-600 transition-colors duration-300">
//             Book Now
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
