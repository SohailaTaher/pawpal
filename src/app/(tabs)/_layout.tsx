import { Tabs } from 'expo-router/js-tabs';
import { TabBar } from '@/views/components/TabBar';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="reminders" />
      <Tabs.Screen name="vets" />
      <Tabs.Screen name="lost-found" />
    </Tabs>
  );
}
