import AdminPartnersTable from '@/components/admin/admin-partners-table';
import { createFileRoute } from '@tanstack/react-router'


export const Route = createFileRoute('/_panel/providers')({
  component: AdminProvidersPage,
})
function AdminProvidersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1f2937]">Service Partners</h1>
        <p className="mt-1 text-sm sm:text-md text-gray-500">
          View and manage all service partners and professionals.
        </p>
      </div>
      <AdminPartnersTable/>
    </div>
  )
}
