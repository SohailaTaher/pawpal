import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { formatDate, formatShortDate, formatTime } from '@/model/entities/dates';
import { usePetProfileViewModel } from '@/viewmodels/petsViewModels';
import { AppText } from '@/views/components/AppText';
import { go } from '@/views/components/cards';
import { confirmAction, notify } from '@/views/components/confirm';
import { PawPrint, PetIllustration } from '@/views/components/PetIllustration';
import { petPhotos } from '@/views/theme/petPhotos';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { Button, Card, EmptyState, IconBubble, InfoTile, SectionHeader, StatusPill } from '@/views/components/ui';
import { WeightChart } from '@/views/components/WeightChart';
import { CareVideos } from '@/views/components/CareVideos';
import { accents, appointmentTypeMeta, careCategoryMeta, speciesMeta, type IconName } from '@/views/theme/meta';
import { gradients } from '@/views/theme/tokens';
import { ReminderSheet } from '@/views/screens/member2-care-community/sheets/ReminderSheet';

function ActionTile({ icon, label, onPress, accent }: { icon: IconName; label: string; onPress: () => void; accent: { bg: string; fg: string } }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} className="mb-3 items-center active:opacity-75" style={{ width: '25%' }}>
      <IconBubble icon={icon} accent={accent} size={52} />
      <AppText variant="tiny" className="mt-1.5 text-center" numberOfLines={2}>
        {label}
      </AppText>
    </Pressable>
  );
}

