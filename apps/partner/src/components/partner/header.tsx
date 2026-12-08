import { authClient } from "@shared/lib/auth-client";
import { Menu } from "lucide-react";
import NotificationBell from "@shared/components/notification-bell";


type Props = { setSidebarOpen: (open: boolean) => void };


export default function ProviderHeader({ setSidebarOpen }: Props) {
  const { data } = authClient.useSession();
  return (
    <header className="h-16 bg-white shadow-sm flex items-center px-4 justify-between border-b border-gray-100">
      <div className="flex items-center">
        <button
          className="p-2 mr-4 lg:hidden hover:text-[#ff8c00] transition-colors"
          onClick={() => {setSidebarOpen(true)}}
        >
          <Menu className="w-6 h-6" />
        </button>
        <h2 className="text-lg font-semibold text-[#1f2937]">
          Welcome back{" "}
          <span className="text-[#ff8c00] hidden sm:inline uppercase text-xl font-bold">
            {data?.user?.name ?? "Partner"}
          </span>
        </h2>
      </div>
      <div className="flex items-center gap-4">
      <NotificationBell />
      <div className="w-8 h-8 rounded-full bg-[#ff8c00] text-white flex items-center justify-center font-semibold overflow-hidden">
        {data?.user?.image!==null && data?.user.image!==undefined ? (
          <img
            src={data.user.image}
            alt={data.user.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span>{data?.user?.name?.charAt(0).toUpperCase()}</span>
        )}
      </div>
      </div>
    </header>
  );
}
