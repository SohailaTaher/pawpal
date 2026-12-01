import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, View } from 'react-native';
import { formatShortDate, formatTime, relativeDay } from '@/model/entities/dates';
import { useHomeViewModel } from '@/viewmodels/homeViewModels';
import { AppText } from '@/views/components/AppText';
import { go } from '@/views/components/cards';
import { PawPrint, PetAvatar } from '@/views/components/PetIllustration';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { Button, Card, EmptyState, IconBubble, SectionHeader, StatusPill } from '@/views/components/ui';
import { accents, appointmentTypeMeta, careCategoryMeta, type Accent, type IconName } from '@/views/theme/meta';
import { petPhotos } from '@/views/theme/petPhotos';
import { colors, gradients, shadow } from '@/views/theme/tokens';

const ACTIONS: { icon: IconName; label: string; href: string; accent: Accent }[] = [
  { icon: 'paw', label: 'My pets', href: '/', accent: accents.grape },
  { icon: 'fitness', label: 'Health Centre', href: '/health/centre', accent: accents.sky },
  { icon: 'medical', label: 'Medications', href: '/health/medications', accent: accents.coral },
  { icon: 'add-circle', label: 'Add record', href: '/health/record', accent: accents.butter },
  { icon: 'alarm', label: 'Reminders', href: '/reminders', accent: accents.peach },
  { icon: 'calendar', label: 'Book vet', href: '/care/appointment', accent: accents.iris },
  { icon: 'medkit', label: 'Nearby vets', href: '/vets', accent: accents.sage },
  { icon: 'compass', label: 'Explore', href: '/explore', accent: accents.sky },
  { icon: 'storefront', label: 'Pet shop', href: '/explore/shop', accent: accents.peach },
  { icon: 'megaphone', label: 'Lost & Found', href: '/lost-found', accent: accents.coral },
  { icon: 'person-circle', label: 'Profile', href: '/profile', accent: accents.cocoa },
];

