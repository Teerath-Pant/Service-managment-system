export const breadcrumbs = "breadcrumbs";

// import { Link } from "@tanstack/react-router";
// import { ChevronRight } from "lucide-react";

// interface BreadcrumbItem {
//   name: string;
//   href: string;
// }

// interface BreadcrumbsProps {
//   items: BreadcrumbItem[];
// }


// export default function Breadcrumbs({ items }: BreadcrumbsProps) {
//   return (
//     <nav className="flex" aria-label="Breadcrumb">
//       <ol role="list" className="flex items-center space-x-2">
//         {items.map((item, index) => (
//           <li key={item.name}>
//             <div className="flex items-center">
//               {index > 0 && (
//                 <ChevronRight
//                   className="shrink-0 h-5 w-5 text-gray-400 mr-2"
//                   aria-hidden="true"
//                 />
//               )}
//               <Link
//                 to={item.href}
//                 className="text-sm font-medium text-gray-500 hover:text-gray-700"
//                 aria-current={index === items.length - 1 ? "page" : undefined}
//               >
//                 {item.name}
//               </Link>
//             </div>
//           </li>
//         ))}
//       </ol>
//     </nav>
//   );
// }
