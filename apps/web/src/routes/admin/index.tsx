import { createFileRoute } from '@tanstack/react-router'
import { DashboardStats } from '@/components/admin/dashboard/dashboard-stats'
// import { RevenueChart } from '@/components/admin/dashboard/RevenueChart'
import { RecentBookings } from '@/components/admin/dashboard/recent-bookings'

export const Route = createFileRoute('/admin/')({
  component: AdminDashboardIndex,
})

function AdminDashboardIndex() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1f2937]">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-gray-500">
          Here's what's happening with your platform today.
        </p>
      </div>

      <DashboardStats />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-100">
          <RecentBookings />
        </div>
      </div>
    </div>
  )
}