export default function HomeDashboardScreen() {
  const vm = useHomeViewModel();
  const pct = vm.progress.total ? vm.progress.done / vm.progress.total : 1;

  return (
    <Screen header={<ScreenHeader title="Home" subtitle={vm.city} right={{ icon: 'person-circle-outline', label: 'Profile and settings', onPress: () => go('/profile') }} />}>
      <LinearGradient colors={gradients.dream} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ borderRadius: 26, padding: 18, overflow: 'hidden' }, shadow.raised]}>
        <View className="absolute right-4 top-4"><PawPrint size={44} /></View>
        <View className="absolute bottom-3 right-20"><PawPrint size={24} /></View>
        <AppText variant="h1" style={{ color: '#fff' }}>{vm.greeting}, {vm.ownerName}!</AppText>
        <AppText variant="caption" style={{ color: colors.lavender }}>
          {vm.counts.overdue ? `${vm.counts.overdue} overdue · ` : ''}{vm.counts.week} care item{vm.counts.week === 1 ? '' : 's'} this week
        </AppText>
        <View className="mt-4 flex-row items-center">
          <View className="flex-1">
            <AppText variant="tiny" style={{ color: colors.lavender }}>TODAY’S ROUTINE</AppText>
            <View className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/25">
              <View className="h-full rounded-full bg-white" style={{ width: `${pct * 100}%` }} />
            </View>
          </View>
          <AppText variant="h3" className="ml-3" style={{ color: '#fff' }}>{vm.progress.done}/{vm.progress.total}</AppText>
        </View>
      </LinearGradient>

      <SectionHeader title="Your pets" action="See all" onAction={() => go('/')} />
      {vm.pets.length === 0 ? (
        <EmptyState icon="paw" title="No pets yet" message="Add your first pet to get started." action={<Button title="Add a pet" icon="add" onPress={() => go('/pet/form')} />} />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerStyle={{ paddingHorizontal: 20 }}>
          {vm.pets.map(({ pet, level }) => (
            <Pressable key={pet.id} onPress={() => go(`/pet/${pet.id}`)} accessibilityRole="button" accessibilityLabel={`${pet.name} profile`} className="mr-3 w-24 items-center rounded-card bg-white p-2.5 active:opacity-80" style={shadow.card}>
              <View>
                <PetAvatar species={pet.species} fur={pet.furHex} size={64} bg={colors.lavenderLight} radius={20} photo={petPhotos[pet.id]} />
                <View className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-white" style={{ backgroundColor: level === 'overdue' ? colors.coral : level === 'attention' ? colors.peach : colors.sage }} />
              </View>
              <AppText variant="label" className="mt-1.5" numberOfLines={1}>{pet.name}</AppText>
            </Pressable>
          ))}
          <Pressable onPress={() => go('/pet/form')} accessibilityRole="button" accessibilityLabel="Add a pet" className="w-24 items-center justify-center rounded-card border-2 border-dashed border-lavender-dark bg-white/70 p-2.5 active:opacity-80">
            <Ionicons name="add-circle" size={28} color={colors.grape} />
            <AppText variant="tiny" className="mt-1">Add pet</AppText>
          </Pressable>
        </ScrollView>
      )}

      <SectionHeader title="Quick actions" />
      <Card className="pb-1 pt-4">
        <View className="flex-row flex-wrap">
          {ACTIONS.map((a) => (
            <Pressable key={a.href} onPress={() => go(a.href)} accessibilityRole="button" accessibilityLabel={a.label} className="mb-3 items-center active:opacity-75" style={{ width: '25%' }}>
              <IconBubble icon={a.icon} accent={a.accent} size={50} />
              <AppText variant="tiny" className="mt-1.5 text-center" numberOfLines={2}>{a.label}</AppText>
            </Pressable>
          ))}
        </View>
      </Card>

      <SectionHeader title="This week" action="Reminders" onAction={() => go('/reminders')} />
      {vm.agenda.length === 0 ? (
        <EmptyState icon="happy-outline" title="All caught up" message="Nothing is due in the next 7 days." action={<Button title="Add reminder" icon="add" variant="secondary" onPress={() => go('/reminders')} />} />
      ) : (
        vm.agenda.map((a) => {
          const m = careCategoryMeta[a.category];
          return (
            <Pressable key={`${a.kind}-${a.id}`} onPress={() => go(a.href)} accessibilityRole="button" accessibilityLabel={`${a.title} for ${a.petName}, ${a.status}`} className={`mb-2.5 flex-row items-center rounded-2xl bg-white p-3 active:opacity-80 ${a.status === 'overdue' ? 'border-l-4 border-coral' : ''}`} style={shadow.soft}>
              <IconBubble icon={m.icon} accent={m.accent} size={42} />
              <View className="ml-3 flex-1">
                <AppText variant="label" numberOfLines={1}>{a.title}</AppText>
                <AppText variant="caption" numberOfLines={1}>{a.petName} · {relativeDay(a.when)}{a.hasTime ? ` ${formatTime(a.when)}` : ''}</AppText>
              </View>
              <StatusPill status={a.status} />
            </Pressable>
          );
        })
      )}

      <SectionHeader title="Appointments" action="Book" onAction={() => go('/care/appointment')} />
      {vm.appointments.length === 0 ? (
        <EmptyState icon="calendar-outline" title="No upcoming appointments" message="Book a check-up or grooming session." />
      ) : (
        vm.appointments.map(({ a, petName }) => (
          <Card key={a.id} className="mb-2.5 flex-row items-center p-3" onPress={() => go(`/pet/${a.petId}`)} accessibilityLabel={`${appointmentTypeMeta[a.type].label} for ${petName}`}>
            <IconBubble icon={appointmentTypeMeta[a.type].icon} accent={accents.grape} size={42} />
            <View className="ml-3 flex-1">
              <AppText variant="label" numberOfLines={1}>{petName} · {appointmentTypeMeta[a.type].label}</AppText>
              <AppText variant="caption" numberOfLines={1}>{a.clinicName}</AppText>
              <AppText variant="caption">{formatShortDate(a.dateTime)} · {formatTime(a.dateTime)}</AppText>
            </View>
          </Card>
        ))
      )}

      <Card className="mt-4 flex-row items-center" onPress={() => go('/lost-found')} accessibilityLabel="Lost and found reports">
        <IconBubble icon="megaphone" accent={accents.coral} size={44} />
        <View className="ml-3 flex-1">
          <AppText variant="label">Lost & Found nearby</AppText>
          <AppText variant="caption">{vm.openReports} open report{vm.openReports === 1 ? '' : 's'} in your area</AppText>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.cocoa} />
      </Card>
    </Screen>
  );
}