export default function PetProfileScreen({ id }: { id: string }) {
  const vm = usePetProfileViewModel(id);
  const [reminderOpen, setReminderOpen] = useState(false);
  if (!vm.pet) {
    return (
      <Screen header={<ScreenHeader title="Pet" />}>
        <EmptyState icon="paw" title="Pet not found" message="This pet may have been removed." />
      </Screen>
    );
  }
  const { pet } = vm;
  const healthLabel = vm.status.level === 'overdue' ? 'Needs attention' : vm.status.level === 'attention' ? 'Care due soon' : 'All care up to date';

  return (
    <Screen
      header={
        <ScreenHeader
          title="Pet Profile"
          right={{ icon: 'create-outline', label: `Edit ${pet.name}`, onPress: () => go(`/pet/form?id=${pet.id}`) }}
        />
      }
    >
      <LinearGradient colors={gradients.dream} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 28, height: petPhotos[pet.id] ? 280 : 210, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
        <View className="absolute left-5 top-5"><PawPrint size={40} /></View>
        <View className="absolute right-8 top-10"><PawPrint size={26} /></View>
        <View className="absolute bottom-6 left-12"><PawPrint size={22} /></View>
        {petPhotos[pet.id] ? (
          <Image source={petPhotos[pet.id]} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} resizeMode="cover" accessibilityLabel={`Photo of ${pet.name}`} />
        ) : (
          <PetIllustration species={pet.species} fur={pet.furHex} size={200} />
        )}
      </LinearGradient>

      <View className="mt-4 flex-row items-start justify-between">
        <View className="flex-1">
          <AppText variant="display">{pet.name}</AppText>
          <AppText variant="caption">
            {speciesMeta[pet.species].label} · {pet.breed}
          </AppText>
        </View>
        <StatusPill status={vm.status.level === 'overdue' ? 'overdue' : vm.status.level === 'attention' ? 'due-soon' : 'healthy'} label={healthLabel} />
      </View>

      <View className="mt-4 flex-row flex-wrap justify-between">
        <InfoTile icon="calendar" label="Age" value={vm.age} accent={accents.grape} />
        <InfoTile icon="barbell" label="Weight" value={vm.weight} accent={accents.peach} />
        <InfoTile icon={pet.sex === 'female' ? 'female' : 'male'} label="Sex" value={`${pet.sex === 'female' ? 'Female' : 'Male'}${pet.neutered ? ' · neutered' : ''}`} accent={accents.coral} />
        <InfoTile icon="color-palette" label="Colour" value={pet.colour} accent={accents.butter} />
        <InfoTile icon="gift" label="Born" value={formatDate(pet.birthDate)} accent={accents.sage} />
        <InfoTile icon="hardware-chip" label="Microchip" value={pet.microchip ?? 'Not recorded'} accent={accents.cocoa} />
      </View>

      <SectionHeader title="Health & care" />
      <Card className="pb-1 pt-4">
        <View className="flex-row flex-wrap">
          <ActionTile icon="shield-checkmark" label="Vaccines" accent={accents.sage} onPress={() => go(`/health/vaccinations?petId=${pet.id}`)} />
          <ActionTile icon="document-text" label="Vet visits" accent={accents.peach} onPress={() => go(`/health/visits?petId=${pet.id}`)} />
          <ActionTile icon="alarm" label="Add reminder" accent={accents.grape} onPress={() => setReminderOpen(true)} />
          <ActionTile icon="create" label="Edit pet" accent={accents.coral} onPress={() => go(`/pet/form?id=${pet.id}`)} />
          <ActionTile icon="fitness" label="Health Centre" accent={accents.sky} onPress={() => go(`/health/centre?petId=${pet.id}`)} />
          <ActionTile icon="medical" label="Medications" accent={accents.coral} onPress={() => go(`/health/medications?petId=${pet.id}`)} />
          <ActionTile icon="add-circle" label="Add record" accent={accents.butter} onPress={() => go(`/health/record?petId=${pet.id}`)} />
          <ActionTile icon="calendar" label="Book vet" accent={accents.iris} onPress={() => go(`/care/appointment?petId=${pet.id}`)} />
        </View>
      </Card>

      <SectionHeader title="Health snapshot" />
      <View className="flex-row justify-between">
        <Card className="w-[48.5%]" onPress={() => go(`/health/vaccinations?petId=${pet.id}`)} accessibilityLabel="Vaccination status">
          <AppText variant="tiny">VACCINATIONS</AppText>
          <AppText variant="h1" className="mt-1">
            {vm.vaccineSummary.total - vm.vaccineSummary.overdue}/{vm.vaccineSummary.total}
          </AppText>
          <AppText variant="caption">up to date</AppText>
          {vm.vaccineSummary.overdue ? <View className="mt-2"><StatusPill status="overdue" label={`${vm.vaccineSummary.overdue} overdue`} /></View> : vm.vaccineSummary.dueSoon ? <View className="mt-2"><StatusPill status="due-soon" label={`${vm.vaccineSummary.dueSoon} due soon`} /></View> : null}
        </Card>
        <Card className="w-[48.5%]" onPress={() => go(`/health/medications?petId=${pet.id}`)} accessibilityLabel="Medications and allergies">
          <AppText variant="tiny">ACTIVE MEDICATIONS</AppText>
          <AppText variant="h1" className="mt-1">{vm.activeMeds.length}</AppText>
          <AppText variant="caption" numberOfLines={1}>{vm.activeMeds[0]?.name ?? 'None right now'}</AppText>
          <View className="mt-2 flex-row flex-wrap">
            {pet.allergies.length ? (
              pet.allergies.map((a) => <StatusPill key={a} status="overdue" label={`Allergy: ${a}`} />)
            ) : (
              <StatusPill status="healthy" label="No known allergies" />
            )}
          </View>
        </Card>
      </View>

      <Card className="mt-3">
        <View className="mb-2 flex-row items-center justify-between">
          <View>
            <AppText variant="tiny">WEIGHT HISTORY</AppText>
            <AppText variant="h3">{vm.weight}</AppText>
          </View>
          <AppText variant="tiny" className="w-32 text-right">Update the weight in Edit pet to add a point</AppText>
        </View>
        <WeightChart entries={vm.weights} unit={vm.unit} height={100} />
      </Card>

      <SectionHeader title="Today's care" action="All reminders" onAction={() => go('/reminders')} />
      {vm.todaysCare.length ? (
        vm.todaysCare.map((r) => {
          const m = careCategoryMeta[r.category];
          return (
            <View key={r.id} className="mb-2.5 flex-row items-center rounded-2xl bg-white p-3">
              <IconBubble icon={m.icon} accent={m.accent} size={40} />
              <View className="ml-3 flex-1">
                <AppText variant="label" className={r.completed ? 'line-through opacity-60' : ''}>{r.title}</AppText>
                <AppText variant="caption">{formatTime(r.due)} · {m.label}</AppText>
              </View>
              <Pressable
                onPress={async () => {
                  if (r.completed) return;
                  const err = await vm.completeReminder(r.id);
                  if (err) notify('Could not update reminder', err);
                }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: r.completed }}
                accessibilityLabel={`Mark ${r.title} done`}
                className={`h-9 w-9 items-center justify-center rounded-full ${r.completed ? 'bg-sage' : 'border-2 border-lavender-dark'}`}
              >
                {r.completed ? <Ionicons name="checkmark" size={18} color="#fff" /> : null}
              </Pressable>
            </View>
          );
        })
      ) : (
        <AppText variant="caption">No tasks scheduled for today.</AppText>
      )}

      <SectionHeader title="Upcoming appointments" />
      {vm.appointments.length ? (
        vm.appointments.map((a) => (
          <Card key={a.id} className="mb-2.5 flex-row items-center p-3">
            <IconBubble icon={appointmentTypeMeta[a.type].icon} accent={accents.grape} size={40} />
            <View className="ml-3 flex-1">
              <AppText variant="label">{appointmentTypeMeta[a.type].label} · {a.clinicName}</AppText>
              <AppText variant="caption">{formatShortDate(a.dateTime)} · {formatTime(a.dateTime)}</AppText>
            </View>
          </Card>
        ))
      ) : (
        <AppText variant="caption">No upcoming appointments.</AppText>
      )}

      <SectionHeader title="Recent vet visits" action="View all" onAction={() => go(`/health/visits?petId=${pet.id}`)} />
      {vm.recentVisits.map((v) => (
        <Card key={v.id} className="mb-2.5 p-3">
          <AppText variant="label">{v.reason}</AppText>
          <AppText variant="caption">{formatDate(v.dateTime)} · {v.clinic}</AppText>
        </Card>
      ))}

      <SectionHeader title="Care videos" />
      <CareVideos species={pet.species} breed={pet.breed} />

      <SectionHeader title="Care notes" />
      <Card>
        <AppText variant="tiny">DAILY CARE</AppText>
        <AppText variant="body" className="mt-1">{pet.careInstructions || '—'}</AppText>
        <View className="my-3 h-px bg-mist" />
        <AppText variant="tiny">HEALTH NOTES</AppText>
        <AppText variant="body" className="mt-1">{pet.healthNotes || '—'}</AppText>
      </Card>
      <AppText variant="tiny" className="mt-3">
        PawPal keeps your own records and reminders. It does not diagnose conditions or replace advice from your vet.
      </AppText>

      <Button
        title={`Remove ${pet.name}`}
        variant="danger"
        icon="trash-outline"
        className="mt-6"
        onPress={() =>
          confirmAction(`Remove ${pet.name}?`, 'This deletes the pet and all of its records, reminders and appointments.', async () => {
            const err = await vm.deletePet();
            if (err) notify('Could not remove pet', err);
            else router.back();
          })
        }
      />
      {reminderOpen ? <ReminderSheet petId={pet.id} onClose={() => setReminderOpen(false)} /> : null}
    </Screen>
  );
}
