export const faq = "nothing"
// const faqs = [
//   {
//     question: "What areas do you service?",
//     answer:
//       "We currently service the entire New York metropolitan area. We are expanding to other cities soon!",
//   },
//   {
//     question: "What is your service warranty?",
//     answer:
//       "We offer a 30-day service warranty on all our repairs. If you face the same issue within 30 days, we will fix it for free.",
//   },
//   {
//     question: "How do I book a service?",
//     answer:
//       "You can book a service directly through our website by searching for the service you need and selecting a time slot that works for you. You can also call our customer support for assistance.",
//   },
//   {
//     question: "Are your technicians background-verified?",
//     answer:
//       "Yes, all our technicians go through a rigorous background check and are professionally trained to ensure your safety and provide the highest quality of service.",
//   },
// ];

// export default function Faq() {
//   return (
//     <div className="bg-gray-50">
//       <div className="max-w-7xl mx-auto py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
//         <div className="text-center">
//           <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
//             Frequently Asked Questions
//           </h2>
//           <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-500">
//             Have questions? We have answers.
//           </p>
//         </div>

//         <div className="mt-12 max-w-3xl mx-auto">
//           <dl className="space-y-4">
//             {faqs.map((faq) => (
//               <details
//                 key={faq.question}
//                 className="group bg-white p-6 rounded-2xl shadow-sm [&_summary::-webkit-details-marker]:hidden"
//               >
//                 <summary className="flex cursor-pointer items-center justify-between gap-1.5 text-gray-900">
//                   <h2 className="text-lg font-medium">{faq.question}</h2>

//                   <span className="relative h-5 w-5 shrink-0">
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className="absolute inset-0 h-5 w-5 opacity-100 group-open:opacity-0"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                       strokeWidth="2"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
//                       />
//                     </svg>

//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className="absolute inset-0 h-5 w-5 opacity-0 group-open:opacity-100"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                       strokeWidth="2"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
//                       />
//                     </svg>
//                   </span>
//                 </summary>

//                 <p className="mt-4 leading-relaxed text-gray-700">
//                   {faq.answer}
//                 </p>
//               </details>
//             ))}
//           </dl>
//         </div>
//       </div>
//     </div>
//   );
// }
