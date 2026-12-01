import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, View } from 'react-native';
import { formatDate, formatShortDate, formatTime, relativeDay } from '@/model/entities/dates';
import { useHealthCentreViewModel } from '@/viewmodels/healthViewModels';
import { AppText } from '@/views/components/AppText';
import { go } from '@/views/components/cards';
import { PetAvatar } from '@/views/components/PetIllustration';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { Button, Card, EmptyState, IconBubble, SectionHeader, StatusPill } from '@/views/components/ui';
import { accents, appointmentTypeMeta, careCategoryMeta, speciesMeta, type Accent, type IconName } from '@/views/theme/meta';
import { petPhotos } from '@/views/theme/petPhotos';
import { colors, gradients, shadow } from '@/views/theme/tokens';

function LinkRow({ icon, accent, title, subtitle, onPress }: { icon: IconName; accent: Accent; title: string; subtitle: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title} className="flex-row items-center py-2.5 active:opacity-70">
      <IconBubble icon={icon} accent={accent} size={42} />
      <View className="ml-3 flex-1">
        <AppText variant="label">{title}</AppText>
        <AppText variant="caption" numberOfLines={1}>{subtitle}</AppText>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.cocoa} />
    </Pressable>
  );
}

export default function HealthCentreScreen({ petId }: { petId?: string }) {
  const vm = useHealthCentreViewModel(petId);

  if (!vm.pet) {
    return (
      <Screen header={<ScreenHeader title="Health Centre" />}>
        <EmptyState icon="fitness" title="No pets yet" message="Add a pet to see vaccinations, vet visits and medications in one place." action={<Button title="Add a pet" icon="add" onPress={() => go('/pet/form')} />} />
      </Screen>
    );
  }

  const { pet } = vm;
  const banner =
    vm.level === 'overdue'
      ? { colors: [colors.blushLight, colors.peachLight] as const, title: `${pet.name} has overdue care`, pill: 'overdue' as const }
      : vm.level === 'attention'
        ? { colors: [colors.butterLight, colors.peachLight] as const, title: `Something is due soon for ${pet.name}`, pill: 'due-soon' as const }
        : { colors: gradients.meadow, title: `${pet.name}'s health is on track`, pill: 'healthy' as const };

  return (
    <Screen
      header={<ScreenHeader title="Health Centre" subtitle={pet.name} right={{ icon: 'add', label: 'Add health record', onPress: () => go(`/health/record?petId=${pet.id}`) }} />}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerStyle={{ paddingHorizontal: 20 }}>
        {vm.overview.map(({ pet: p, level, overdue }) => {
          const sel = p.id === pet.id;
          return (
            <Pressable
              key={p.id}
              onPress={() => vm.setPetId(p.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: sel }}
              accessibilityLabel={`Show ${p.name}${overdue ? `, ${overdue} overdue` : ''}`}
              className={`mr-3 items-center rounded-2xl border-2 p-2 ${sel ? 'border-grape bg-white' : 'border-transparent'}`}
            >
              <View>
                <PetAvatar species={p.species} fur={p.furHex} size={56} bg={colors.lavenderLight} photo={petPhotos[p.id]} />
                {level !== 'great' ? (
                  <View className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-white" style={{ backgroundColor: level === 'overdue' ? colors.coral : colors.peach }} />
                ) : null}
              </View>
              <AppText variant="label" className="mt-1">{p.name}</AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <LinearGradient colors={banner.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ borderRadius: 24, padding: 16, marginTop: 14 }, shadow.card]}>
        <StatusPill status={banner.pill} />
        <AppText variant="h2" className="mt-2">{banner.title}</AppText>
        <AppText variant="caption" className="mt-0.5">{speciesMeta[pet.species].label} · {pet.breed}{pet.allergies.length ? ` · Allergies: ${pet.allergies.join(', ')}` : ''}</AppText>
      </LinearGradient>

      <View className="mt-4 flex-row justify-between">
        <Card className="w-[31.5%] items-center p-3" onPress={() => go(`/health/vaccinations?petId=${pet.id}`)} accessibilityLabel="Vaccinations">
          <AppText variant="h1">{vm.vaccines.total - vm.vaccines.overdue}/{vm.vaccines.total}</AppText>
          <AppText variant="tiny" className="text-center">VACCINES OK</AppText>
        </Card>
        <Card className="w-[31.5%] items-center p-3" onPress={() => go(`/health/medications?petId=${pet.id}`)} accessibilityLabel="Medications">
          <AppText variant="h1">{vm.activeMeds.length}</AppText>
          <AppText variant="tiny" className="text-center">ACTIVE MEDS</AppText>
        </Card>
        <Card className="w-[31.5%] items-center p-3" onPress={() => go(`/health/visits?petId=${pet.id}`)} accessibilityLabel="Vet visits">
          <AppText variant="h1">{vm.visitsTotal}</AppText>
          <AppText variant="tiny" className="text-center">VET VISITS</AppText>
        </Card>
      </View>

      <SectionHeader title="Health records" />
      <Card className="py-1.5">
        <LinkRow
          icon="shield-checkmark"
          accent={accents.sky}
          title="Vaccinations"
          subtitle={vm.vaccines.overdue ? `${vm.vaccines.overdue} overdue` : vm.vaccines.dueSoon ? `${vm.vaccines.dueSoon} due soon` : vm.vaccines.total ? 'All up to date' : 'None recorded yet'}
          onPress={() => go(`/health/vaccinations?petId=${pet.id}`)}
        />
        <LinkRow
          icon="medical"
          accent={accents.coral}
          title="Medications"
          subtitle={vm.activeMeds.length ? vm.activeMeds.map((m) => m.name).join(', ') : 'No active medication'}
          onPress={() => go(`/health/medications?petId=${pet.id}`)}
        />
        <LinkRow
          icon="document-text"
          accent={accents.peach}
          title="Vet visits"
          subtitle={vm.lastVisit ? `Last: ${vm.lastVisit.reason} · ${formatDate(vm.lastVisit.dateTime)}` : 'No visits logged yet'}
          onPress={() => go(`/health/visits?petId=${pet.id}`)}
        />
        <LinkRow icon="add-circle" accent={accents.grape} title="Add a health record" subtitle="Vaccination, visit or medication" onPress={() => go(`/health/record?petId=${pet.id}`)} />
      </Card>

      <SectionHeader title="Next appointment" />
      {vm.nextAppointment ? (
        <Card className="flex-row items-center p-3">
          <IconBubble icon={appointmentTypeMeta[vm.nextAppointment.type].icon} accent={accents.grape} size={42} />
          <View className="ml-3 flex-1">
            <AppText variant="label">{appointmentTypeMeta[vm.nextAppointment.type].label} · {vm.nextAppointment.clinicName}</AppText>
            <AppText variant="caption">{formatShortDate(vm.nextAppointment.dateTime)} · {formatTime(vm.nextAppointment.dateTime)}</AppText>
          </View>
        </Card>
      ) : (
        <EmptyState icon="calendar-outline" title="No appointment booked" message={`Book a check-up for ${pet.name} with a nearby vet.`} action={<Button title="Book appointment" icon="calendar" variant="secondary" onPress={() => go(`/care/appointment?petId=${pet.id}`)} />} />
      )}

      <SectionHeader title="Coming up (2 weeks)" />
      {vm.agenda.length ? (
        vm.agenda.map((a) => {
          const m = careCategoryMeta[a.category];
          return (
            <Pressable key={`${a.kind}-${a.id}`} onPress={() => go(a.href)} accessibilityRole="button" className={`mb-2.5 flex-row items-center rounded-2xl bg-white p-3 active:opacity-80 ${a.status === 'overdue' ? 'border-l-4 border-coral' : ''}`} style={shadow.soft}>
              <IconBubble icon={m.icon} accent={m.accent} size={40} />
              <View className="ml-3 flex-1">
                <AppText variant="label" numberOfLines={1}>{a.title}</AppText>
                <AppText variant="caption">{relativeDay(a.when)}{a.hasTime ? ` · ${formatTime(a.when)}` : ''}</AppText>
              </View>
              {a.status === 'overdue' ? <StatusPill status="overdue" /> : null}
            </Pressable>
          );
        })
      ) : (
        <EmptyState icon="happy-outline" title="Nothing due" message={`No health tasks for ${pet.name} in the next two weeks.`} />
      )}

      <AppText variant="tiny" className="mt-4">PawPal keeps your own records. It does not diagnose conditions or replace advice from your vet.</AppText>
    </Screen>
  );
}
