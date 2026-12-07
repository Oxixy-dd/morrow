import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { colors } from '@/constants/theme';

const tabs: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Today', icon: 'sun' },
  { name: 'journal', title: 'Journal', icon: 'journal' },
  { name: 'growth', title: 'Growth', icon: 'growth' },
  { name: 'profile', title: 'Profile', icon: 'profile' },
];

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.purple,
      tabBarInactiveTintColor: '#8E8799',
      tabBarActiveBackgroundColor: '#F3EDF9',
      tabBarStyle: { height: 68 + insets.bottom, backgroundColor: colors.surface, borderTopColor: colors.border, paddingTop: 7, paddingBottom: Math.max(insets.bottom, 7) },
      tabBarItemStyle: { borderRadius: 13, marginHorizontal: 5 },
      tabBarLabelStyle: { fontSize: 10, lineHeight: 14, fontWeight: '600', marginTop: 3 },
      tabBarHideOnKeyboard: true,
      sceneStyle: { backgroundColor: colors.background },
    }}>
      {tabs.map(tab => <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.title, tabBarIcon: ({ focused }) => <Icon name={tab.icon} color={focused ? colors.purple : '#8E8799'} size={22} /> }} />)}
    </Tabs>
  );
}
