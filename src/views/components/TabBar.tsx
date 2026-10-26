import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '../theme/meta';
import { colors, shadow } from '../theme/tokens';
import { AppText } from './AppText';

const TABS: Record<string, { label: string; icon: IconName; iconActive: IconName }> = {
  index: { label: 'My Pets', icon: 'paw-outline', iconActive: 'paw' },
  reminders: { label: 'Reminders', icon: 'alarm-outline', iconActive: 'alarm' },
  vets: { label: 'Nearby Vets', icon: 'medkit-outline', iconActive: 'medkit' },
  'lost-found': { label: 'Lost & Found', icon: 'megaphone-outline', iconActive: 'megaphone' },
};

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View className="absolute bottom-0 left-0 right-0 flex-row items-end rounded-t-[28px] bg-white px-2 pt-2.5" style={[shadow.raised, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {state.routes.map((route, index) => {
        const meta = TABS[route.name];
        if (!meta) return null;
        const focused = state.index === index;
        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable key={route.key} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={meta.label} className="flex-1 items-center">
            <View className={`h-9 w-14 items-center justify-center rounded-pill ${focused ? 'bg-lavender-light' : ''}`}>
              <Ionicons name={focused ? meta.iconActive : meta.icon} size={22} color={focused ? colors.grape : colors.cocoa} />
            </View>
            <AppText variant="tiny" className="mt-0.5" style={{ color: focused ? colors.grapeDark : colors.cocoa }}>{meta.label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
