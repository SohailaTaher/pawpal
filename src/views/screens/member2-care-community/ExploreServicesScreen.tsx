import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, View } from 'react-native';
import type { ServiceCategory } from '@/model/entities/types';
import { useExploreViewModel } from '@/viewmodels/exploreViewModels';
import { AppText } from '@/views/components/AppText';
import { go } from '@/views/components/cards';
import { notify } from '@/views/components/confirm';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { Button, Chip, EmptyState, IconBubble, SampleNotice, SearchBar } from '@/views/components/ui';
import { serviceCategoryMeta } from '@/views/theme/meta';
import { colors, gradients, shadow } from '@/views/theme/tokens';

export default function ExploreServicesScreen({ category }: { category?: ServiceCategory }) {
  const vm = useExploreViewModel(category);

  return (
    <Screen header={<ScreenHeader title="Explore services" subtitle={vm.city} right={{ icon: 'storefront-outline', label: 'Pet shop', onPress: () => go('/explore/shop') }} />}>
      <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ borderRadius: 24, padding: 16 }, shadow.card]}>
        <AppText variant="tiny" style={{ color: colors.ink }}>EVERYTHING YOUR PET NEEDS</AppText>
        <AppText variant="h2" className="mt-0.5">{vm.total} places near you</AppText>
        <AppText variant="caption" style={{ color: colors.ink }}>Vets, groomers, daycare, training and shelters.</AppText>
        <Button title="Shop essentials" icon="storefront" compact variant="outline" className="mt-3 self-start" onPress={() => go('/explore/shop')} />
      </LinearGradient>

      <View className="mt-4">
        <SearchBar value={vm.query} onChangeText={vm.setQuery} placeholder="Search name, area or service" />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5 mt-3" contentContainerStyle={{ paddingHorizontal: 20 }}>
        <Chip label="All" selected={vm.category === 'all'} onPress={() => vm.setCategory('all')} />
        {vm.categories.map((c) => (
          <Chip key={c} label={`${serviceCategoryMeta[c].short} (${vm.counts[c]})`} icon={serviceCategoryMeta[c].icon} selected={vm.category === c} onPress={() => vm.setCategory(c)} />
        ))}
      </ScrollView>

      <AppText variant="caption" className="mb-2 mt-1">{vm.services.length} result{vm.services.length === 1 ? '' : 's'} · nearest first</AppText>

      {vm.services.length === 0 ? (
        <EmptyState icon="compass-outline" title="No places match" message="Try a different search or category." action={<Button title="Clear filters" variant="secondary" onPress={vm.clearFilters} />} />
      ) : (
        vm.services.map(({ service: s, isVet, bookable, sellsSupplies }) => {
          const meta = serviceCategoryMeta[s.category];
          const open = vm.expandedId === s.id;
          return (
            <View key={s.id} className="mb-3 rounded-card bg-white p-4" style={shadow.card}>
              <Pressable onPress={() => vm.toggle(s.id)} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`${s.name}, ${meta.label}, ${s.area}. ${open ? 'Hide details' : 'Show details'}`} className="flex-row active:opacity-80">
                <IconBubble icon={meta.icon} accent={meta.accent} size={50} />
                <View className="ml-3 flex-1">
                  <View className="flex-row items-start justify-between">
                    <AppText variant="h3" className="flex-1 pr-2" numberOfLines={2}>{s.name}</AppText>
                    <View className="rounded-pill bg-lavender-light px-2 py-0.5">
                      <AppText variant="tiny" style={{ color: colors.grapeDark }}>{s.sampleDistanceKm} km*</AppText>
                    </View>
                  </View>
                  <AppText variant="caption">{meta.label} · {s.area}</AppText>
                  <View className="mt-1 flex-row items-center">
                    <Ionicons name="time-outline" size={13} color={colors.cocoa} />
                    <AppText variant="caption" className="ml-1 flex-1" numberOfLines={1}>{s.hours}</AppText>
                    <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.cocoa} />
                  </View>
                </View>
              </Pressable>
              <View className="mt-3 flex-row flex-wrap">
                {(open ? s.offers : s.offers.slice(0, 3)).map((o) => (
                  <View key={o} className="mb-1 mr-1.5 rounded-pill px-2.5 py-1" style={{ backgroundColor: meta.accent.bg }}>
                    <AppText variant="tiny" style={{ color: meta.accent.fg }}>{o}</AppText>
                  </View>
                ))}
              </View>
              {open ? (
                <View className="mt-2 border-t border-mist pt-3">
                  <AppText variant="body">{s.about}</AppText>
                  <View className="mt-2 flex-row items-center">
                    <Ionicons name="location-outline" size={14} color={colors.cocoa} />
                    <AppText variant="caption" className="ml-1 flex-1">{s.address}</AppText>
                  </View>
                  <View className="mt-3 flex-row flex-wrap justify-between">
                    <Button title="Call" icon="call" compact variant="secondary" className="mb-2 w-[48.5%]" onPress={() => notify(s.name, `${s.phone} (sample number)`)} />
                    {isVet ? <Button title="Details" icon="information-circle" compact variant="secondary" className="mb-2 w-[48.5%]" onPress={() => go(`/vet/${s.id}`)} /> : null}
                    {sellsSupplies ? <Button title="Browse shop" icon="storefront" compact variant="secondary" className="mb-2 w-[48.5%]" onPress={() => go('/explore/shop')} /> : null}
                    {bookable ? <Button title="Book a visit" icon="calendar" compact className="mb-2 w-full" onPress={() => go(`/care/appointment?serviceId=${s.id}`)} /> : null}
                  </View>
                </View>
              ) : null}
            </View>
          );
        })
      )}
      <View className="mt-2">
        <SampleNotice text="All places, phone numbers and distances are sample data for the prototype." />
      </View>
    </Screen>
  );
}
