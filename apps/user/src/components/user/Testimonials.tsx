export const testimonials = "testimonals"

// import { Star } from "lucide-react";

// const testimonials = [
//   {
//     id: 1,
//     rating: 5,
//     content: `I was so impressed with the professionalism and efficiency of the AC repair team. They fixed my unit in no time and were very courteous. Highly recommend!`,
//     author: "Priya Sharma",
//     avatarSrc: "https://randomuser.me/api/portraits/women/44.jpg",
//   },
//   {
//     id: 2,
//     rating: 5,
//     content: `The water purifier service was excellent. The technician was knowledgeable and explained everything clearly. My water tastes so much better now.`,
//     author: "Amit Singh",
//     avatarSrc: "https://randomuser.me/api/portraits/men/32.jpg",
//   },
//   {
//     id: 3,
//     rating: 4,
//     content: `Great service for bathroom fittings. The installation was quick and the quality of the products is top-notch. The team was very professional.`,
//     author: "Anjali Mehta",
//     avatarSrc: "https://randomuser.me/api/portraits/women/65.jpg",
//   },
// ];

// export default function Testimonials() {
//   return (
//     <section className="bg-white py-16 sm:py-24">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="text-center">
//           <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
//             What Our Customers Are Saying
//           </h2>
//           <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-500">
//             We pride ourselves on delivering exceptional service. Here's what
//             our clients think.
//           </p>
//         </div>
//         <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-3">
//           {testimonials.map((testimonial) => (
//             <div
//               key={testimonial.id}
//               className="bg-gray-50 p-8 rounded-2xl shadow-sm"
//             >
//               <div className="flex items-center">
//                 {[...Array(5)].map((_, i) => (
//                   <Star
//                     key={i}
//                     className={`h-5 w-5 ${
//                       i < testimonial.rating
//                         ? "text-yellow-400"
//                         : "text-gray-300"
//                     }`}
//                     fill="currentColor"
//                   />
//                 ))}
//               </div>
//               <blockquote className="mt-6 text-gray-700">
//                 <p>{testimonial.content}</p>
//               </blockquote>
//               <figcaption className="mt-6 flex items-center gap-x-4">
//                 <img
//                   className="h-12 w-12 rounded-full bg-gray-200"
//                   src={testimonial.avatarSrc}
//                   alt=""
//                 />
//                 <div>
//                   <div className="font-semibold text-gray-900">
//                     {testimonial.author}
//                   </div>
//                 </div>
//               </figcaption>
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }
// export const Testimonials = () => {
//   return null
// }