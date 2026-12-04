import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  itemsCount: number; 
  onPageChange: (page: number) => void;
}

const Pagination = ({
  page,
  totalPages,
  pageSize,
  totalItems,
  itemsCount,
  onPageChange,
}: PaginationProps) => {
  if (totalPages < 0) {return null;}

  // Exact row boundaries calculate karne ke liye math logic
  const from = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = totalItems === 0 ? 0 : (page - 1) * pageSize + itemsCount;

  // Static safe fallback parameters setup
  const safeTotalPages = totalPages || 1;
  const safeCurrentPage = page || 1;

  return (
    <div className="flex items-center flex-wrap justify-between gap-4 pt-2  select-none">
      {/* Left Block: Dynamic Entries Status */}
      <div className="text-xs flex-1 font-medium text-slate-400 text-nowrap">
        Showing <span className="text-slate-700 font-bold px-0.5">{from}</span>{" "}
        to
        <span className="text-slate-700 font-bold px-0.5">{to}</span> of
        <span className="text-slate-700 font-bold px-0.5">
          {totalItems || 0}
        </span>
        entries
      </div>

      {/* Right Block: Compact Modern Navigation Cluster */}
      <div className="flex items-center gap-1 ml-auto sm:ml-0">
        {/* Prev Button */}
        <button
          onClick={() => {onPageChange(Math.max(1, safeCurrentPage - 1))}}
          disabled={safeCurrentPage === 1 || totalItems === 0}
          className="flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-slate-200/60 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500 transition duration-150 disabled:pointer-events-none"
        >
          <ChevronLeft size={14} className="stroke-[2.5]" />
        </button>

        {/* Minimal Central Page Tag Indicator */}
        <div className="px-3 py-1.5 rounded-xl border border-slate-200/60 bg-slate-50/50 min-w-19 text-center">
          <span className="text-xs text-slate-400 font-medium">
            <span className="text-slate-800 font-bold">{safeCurrentPage}</span>{" "}
            / {safeTotalPages}
          </span>
        </div>

        {/* Next Button */}
        <button
          onClick={() =>{
            onPageChange(Math.min(safeTotalPages, safeCurrentPage + 1))}
          }
          disabled={safeCurrentPage === safeTotalPages || totalItems === 0}
          className="flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-slate-200/60 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500 transition duration-150 disabled:pointer-events-none"
        >
          <ChevronRight size={14} className="stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
