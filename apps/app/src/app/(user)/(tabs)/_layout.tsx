import { Tabs } from 'expo-router/tabs';

import { TabBar } from '@/components/shared/tab-bar';
import { FeedbackPrompt } from '@/components/user/feedback-prompt';
import { useTheme } from '@/lib/shared/use-theme';
import { useUpcomingBookings } from '@/lib/shared/bookings';
import { useAppStore } from '@/lib/shared/app-store';

export default function TabsLayout() {
  const theme = useTheme();
  const { user } = useAppStore();
  const upcoming = useUpcomingBookings(!!user).data?.items.length;
  return (
    <>
      <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: theme.bg } }}>
        <Tabs.Screen name="home" options={{ title: 'Home' }} />
        <Tabs.Screen name="bookings" options={{ title: 'Bookings', tabBarBadge: upcoming || undefined }} />
        <Tabs.Screen name="search" options={{ title: 'Search' }} />
        <Tabs.Screen name="account" options={{ title: 'Account' }} />
      </Tabs>
      <FeedbackPrompt />
    </>
  );
}
