import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { IconButton } from './ui';

export function Sheet({
  title,
  subtitle,
  onClose,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/40">
        <Pressable className="flex-1" onPress={onClose} accessibilityLabel="Close sheet" />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ maxHeight: '92%' }}>
          <View className="rounded-t-[28px] bg-cream" style={{ paddingBottom: Math.max(insets.bottom, 12), flexShrink: 1 }}>
            <View className="items-center pt-2.5">
              <View className="h-1.5 w-12 rounded-full bg-lavender-dark" />
            </View>
            <View className="flex-row items-center px-5 pb-2 pt-3">
              <View className="flex-1 pr-3">
                <AppText variant="h2">{title}</AppText>
                {subtitle ? <AppText variant="caption">{subtitle}</AppText> : null}
              </View>
              <IconButton icon="close" label="Close" onPress={onClose} />
            </View>
            <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
            {footer ? <View className="border-t border-mist px-5 pt-3">{footer}</View> : null}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
