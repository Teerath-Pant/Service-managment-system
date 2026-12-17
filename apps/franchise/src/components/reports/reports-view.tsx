import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Briefcase,
  CalendarDays,
  Download,
  IndianRupee,
  Layers,
  Percent,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { franchiseReportQueries } from "@/apis/reports.api";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import type { FranchiseReportCategory } from "@/schema/reports.schema";

const REPORT_TABS: {
  id: FranchiseReportCategory;
  label: string;
  icon: typeof CalendarDays;
}[] = [
  { id: "bookings", label: "Booking Reports", icon: CalendarDays },
  { id: "revenue", label: "Revenue Reports", icon: IndianRupee },
  { id: "partners", label: "Partner Performance", icon: Briefcase },
  { id: "services", label: "Service Performance", icon: Layers },
  { id: "commission", label: "Commission Reports", icon: Percent },
];

function handleExportReport() {
  toast.info(
    "Connect a backend report endpoint in src/apis/reports.api.ts to export CSV/PDF reports.",
  );
}

export function ReportsView() {
  const [tab, setTab] = useState<FranchiseReportCategory>("bookings");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const rangeParams = {
    dateFrom: dateFrom === "" ? undefined : dateFrom,
    dateTo: dateTo === "" ? undefined : dateTo,
  };

  const bookingsReport = useQuery(franchiseReportQueries.bookings(rangeParams));
  const revenueReport = useQuery(franchiseReportQueries.revenue(rangeParams));
  const partnerReport = useQuery(franchiseReportQueries.partners(rangeParams));
  const serviceReport = useQuery(franchiseReportQueries.services(rangeParams));
  const commissionReport = useQuery(
    franchiseReportQueries.commission(rangeParams),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={BarChart3}
        title="Reports & Analytics"
        description="Analyze territory bookings, revenue, partner efficiency, service demand, and commission splits."
        actions={
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <Download size={14} />
            <span>Export Report</span>
          </button>
        }
      />

      {/* Tabs + Date Filter Bar */}
      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-3">
          {REPORT_TABS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  tab === item.id
                    ? "bg-orange-50 text-[#e67300] ring-1 ring-orange-200"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={13} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <label
              htmlFor="report-date-from"
              className="font-semibold text-slate-500"
            >
              From:
            </label>
            <input
              id="report-date-from"
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label
              htmlFor="report-date-to"
              className="font-semibold text-slate-500"
            >
              To:
            </label>
            <input
              id="report-date-to"
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:bg-white focus:outline-none"
            />
          </div>

          {(dateFrom !== "" || dateTo !== "") && (
            <button
              type="button"
              onClick={() => {
                setDateFrom("");
                setDateTo("");
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Report Content Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {tab === "bookings" && (
          <>
            {bookingsReport.isLoading && (
              <LoadingState label="Loading booking reports…" />
            )}
            {!bookingsReport.isLoading &&
              (bookingsReport.data?.length ?? 0) === 0 && (
                <EmptyState
                  icon={CalendarDays}
                  title="No Booking Report Data"
                  description="Booking volume, completion rates, and cancellation trends will render here once connected to the reporting API."
                />
              )}
            {!bookingsReport.isLoading &&
              (bookingsReport.data?.length ?? 0) > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-6 py-3">Period</th>
                        <th className="px-4 py-3">Total Bookings</th>
                        <th className="px-4 py-3">Completed</th>
                        <th className="px-4 py-3">Cancelled</th>
                        <th className="px-6 py-3 text-right">
                          Completion Rate
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {bookingsReport.data?.map((row) => (
                        <tr key={row.period}>
                          <td className="px-6 py-3.5 font-bold text-slate-800">
                            {row.period}
                          </td>
                          <td className="px-4 py-3.5">{row.totalBookings}</td>
                          <td className="px-4 py-3.5 text-emerald-700">
                            {row.completed}
                          </td>
                          <td className="px-4 py-3.5 text-rose-600">
                            {row.cancelled}
                          </td>
                          <td className="px-6 py-3.5 text-right font-bold">
                            {row.completionRate}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </>
        )}

        {tab === "revenue" && (
          <>
            {revenueReport.isLoading && (
              <LoadingState label="Loading revenue reports…" />
            )}
            {!revenueReport.isLoading &&
              (revenueReport.data?.length ?? 0) === 0 && (
                <EmptyState
                  icon={IndianRupee}
                  title="No Revenue Report Data"
                  description="Period-wise gross revenue, discounts, taxes, and net revenue totals will appear here once backend reporting is wired."
                />
              )}
            {!revenueReport.isLoading &&
              (revenueReport.data?.length ?? 0) > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-6 py-3">Period</th>
                        <th className="px-4 py-3">Gross Revenue</th>
                        <th className="px-4 py-3">Discounts</th>
                        <th className="px-4 py-3">Taxes</th>
                        <th className="px-6 py-3 text-right">Net Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {revenueReport.data?.map((row) => (
                        <tr key={row.period}>
                          <td className="px-6 py-3.5 font-bold text-slate-800">
                            {row.period}
                          </td>
                          <td className="px-4 py-3.5">₹{row.grossRevenue}</td>
                          <td className="px-4 py-3.5">₹{row.discounts}</td>
                          <td className="px-4 py-3.5">₹{row.taxes}</td>
                          <td className="px-6 py-3.5 text-right font-bold text-emerald-700">
                            ₹{row.netRevenue}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </>
        )}

        {tab === "partners" && (
          <>
            {partnerReport.isLoading && (
              <LoadingState label="Loading partner performance…" />
            )}
            {!partnerReport.isLoading &&
              (partnerReport.data?.length ?? 0) === 0 && (
                <EmptyState
                  icon={Briefcase}
                  title="No Partner Performance Data"
                  description="Partner job completion counts, customer ratings, and generated revenue metrics will appear here."
                />
              )}
            {!partnerReport.isLoading &&
              (partnerReport.data?.length ?? 0) > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-6 py-3">Partner</th>
                        <th className="px-4 py-3">Completed Jobs</th>
                        <th className="px-4 py-3">Cancelled</th>
                        <th className="px-4 py-3">Avg. Rating</th>
                        <th className="px-6 py-3 text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {partnerReport.data?.map((row) => (
                        <tr key={row.partnerId}>
                          <td className="px-6 py-3.5 font-bold text-slate-800">
                            {row.partnerName}
                          </td>
                          <td className="px-4 py-3.5">{row.completedJobs}</td>
                          <td className="px-4 py-3.5">{row.cancelledJobs}</td>
                          <td className="px-4 py-3.5">{row.averageRating}</td>
                          <td className="px-6 py-3.5 text-right font-bold text-slate-900">
                            ₹{row.revenueGenerated}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </>
        )}

        {tab === "services" && (
          <>
            {serviceReport.isLoading && (
              <LoadingState label="Loading service performance…" />
            )}
            {!serviceReport.isLoading &&
              (serviceReport.data?.length ?? 0) === 0 && (
                <EmptyState
                  icon={Layers}
                  title="No Service Performance Data"
                  description="Top-performing categories, service booking counts, and revenue contributions will display here."
                />
              )}
            {!serviceReport.isLoading &&
              (serviceReport.data?.length ?? 0) > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-6 py-3">Service</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Bookings</th>
                        <th className="px-6 py-3 text-right">Gross Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {serviceReport.data?.map((row) => (
                        <tr key={row.serviceId}>
                          <td className="px-6 py-3.5 font-bold text-slate-800">
                            {row.serviceName}
                          </td>
                          <td className="px-4 py-3.5 text-slate-600">
                            {row.categoryName}
                          </td>
                          <td className="px-4 py-3.5">{row.bookingsCount}</td>
                          <td className="px-6 py-3.5 text-right font-bold text-slate-900">
                            ₹{row.grossRevenue}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </>
        )}

        {tab === "commission" && (
          <>
            {commissionReport.isLoading && (
              <LoadingState label="Loading commission reports…" />
            )}
            {!commissionReport.isLoading &&
              (commissionReport.data?.length ?? 0) === 0 && (
                <EmptyState
                  icon={Percent}
                  title="No Commission Report Data"
                  description="Company commission vs. franchise earnings and partner shares per period will display here."
                />
              )}
            {!commissionReport.isLoading &&
              (commissionReport.data?.length ?? 0) > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-6 py-3">Period</th>
                        <th className="px-4 py-3">Gross Revenue</th>
                        <th className="px-4 py-3">Company Commission</th>
                        <th className="px-4 py-3">Franchise Earnings</th>
                        <th className="px-6 py-3 text-right">
                          Partner Earnings
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {commissionReport.data?.map((row) => (
                        <tr key={row.period}>
                          <td className="px-6 py-3.5 font-bold text-slate-800">
                            {row.period}
                          </td>
                          <td className="px-4 py-3.5">₹{row.grossRevenue}</td>
                          <td className="px-4 py-3.5">
                            ₹{row.companyCommission}
                          </td>
                          <td className="px-4 py-3.5 font-bold text-emerald-700">
                            ₹{row.franchiseEarnings}
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            ₹{row.partnerEarnings}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </>
        )}
      </div>
    </div>
  );
}
