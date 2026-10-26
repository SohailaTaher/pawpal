import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { IconName } from '../theme/meta';
import { AppText } from './AppText';
import { IconButton } from './ui';

export function Screen({
  children,
  header,
  footer,
  scroll = true,
  tabScreen = false,
}: {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  tabScreen?: boolean;
}) {
  return (
    <SafeAreaView className="flex-1 bg-cream" edges={tabScreen ? ['top'] : ['top', 'bottom']}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {header}
        {scroll ? (
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: tabScreen ? 120 : 32 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View className="flex-1 px-5">{children}</View>
        )}
        {footer ? <View className="border-t border-mist bg-cream px-5 pb-3 pt-3">{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  right,
  onBack,
}: {
  title: string;
  subtitle?: string;
  right?: { icon: IconName; label: string; onPress: () => void };
  onBack?: () => void;
}) {
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  return (
    <View className="flex-row items-center px-5 pb-3 pt-2">
      <IconButton icon="chevron-back" label="Go back" onPress={back} />
      <View className="flex-1 items-center px-2">
        <AppText variant="h2" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right ? <IconButton icon={right.icon} label={right.label} onPress={right.onPress} /> : <View className="w-12" />}
    </View>
  );
}

export function TabTitle({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View className="flex-row items-end justify-between pb-2 pt-3">
      <View className="flex-1">
        <AppText variant="display">{title}</AppText>
        {subtitle ? <AppText variant="caption" className="mt-0.5">{subtitle}</AppText> : null}
      </View>
      {right}
    </View>
  );
}
