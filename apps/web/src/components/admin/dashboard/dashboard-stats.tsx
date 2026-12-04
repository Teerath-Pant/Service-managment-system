import { Users, Briefcase, CalendarClock, CheckCircle, Clock, DollarSign } from 'lucide-react';

const stats = [
  { label: 'Total Users', value: '1,248', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'Total Providers', value: '342', icon: Briefcase, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { label: 'Active Bookings', value: '156', icon: CalendarClock, color: 'text-orange-600', bg: 'bg-orange-50' },
  { label: 'Completed Bookings', value: '8,432', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
  { label: 'Pending Requests', value: '45', icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  { label: 'Total Revenue', value: '$45,231', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
];

export function DashboardStats() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className={`p-3 rounded-lg ${stat.bg} ${stat.color}`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <p className="text-2xl font-semibold text-[#1f2937]">{stat.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
