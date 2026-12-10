import { Tabs } from 'expo-router/tabs';

import { TabBar } from '@/components/shared/tab-bar';
import { useTheme } from '@/lib/shared/use-theme';
import { useAssignments } from '@/lib/partner';

export default function PartnerTabsLayout() {
  const theme = useTheme();
  const fresh = useAssignments().data?.items.filter((a) => a.status === 'assigned').length;
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: theme.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Jobs', tabBarBadge: fresh || undefined }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
