import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';
import type { Service } from '@/model/entities/types';
import { serviceCategoryMeta } from '../theme/meta';
import { colors, shadow } from '../theme/tokens';
import { AppText } from './AppText';
import { IconBubble } from './ui';

export const go = (href: string) => router.push(href as Href);

export function ServiceCard({ service }: { service: Service }) {
  const meta = serviceCategoryMeta[service.category];
  return (
    <Pressable
      onPress={() => go(`/vet/${service.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${service.name}, ${meta.label}, ${service.area}`}
      className="mb-3 rounded-card bg-white p-4 active:opacity-80"
      style={shadow.card}
    >
      <View className="flex-row">
        <IconBubble icon={meta.icon} accent={meta.accent} size={50} />
        <View className="ml-3 flex-1">
          <View className="flex-row items-start justify-between">
            <AppText variant="h3" className="flex-1 pr-2" numberOfLines={2}>{service.name}</AppText>
            <View className="rounded-pill bg-lavender-light px-2 py-0.5">
              <AppText variant="tiny" style={{ color: colors.grapeDark }}>{service.sampleDistanceKm} km*</AppText>
            </View>
          </View>
          <AppText variant="caption">{meta.label}</AppText>
          <View className="mt-1.5 flex-row items-center">
            <Ionicons name="location-outline" size={13} color={colors.cocoa} />
            <AppText variant="caption" className="ml-1 flex-1" numberOfLines={1}>{service.address}</AppText>
          </View>
          <View className="mt-0.5 flex-row items-center">
            <Ionicons name="time-outline" size={13} color={colors.cocoa} />
            <AppText variant="caption" className="ml-1">{service.hours}</AppText>
          </View>
        </View>
      </View>
      <View className="mt-3 flex-row flex-wrap">
        {service.offers.slice(0, 3).map((o) => (
          <View key={o} className="mb-1 mr-1.5 rounded-pill px-2.5 py-1" style={{ backgroundColor: meta.accent.bg }}>
            <AppText variant="tiny" style={{ color: meta.accent.fg }}>{o}</AppText>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const TILE_TINTS = [colors.peachLight, colors.lavenderLight, colors.blushLight, colors.sageLight, colors.butterLight];

export function tintFor(index: number) {
  return TILE_TINTS[index % TILE_TINTS.length];
}
