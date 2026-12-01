import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, View } from 'react-native';
import type { ProductCategory } from '@/model/entities/types';
import { useShopViewModel } from '@/viewmodels/exploreViewModels';
import { AppText } from '@/views/components/AppText';
import { go, tintFor } from '@/views/components/cards';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { Button, Card, Chip, EmptyState, IconBubble, SampleNotice, SearchBar, SectionHeader } from '@/views/components/ui';
import { productCategoryMeta, speciesMeta } from '@/views/theme/meta';
import { colors, shadow } from '@/views/theme/tokens';

const price = (egp: number) => `EGP ${egp.toLocaleString('en-US')}`;

export default function PetShopScreen() {
  const vm = useShopViewModel();
  const pct = vm.essentialsProgress.total ? vm.essentialsProgress.done / vm.essentialsProgress.total : 0;

  return (
    <Screen header={<ScreenHeader title="Shop & essentials" subtitle={`${vm.total} sample products`} right={{ icon: 'compass-outline', label: 'Explore services', onPress: () => go('/explore') }} />}>
      <Card>
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <AppText variant="tiny">NEW PET CHECKLIST</AppText>
            <AppText variant="h2">{vm.essentialsProgress.done} of {vm.essentialsProgress.total} ready</AppText>
          </View>
          <View className="h-14 w-14 items-center justify-center rounded-full bg-sage-light">
            <AppText variant="h3" style={{ color: colors.sageDark }}>{Math.round(pct * 100)}%</AppText>
          </View>
        </View>
        <View className="mt-3 h-2.5 overflow-hidden rounded-full bg-mist">
          <View className="h-full rounded-full bg-sage" style={{ width: `${pct * 100}%` }} />
        </View>
        <View className="mt-3">
          {vm.essentials.length === 0 ? (
            <AppText variant="caption">No checklist items.</AppText>
          ) : (
            vm.essentials.map((e) => (
              <Pressable
                key={e.id}
                onPress={() => vm.toggleEssential(e.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: e.checked }}
                accessibilityLabel={e.label}
                className="flex-row items-center py-2 active:opacity-70"
              >
                <View className={`h-7 w-7 items-center justify-center rounded-lg ${e.checked ? 'bg-sage' : 'border-2 border-lavender-dark bg-white'}`}>
                  {e.checked ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
                </View>
                <View className="ml-3 flex-1">
                  <AppText variant="label" className={e.checked ? 'line-through opacity-60' : ''}>{e.label}</AppText>
                  <AppText variant="caption">{e.hint}</AppText>
                </View>
              </Pressable>
            ))
          )}
        </View>
      </Card>

      <SectionHeader title="Browse products" />
      <SearchBar value={vm.query} onChangeText={vm.setQuery} placeholder="Search food, toys, beds…" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5 mt-3" contentContainerStyle={{ paddingHorizontal: 20 }}>
        <Chip label="All" selected={vm.category === 'all'} onPress={() => vm.setCategory('all')} />
        {vm.categories.map((c: ProductCategory) => (
          <Chip key={c} label={productCategoryMeta[c].label} icon={productCategoryMeta[c].icon} selected={vm.category === c} onPress={() => vm.setCategory(c)} />
        ))}
      </ScrollView>
      {vm.petSpecies.length ? (
        <View className="flex-row flex-wrap">
          <Chip label="Any pet" selected={vm.species === 'all'} onPress={() => vm.setSpecies('all')} />
          {vm.petSpecies.map((s) => (
            <Chip key={s} label={`For ${speciesMeta[s].plural.toLowerCase()}`} selected={vm.species === s} onPress={() => vm.setSpecies(s)} />
          ))}
        </View>
      ) : null}

      <View className="mt-1">
        {vm.products.length === 0 ? (
          <EmptyState icon="basket-outline" title="No products found" message="Try another category, pet type or search term." action={<Button title="Clear filters" variant="secondary" onPress={vm.clearFilters} />} />
        ) : (
          <View className="flex-row flex-wrap justify-between">
            {vm.products.map((p, i) => {
              const meta = productCategoryMeta[p.category];
              return (
                <View key={p.id} className="mb-3 w-[48.5%] rounded-card bg-white p-3" style={shadow.card} accessibilityLabel={`${p.name}, ${price(p.samplePriceEGP)}`}>
                  <View className="mb-2 h-20 items-center justify-center rounded-2xl" style={{ backgroundColor: tintFor(i) }}>
                    <IconBubble icon={meta.icon} accent={{ bg: '#fff', fg: meta.accent.fg }} size={46} />
                  </View>
                  <AppText variant="label" numberOfLines={2}>{p.name}</AppText>
                  <AppText variant="caption" numberOfLines={2} className="mt-0.5">{p.description}</AppText>
                  <View className="mt-2 flex-row items-center justify-between">
                    <AppText variant="h3" style={{ color: colors.grapeDark }}>{price(p.samplePriceEGP)}</AppText>
                  </View>
                  <AppText variant="tiny" className="mt-0.5" numberOfLines={1}>{p.forSpecies.map((s) => speciesMeta[s].label).join(' · ')}</AppText>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <SectionHeader title="Where to buy" action="All services" onAction={() => go('/explore?category=shop')} />
      {vm.shops.length === 0 ? (
        <EmptyState icon="storefront-outline" title="No shops listed" message="Check Explore for other services nearby." />
      ) : (
        vm.shops.map((s) => (
          <Card key={s.id} className="mb-2.5 flex-row items-center p-3" onPress={() => go(`/explore?category=${s.category}`)} accessibilityLabel={`${s.name}, ${s.area}`}>
            <IconBubble icon={s.category === 'food' ? 'nutrition' : 'storefront'} accent={{ bg: colors.peachLight, fg: colors.peachDark }} size={42} />
            <View className="ml-3 flex-1">
              <AppText variant="label" numberOfLines={1}>{s.name}</AppText>
              <AppText variant="caption" numberOfLines={1}>{s.area} · {s.hours}</AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.cocoa} />
          </Card>
        ))
      )}

      <View className="mt-3">
        <SampleNotice text="Prices are sample values for the prototype. PawPal does not sell products." />
      </View>
    </Screen>
  );
}
