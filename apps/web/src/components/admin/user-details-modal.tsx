export const data = "nothing"

// export const data = "nothing"


// import {
//   X,
//   Mail,
//   Phone,
//   MapPin,
//   Calendar,
//   Clock,
//   CheckCircle,
// } from "lucide-react";
// import { type AdminUser } from "./AdminPartnersTable";
// type Props = {
//   user: AdminUser;
//   onClose: () => void;
// };


// const getMockBookings = (userId: string) => {
//   // Simple mock data for booking history
//   return [
//     {
//       id: `BK-${userId}01`,
//       service: "Deep House Cleaning",
//       date: "Oct 24, 2023",
//       amount: "$85",
//       status: "Completed",
//     },
//     {
//       id: `BK-${userId}02`,
//       service: "AC Repair",
//       date: "Nov 12, 2023",
//       amount: "$150",
//       status: "Completed",
//     },
//     {
//       id: `BK-${userId}03`,
//       service: "Plumbing Fix",
//       date: "Dec 05, 2023",
//       amount: "$60",
//       status: "Active",
//     },
//   ];
// };

// export default function UserDetailsModal({ user, onClose }: Props) {
//   const mockBookings = getMockBookings(user.id);

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
//       <div
//         className="bg-white w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
//         onClick={(e) => e.stopPropagation()}
//       >
//         {/* Header */}
//         <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
//           <h3 className="text-lg font-semibold text-[#1f2937]">User Details</h3>
//           <button
//             onClick={onClose}
//             className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-1.5 rounded-full transition-colors"
//           >
//             <X className="w-5 h-5" />
//           </button>
//         </div>

//         {/* Body */}
//         <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-3 gap-6">
//           {/* Left Column: Profile Section */}
//           <div className="md:col-span-1 border-r border-gray-100 pr-6">
//             <div className="flex flex-col items-center pb-6 border-b border-gray-100">
//               <div className="h-24 w-24 rounded-full bg-orange-100 text-[#ff8c00] flex items-center justify-center font-bold text-4xl mb-4 border-4 border-white shadow-sm">
//                 {user.avatar ? (
//                   <img
//                     src={user.avatar}
//                     alt={user.name}
//                     className="h-full w-full rounded-full object-cover"
//                   />
//                 ) : (
//                   user.name.charAt(0)
//                 )}
//               </div>
//               <h4 className="text-xl font-bold text-[#1f2937] text-center">
//                 {user.name}
//               </h4>
//               <div className="flex items-center space-x-2 mt-2">
//                 <span
//                   className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
//                     user.role === "Admin"
//                       ? "bg-gray-100 text-gray-700"
//                       : user.role === "Provider"
//                         ? "bg-purple-50 text-purple-700"
//                         : "bg-blue-50 text-blue-700"
//                   }`}
//                 >
//                   {user.role}
//                 </span>
//                 <span
//                   className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
//                     user.status === "Active"
//                       ? "bg-green-50 text-green-700"
//                       : user.status === "Blocked"
//                         ? "bg-red-50 text-red-700"
//                         : "bg-gray-100 text-gray-700"
//                   }`}
//                 >
//                   {user.status}
//                 </span>
//               </div>
//             </div>

//             {/* Details List */}
//             <div className="pt-6 space-y-4">
//               <div className="flex flex-col">
//                 <span className="flex items-center text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
//                   <Mail className="w-3.5 h-3.5 mr-1.5" /> Email
//                 </span>
//                 <span
//                   className="text-sm font-medium text-[#1f2937] truncate"
//                   title={user.email}
//                 >
//                   {user.email}
//                 </span>
//               </div>

//               <div className="flex flex-col">
//                 <span className="flex items-center text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
//                   <Phone className="w-3.5 h-3.5 mr-1.5" /> Phone
//                 </span>
//                 <span className="text-sm font-medium text-[#1f2937]">
//                   {user.phone}
//                 </span>
//               </div>

//               <div className="flex flex-col">
//                 <span className="flex items-center text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
//                   <MapPin className="w-3.5 h-3.5 mr-1.5" /> Address
//                 </span>
//                 <span className="text-sm font-medium text-[#1f2937]">
//                   {user.address || "N/A"}
//                 </span>
//               </div>

//               <div className="flex flex-col">
//                 <span className="flex items-center text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
//                   <Calendar className="w-3.5 h-3.5 mr-1.5" /> Joined Date
//                 </span>
//                 <span className="text-sm font-medium text-[#1f2937]">
//                   {user.joinDate}
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* Right Column: Booking History */}
//           <div className="md:col-span-2 flex flex-col">
//             <h4 className="text-lg font-semibold text-[#1f2937] mb-4">
//               {user.role === "Provider" ? "Job History" : "Booking History"}
//             </h4>

//             <div className="flex-1 overflow-y-auto pr-2">
//               <div className="space-y-3">
//                 {mockBookings.map((booking) => (
//                   <div
//                     key={booking.id}
//                     className="bg-white border border-gray-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-sm transition-shadow"
//                   >
//                     <div className="flex flex-col">
//                       <span className="text-[#1f2937] font-medium text-sm">
//                         {booking.service}
//                       </span>
//                       <span className="text-gray-500 text-xs mt-0.5">
//                         {booking.id}
//                       </span>
//                     </div>
//                     <div className="flex flex-col sm:items-end">
//                       <span className="text-[#ff8c00] font-semibold text-sm">
//                         {booking.amount}
//                       </span>
//                       <div className="flex items-center mt-1 space-x-2">
//                         <span className="flex items-center text-gray-500 text-xs">
//                           <Calendar className="w-3 h-3 mr-1" />
//                           {booking.date}
//                         </span>
//                         <span
//                           className={`flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${
//                             booking.status === "Completed"
//                               ? "bg-green-50 text-green-700"
//                               : "bg-blue-50 text-blue-700"
//                           }`}
//                         >
//                           {booking.status === "Completed" ? (
//                             <CheckCircle className="w-3 h-3 mr-1" />
//                           ) : (
//                             <Clock className="w-3 h-3 mr-1" />
//                           )}
//                           {booking.status}
//                         </span>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>

//               <div className="mt-6 flex justify-center">
//                 <button className="text-sm font-medium text-orange-500 hover:text-orange-600 transition-colors">
//                   Load More History
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
//           <button
//             onClick={onClose}
//             className="px-4 py-2 bg-white border border-gray-200 text-sm font-medium text-[#1f2937] rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
//           >
//             Close
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
