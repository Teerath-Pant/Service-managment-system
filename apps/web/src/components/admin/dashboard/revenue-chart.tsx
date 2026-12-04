export const data = "nothing"

// import { useState } from "react";
// import {
//   AreaChart,
//   Area,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
// } from "recharts";

// export const dailyData = [
//   { name: "Mon", revenue: 4000 },
//   { name: "Tue", revenue: 3000 },
//   { name: "Wed", revenue: 2000 },
//   { name: "Thu", revenue: 2780 },
//   { name: "Fri", revenue: 1890 },
//   { name: "Sat", revenue: 2390 },
//   { name: "Sun", revenue: 3490 },
// ];

// const weeklyData = [
//   { name: "Week 1", revenue: 14000 },
//   { name: "Week 2", revenue: 13000 },
//   { name: "Week 3", revenue: 12000 },
//   { name: "Week 4", revenue: 17800 },
// ];

// const monthlyData = [
//   { name: "Jan", revenue: 44000 },
//   { name: "Feb", revenue: 33000 },
//   { name: "Mar", revenue: 52000 },
//   { name: "Apr", revenue: 47800 },
//   { name: "May", revenue: 58900 },
//   { name: "Jun", revenue: 43900 },
// ];

// export function RevenueChart() {
//   const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly">(
//     "weekly",
//   );

//   const data =
//     timeframe === "daily"
//       ? dailyData
//       : timeframe === "weekly"
//         ? weeklyData
//         : monthlyData;

//   return (
//     <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full flex flex-col">
//       <div className="flex justify-between items-center mb-6">
//         <h2 className="text-lg font-semibold text-[#1f2937]">
//           Revenue Analytics
//         </h2>
//         <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg">
//           {(["daily", "weekly", "monthly"] as const).map((t) => (
//             <button
//               key={t}
//               onClick={() => setTimeframe(t)}
//               className={`px-3 py-1 text-sm font-medium rounded-md capitalize transition-colors ${
//                 timeframe === t
//                   ? "bg-white text-orange-500 shadow-sm"
//                   : "text-gray-500 hover:text-gray-700"
//               }`}
//             >
//               {t}
//             </button>
//           ))}
//         </div>
//       </div>
//       <div className="flex-1 min-h-75">
//         <ResponsiveContainer width="100%" height="100%">
//           <AreaChart
//             data={data}
//             margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
//           >
//             <defs>
//               <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
//                 <stop offset="5%" stopColor="#ff8c00" stopOpacity={0.3} />
//                 <stop offset="95%" stopColor="#ff8c00" stopOpacity={0} />
//               </linearGradient>
//             </defs>
//             <CartesianGrid
//               strokeDasharray="3 3"
//               vertical={false}
//               stroke="#f3f4f6"
//             />
//             <XAxis
//               dataKey="name"
//               axisLine={false}
//               tickLine={false}
//               tick={{ fill: "#6b7280", fontSize: 12 }}
//               dy={10}
//             />
//             <YAxis
//               axisLine={false}
//               tickLine={false}
//               tick={{ fill: "#6b7280", fontSize: 12 }}
//               tickFormatter={(value) => `$${value / 1000}k`}
//             />
//             <Tooltip
//               formatter={(value, _name) => [`$${value ?? 0}`, "Revenue"]}
//             />
//             <Area
//               type="monotone"
//               dataKey="revenue"
//               stroke="#ff8c00"
//               strokeWidth={3}
//               fillOpacity={1}
//               fill="url(#colorRevenue)"
//             />
//           </AreaChart>
//         </ResponsiveContainer>
//       </div>
//     </div>
//   );
// }
