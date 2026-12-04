import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@/lib/rpc";
import { Eye, Search, Loader2, X, MapPin, Calendar } from "lucide-react";
import Pagination from "@/components/admin/shared/pagination";

const PAGE_SIZE = 10;

const formatGender = (gender: string | null) => {
  if (gender === null || gender === "") {
    return "Not Specified";
  }
  return gender
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const AdminCustomersTable = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null,
  );

  const listQuery = rpc.customerProfiles.listAll.queryOptions({
    input: { page, pageSize: PAGE_SIZE },
  });
  const { data, isLoading } = useQuery(listQuery);

  const visibleCustomers = useMemo(() => {
    if (!data) {
      return [];
    }
    if (!searchTerm.trim()) {
      return data.items;
    }
    const term = searchTerm.toLowerCase();
    return data.items.filter(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        c.email.toLowerCase().includes(term),
    );
  }, [data, searchTerm]);

  const selectedCustomer = data?.items.find((c) => c.id === selectedCustomerId);

  return (
    <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 space-y-3">
        <div className="relative max-w-sm w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            placeholder="Search this page by name or email..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
            }}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="py-4 px-6 font-medium text-sm text-gray-500">
                Name
              </th>
              <th className="py-4 px-6 font-medium text-sm text-gray-500">
                Email
              </th>
              <th className="py-4 px-6 font-medium text-sm text-gray-500">
                Gender
              </th>
              <th className="py-4 px-6 font-medium text-sm text-gray-500">
                Date of Birth
              </th>
              <th className="py-4 px-6 font-medium text-sm text-gray-500">
                Default Address
              </th>
              <th className="py-4 px-6 font-medium text-sm text-gray-500 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading && (
              <tr>
                <td
                  colSpan={6}
                  className="py-10 text-center text-sm text-gray-400"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Loader2 size={20} className="animate-spin text-gray-300" />
                    <span>Loading customers...</span>
                  </div>
                </td>
              </tr>
            )}

            {!isLoading &&
              visibleCustomers.map((customer) => (
                <tr
                  key={customer.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-full bg-orange-100 text-[#ff8c00] flex items-center justify-center font-bold text-xs shrink-0">
                        {customer.name.charAt(0)}
                      </div>
                      <span className="font-medium text-[#1f2937] text-sm">
                        {customer.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">
                    {customer.email}
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">
                    {formatGender(customer.gender)}
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">
                    {customer.dob === null
                      ? "Not Added"
                      : new Date(customer.dob).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                  </td>
                  <td className="py-4 px-6 text-sm">
                    {customer.defaultAddressId === null ? (
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                        Not Set
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                        Set
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-sm text-right">
                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        aria-label="View details"
                        onClick={() => {
                          setSelectedCustomerId(customer.id);
                        }}
                        className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-[#ff8c00] bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" aria-hidden="true" />
                        <span className="sr-only">View details</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

            {!isLoading && visibleCustomers.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="py-8 text-center text-gray-500 text-sm"
                >
                  No customers found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-2 border-t border-gray-100 bg-white mt-auto">
        {data && (
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            pageSize={PAGE_SIZE}
            totalItems={data.total}
            itemsCount={data.items.length}
            onPageChange={setPage}
          />
        )}
      </div>

      {/* View Details Modal — self-contained, no separate detail route/API needed */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-800">
                Customer Details
              </h3>
              <button
                aria-label="cencel"
                onClick={() => {
                  setSelectedCustomerId(null);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-orange-100 text-[#ff8c00] flex items-center justify-center font-bold text-lg shrink-0">
                {selectedCustomer.name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-slate-800">
                  {selectedCustomer.name}
                </p>
                <p className="text-xs text-slate-500">
                  {selectedCustomer.email}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <DetailRow
                label="Gender"
                value={formatGender(selectedCustomer.gender)}
              />
              <DetailRow
                label="Date of Birth"
                value={
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    {selectedCustomer.dob === null
                      ? "Not Added"
                      : new Date(selectedCustomer.dob).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                  </span>
                }
              />
              <DetailRow
                label="Default Address"
                value={
                  <span className="flex items-center gap-1">
                    <MapPin size={12} />
                    {selectedCustomer.defaultAddressId === null
                      ? "Not Set"
                      : "Set"}
                  </span>
                }
              />
              <DetailRow
                label="Customer Since"
                value={new Date(selectedCustomer.createdAt).toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  },
                )}
              />
            </div>

            <div className="space-y-0.5">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Customer ID
              </p>
              <p className="text-xs font-mono text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 overflow-x-auto">
                {selectedCustomer.id}
              </p>
            </div>

            <button
              onClick={() => {
                setSelectedCustomerId(null);
              }}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div className="space-y-0.5">
    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
      {label}
    </p>
    <div className="font-medium text-slate-700">{value}</div>
  </div>
);

export default AdminCustomersTable;
