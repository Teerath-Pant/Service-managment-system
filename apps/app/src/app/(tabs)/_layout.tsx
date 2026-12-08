import { Tabs } from 'expo-router/tabs';

import { TabBar } from '@/components/tab-bar';
import { useTheme } from '@/hooks/use-theme';
import { UPCOMING, useMyBookings } from '@/lib/bookings';
import { useAppStore } from '@/store/app-store';

export default function TabsLayout() {
  const theme = useTheme();
  const { user } = useAppStore();
  const upcoming = useMyBookings(!!user).data?.items.filter((b) => UPCOMING.includes(b.status)).length;
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: theme.bg } }}>
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="bookings" options={{ title: 'Bookings', tabBarBadge: upcoming || undefined }} />
      <Tabs.Screen name="search" options={{ title: 'Search' }} />
      <Tabs.Screen name="account" options={{ title: 'Account' }} />
    </Tabs>
  );
}
