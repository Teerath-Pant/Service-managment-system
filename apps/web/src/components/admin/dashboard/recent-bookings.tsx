const bookings = [
  {
    id: "BK-7829",
    customer: "Alice Smith",
    provider: "John Doe",
    service: "Plumbing Repair",
    status: "Completed",
    date: "Oct 24, 2023",
    amount: "$120",
  },
  {
    id: "BK-7830",
    customer: "Bob Johnson",
    provider: "Sarah Lee",
    service: "House Cleaning",
    status: "Active",
    date: "Oct 25, 2023",
    amount: "$85",
  },
  {
    id: "BK-7831",
    customer: "Charlie Brown",
    provider: "Mike Davis",
    service: "AC Installation",
    status: "Pending",
    date: "Oct 26, 2023",
    amount: "$250",
  },
  {
    id: "BK-7832",
    customer: "Diana Prince",
    provider: "Emily Chen",
    service: "Electrical Wiring",
    status: "Active",
    date: "Oct 26, 2023",
    amount: "$150",
  },
  {
    id: "BK-7833",
    customer: "Evan Wright",
    provider: "Chris Wilson",
    service: "Pest Control",
    status: "Completed",
    date: "Oct 23, 2023",
    amount: "$90",
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case "Completed": {
      return "bg-green-100 text-green-700";
    }
    case "Active": {
      return "bg-blue-100 text-blue-700";
    }
    case "Pending": {
      return "bg-yellow-100 text-yellow-700";
    }
    default: {
      return "bg-gray-100 text-gray-700";
    }
  }
};

export function RecentBookings() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-full overflow-hidden flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-[#1f2937]">
          Recent Bookings
        </h2>
        <button className="text-sm font-medium text-orange-500 hover:text-orange-600 transition-colors">
          View All
        </button>
      </div>
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="text-gray-500 border-b border-gray-100">
            <tr>
              <th className="pb-3 font-medium">Booking ID</th>
              <th className="pb-3 font-medium">Customer</th>
              <th className="pb-3 font-medium">Service</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {bookings.map((booking) => (
              <tr
                key={booking.id}
                className="hover:bg-gray-50 transition-colors"
              >
                <td className="py-4 font-medium text-[#1f2937]">
                  {booking.id}
                </td>
                <td className="py-4 text-gray-600">{booking.customer}</td>
                <td className="py-4 text-gray-600">{booking.service}</td>
                <td className="py-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}
                  >
                    {booking.status}
                  </span>
                </td>
                <td className="py-4 font-medium text-[#1f2937] text-right">
                  {booking.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
