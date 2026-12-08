import { createFileRoute } from '@tanstack/react-router'
import { DashboardStats } from '@/components/admin/dashboard/dashboard-stats'
// import { RevenueChart } from '@/components/admin/dashboard/RevenueChart'
import { RecentBookings } from '@/components/admin/dashboard/recent-bookings'

export const Route = createFileRoute('/_panel/')({
  component: AdminDashboardIndex,
})

function AdminDashboardIndex() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1f2937]">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-gray-500">
          Live numbers from your platform.
        </p>
      </div>

      <DashboardStats />

      <RecentBookings />
    </div>
  )
}
