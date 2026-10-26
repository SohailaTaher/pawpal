import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, TextInput, View, type ViewStyle } from 'react-native';
import { statusMeta, type Accent, type IconName, type Status } from '../theme/meta';
import { colors, gradients, shadow } from '../theme/tokens';
import { AppText } from './AppText';

export function Card({
  children,
  className = '',
  onPress,
  style,
  accessibilityLabel,
}: {
  children: ReactNode;
  className?: string;
  onPress?: () => void;
  style?: ViewStyle;
  accessibilityLabel?: string;
}) {
  const base = `bg-white rounded-card p-4 ${className}`;
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        className={`${base} active:opacity-80`}
        style={[shadow.card, style]}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <View className={base} style={[shadow.card, style]}>
      {children}
    </View>
  );
}

export function GradientCard({
  colors: c = gradients.dream,
  children,
  style,
  onPress,
  className = '',
}: {
  colors?: readonly [string, string, ...string[]];
  children: ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  className?: string;
}) {
  const body = (
    <LinearGradient colors={c} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ borderRadius: 24, padding: 18, overflow: 'hidden' }, style]}>
      {children}
    </LinearGradient>
  );
  return (
    <View className={className} style={[shadow.raised, { borderRadius: 24 }]}>
      {onPress ? (
        <Pressable onPress={onPress} accessibilityRole="button" className="active:opacity-90">
          {body}
        </Pressable>
      ) : (
        body
      )}
    </View>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  className = '',
  compact,
}: {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  className?: string;
  compact?: boolean;
}) {
  const height = compact ? 42 : 54;
  const textColor =
    variant === 'primary' ? '#fff' : variant === 'danger' ? colors.coralDark : variant === 'ghost' ? colors.cocoa : colors.grapeDark;
  const content = (
    <View className="flex-row items-center justify-center" style={{ height, paddingHorizontal: 18 }}>
      {icon ? <Ionicons name={icon} size={compact ? 17 : 19} color={textColor} style={{ marginRight: 8 }} /> : null}
      <AppText variant="h3" style={{ color: textColor }} numberOfLines={1}>
        {title}
      </AppText>
    </View>
  );
  const variantClass = {
    primary: '',
    secondary: 'bg-lavender-light',
    outline: 'bg-white border-2 border-lavender',
    danger: 'bg-blush-light',
    ghost: 'bg-transparent',
  }[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={`rounded-2xl overflow-hidden active:opacity-80 ${variantClass} ${disabled ? 'opacity-50' : ''} ${className}`}
      style={variant === 'primary' ? shadow.raised : undefined}
    >
      {variant === 'primary' ? (
        <LinearGradient colors={gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </Pressable>
  );
}

export function IconButton({
  icon,
  onPress,
  label,
  tint = colors.ink,
  bg = 'bg-white',
  badge,
}: {
  icon: IconName;
  onPress: () => void;
  label: string;
  tint?: string;
  bg?: string;
  badge?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      className={`h-12 w-12 items-center justify-center rounded-2xl active:opacity-70 ${bg}`}
      style={shadow.soft}
    >
      <Ionicons name={icon} size={22} color={tint} />
      {badge ? <View className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full border-2 border-white bg-coral" /> : null}
    </Pressable>
  );
}

export function IconBubble({ icon, accent, size = 44 }: { icon: IconName; accent: Accent; size?: number }) {
  return (
    <View
      style={{ width: size, height: size, borderRadius: size * 0.36, backgroundColor: accent.bg }}
      className="items-center justify-center"
    >
      <Ionicons name={icon} size={size * 0.5} color={accent.fg} />
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={`mr-2 mb-2 flex-row items-center rounded-pill px-4 active:opacity-80 ${
        selected ? 'bg-grape' : 'bg-white border border-mist'
      }`}
      style={{ minHeight: 40 }}
    >
      {icon ? <Ionicons name={icon} size={15} color={selected ? '#fff' : colors.cocoa} style={{ marginRight: 6 }} /> : null}
      <AppText variant="label" style={{ color: selected ? '#fff' : colors.cocoa }}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function StatusPill({ status, label }: { status: Status; label?: string }) {
  const m = statusMeta[status];
  return (
    <View className="flex-row items-center self-start rounded-pill px-2.5 py-1" style={{ backgroundColor: m.accent.bg }}>
      <Ionicons name={m.icon} size={12} color={m.accent.fg} style={{ marginRight: 4 }} />
      <AppText variant="tiny" style={{ color: m.accent.fg }}>
        {label ?? m.label}
      </AppText>
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View className="mb-3 mt-6 flex-row items-center justify-between">
      <AppText variant="h2">{title}</AppText>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
          <AppText variant="label" style={{ color: colors.grapeDark }}>
            {action}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search…',
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <View className="h-12 flex-row items-center rounded-2xl border border-mist bg-white px-4" style={shadow.soft}>
      <Ionicons name="search" size={19} color={colors.cocoa} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9C8B84"
        className="ml-2 flex-1 font-regular text-[15px] text-ink"
        style={{ outlineStyle: 'none' } as never}
        accessibilityLabel={placeholder}
        returnKeyType="search"
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityLabel="Clear search">
          <Ionicons name="close-circle" size={19} color="#B9ABA5" />
        </Pressable>
      ) : null}
    </View>
  );
}

export function InfoTile({ icon, label, value, accent }: { icon: IconName; label: string; value: string; accent: Accent }) {
  return (
    <View className="mb-3 flex-row items-center rounded-2xl p-3" style={{ backgroundColor: accent.bg, width: '48.5%' }}>
      <View className="mr-2.5 h-9 w-9 items-center justify-center rounded-xl bg-white">
        <Ionicons name={icon} size={17} color={accent.fg} />
      </View>
      <View className="flex-1">
        <AppText variant="tiny">{label}</AppText>
        <AppText variant="label" numberOfLines={1}>
          {value}
        </AppText>
      </View>
    </View>
  );
}

export function EmptyState({ icon, title, message, action }: { icon: IconName; title: string; message: string; action?: ReactNode }) {
  return (
    <View className="items-center rounded-card border border-dashed border-lavender-dark bg-white/60 px-6 py-8">
      <View className="mb-3 h-14 w-14 items-center justify-center rounded-2xl bg-lavender-light">
        <Ionicons name={icon} size={26} color={colors.grape} />
      </View>
      <AppText variant="h3" className="text-center">
        {title}
      </AppText>
      <AppText variant="caption" className="mt-1 text-center">
        {message}
      </AppText>
      {action ? <View className="mt-4 self-stretch">{action}</View> : null}
    </View>
  );
}

export function SampleNotice({ text }: { text: string }) {
  return (
    <View className="flex-row items-start rounded-2xl bg-butter-light px-3 py-2.5">
      <Ionicons name="information-circle" size={17} color="#8A6D12" style={{ marginTop: 1 }} />
      <AppText variant="caption" className="ml-2 flex-1" style={{ color: '#6E570E' }}>
        {text}
      </AppText>
    </View>
  );
}

export function Divider() {
  return <View className="my-3 h-px bg-mist" />;
}

export function Row({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <View className={`flex-row items-center ${className}`}>{children}</View>;
}
