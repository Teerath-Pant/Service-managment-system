import ProviderHeader from '@/components/partner/header';
import ProviderSidebar from '@/components/partner/sidebar';
import { authClient } from '@/lib/auth-client';
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { useState } from 'react';

/* oxlint-disable typescript/only-throw-error */
export const Route = createFileRoute('/partner')({
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (!session.data) {
      throw redirect({
        to: '/',
      });
    }
    if (session.data.user.role !== 'partner') {
      throw redirect({
        to: '/',
      });
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);  
  return (
    <div className="flex h-screen bg-gray-100">
      <ProviderSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <ProviderHeader setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 overflow-auto p-6 sm:p-4 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
