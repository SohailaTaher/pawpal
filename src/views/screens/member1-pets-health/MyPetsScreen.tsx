import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { usePetsViewModel } from '@/viewmodels/petsViewModels';
import { AppText } from '@/views/components/AppText';
import { go, tintFor } from '@/views/components/cards';
import { PetAvatar, PetIllustration } from '@/views/components/PetIllustration';
import { petPhotos } from '@/views/theme/petPhotos';
import { Screen } from '@/views/components/Screen';
import { Button, Chip, EmptyState, IconButton, SearchBar, SectionHeader, StatusPill } from '@/views/components/ui';
import { speciesMeta } from '@/views/theme/meta';
import { colors, gradients, shadow } from '@/views/theme/tokens';

export default function MyPetsScreen() {
  const vm = usePetsViewModel();
  const f = vm.featured;
  const wellness =
    f?.level === 'overdue'
      ? { colors: [colors.blushLight, colors.peachLight] as const, title: `${f.pet.name} needs a little care`, pill: `${f.overdue} overdue`, pillBg: colors.coral }
      : f?.level === 'attention'
        ? { colors: [colors.butterLight, colors.peachLight] as const, title: `${f.pet.name} is almost all set`, pill: 'Due soon', pillBg: colors.peach }
        : { colors: gradients.meadow, title: `${f?.pet.name ?? 'Your pets'} ${f ? 'is' : 'are'} doing great!`, pill: 'All good', pillBg: colors.sage };

  return (
    <Screen tabScreen>
      <View className="flex-row items-center pt-3">
        <Pressable onPress={() => go('/profile')} accessibilityRole="button" accessibilityLabel="Profile and settings">
          <LinearGradient colors={gradients.primary} style={{ width: 50, height: 50, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}>
            <AppText variant="h2" style={{ color: '#fff' }}>{vm.firstName[0]}</AppText>
          </LinearGradient>
        </Pressable>
        <View className="ml-3 flex-1">
          <AppText variant="h2" numberOfLines={1}>{vm.greeting}, {vm.firstName}!</AppText>
          <AppText variant="caption">Ready for a paw-some day?</AppText>
        </View>
        <View className="mr-2">
          <IconButton icon="grid-outline" label="Home dashboard" onPress={() => go('/home')} />
        </View>
        <IconButton icon="notifications-outline" label={`Reminders, ${vm.overdueTotal} overdue`} badge={vm.overdueTotal > 0} onPress={() => go('/reminders?tab=overdue')} />
      </View>

      {f ? (
        <Pressable onPress={() => go(`/pet/${f.pet.id}`)} accessibilityRole="button" accessibilityLabel={wellness.title} className="mt-5 active:opacity-90">
          <LinearGradient colors={wellness.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ borderRadius: 26, padding: 18, minHeight: 132, overflow: 'hidden' }, shadow.card]}>
            <View className="w-[62%]">
              <View className="mb-2 self-start rounded-pill px-2.5 py-1" style={{ backgroundColor: wellness.pillBg }}>
                <AppText variant="tiny" style={{ color: colors.ink }}>{wellness.pill}</AppText>
              </View>
              <AppText variant="h2">{wellness.title}</AppText>
              <AppText variant="caption" className="mt-1" numberOfLines={2}>
                {f.next ? `Next: ${f.next.title}${f.next.status === 'overdue' ? ' (overdue)' : ''}` : 'Nothing due this week. Enjoy!'}
              </AppText>
            </View>
            {petPhotos[f.pet.id] ? (
              <View className="absolute bottom-5 right-4" style={{ borderRadius: 30, borderWidth: 3, borderColor: '#fff' }}>
                <PetAvatar species={f.pet.species} fur={f.pet.furHex} size={104} radius={27} photo={petPhotos[f.pet.id]} />
              </View>
            ) : (
              <View className="absolute -bottom-1 right-1">
                <PetIllustration species={f.pet.species} fur={f.pet.furHex} size={128} />
              </View>
            )}
          </LinearGradient>
        </Pressable>
      ) : null}

      <SectionHeader title={`My pets (${vm.total})`} action="+ Add pet" onAction={() => go('/pet/form')} />
      <SearchBar value={vm.query} onChangeText={vm.setQuery} placeholder="Search by name or breed" />
      <View className="mt-3 flex-row flex-wrap">
        <Chip label="All" selected={vm.filter === 'all'} onPress={() => vm.setFilter('all')} />
        {vm.speciesPresent.map((s) => (
          <Chip key={s} label={speciesMeta[s].plural} selected={vm.filter === s} onPress={() => vm.setFilter(s)} />
        ))}
      </View>

      <View className="mt-2">
        {vm.sync.error ? (
          <EmptyState icon="cloud-offline-outline" title="Could not load your pets" message={vm.sync.error} action={<Button title="Try again" icon="refresh" onPress={vm.sync.retry} />} />
        ) : vm.sync.loading && vm.total === 0 ? (
          <View className="items-center py-10">
            <ActivityIndicator />
            <AppText variant="caption" className="mt-2">Loading your pets…</AppText>
          </View>
        ) : vm.pets.length === 0 ? (
          <EmptyState icon="paw" title="No pets found" message={vm.total ? 'Try a different search or filter.' : 'Add your first pet to start tracking their care.'} action={<Button title="Add a pet" icon="add" onPress={() => go('/pet/form')} />} />
        ) : (
          vm.pets.map(({ pet, age, weight, level, next }, i) => (
            <Pressable
              key={pet.id}
              onPress={() => go(`/pet/${pet.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`${pet.name}, ${pet.breed}, ${age}`}
              className="mb-3 flex-row items-center rounded-card bg-white p-3 active:opacity-80"
              style={shadow.card}
            >
              <PetAvatar species={pet.species} fur={pet.furHex} size={84} bg={tintFor(i)} radius={22} photo={petPhotos[pet.id]} />
              <View className="ml-3.5 flex-1">
                <View className="flex-row items-center justify-between">
                  <AppText variant="h2">{pet.name}</AppText>
                  <Ionicons name={pet.sex === 'female' ? 'female' : 'male'} size={16} color={pet.sex === 'female' ? colors.coralDark : colors.grape} />
                </View>
                <AppText variant="caption" numberOfLines={1}>{speciesMeta[pet.species].label} · {pet.breed}</AppText>
                <AppText variant="caption">{age} · {weight}</AppText>
                <View className="mt-1.5">
                  {level === 'overdue' ? (
                    <StatusPill status="overdue" label={next ? `Overdue: ${next.title}` : 'Overdue'} />
                  ) : level === 'attention' ? (
                    <StatusPill status="due-soon" label={next ? `Soon: ${next.title}` : 'Due soon'} />
                  ) : (
                    <StatusPill status="healthy" label="All care up to date" />
                  )}
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.cocoa} />
            </Pressable>
          ))
        )}
        {vm.pets.length ? (
          <Pressable onPress={() => go('/pet/form')} accessibilityRole="button" accessibilityLabel="Add a pet" className="mb-3 flex-row items-center justify-center rounded-card border-2 border-dashed border-lavender-dark bg-white/70 py-4 active:opacity-80">
            <Ionicons name="add-circle" size={22} color={colors.grape} />
            <AppText variant="label" className="ml-2" style={{ color: colors.grapeDark }}>Add another pet</AppText>
          </Pressable>
        ) : null}
      </View>
    </Screen>
  );
}
