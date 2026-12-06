import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, View } from 'react-native';
import { formatDate, formatTime, relativeDay } from '@/model/entities/dates';
import type { Medication } from '@/model/entities/types';
import { useMedicationsViewModel } from '@/viewmodels/healthViewModels';
import { AppText } from '@/views/components/AppText';
import { go } from '@/views/components/cards';
import { confirmAction, notify } from '@/views/components/confirm';
import { PetAvatar } from '@/views/components/PetIllustration';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { Button, Card, EmptyState, IconBubble, SectionHeader, StatusPill } from '@/views/components/ui';
import { accents, frequencyLabel } from '@/views/theme/meta';
import { petPhotos } from '@/views/theme/petPhotos';
import { colors } from '@/views/theme/tokens';

function MedCard({
  m,
  petName,
  active,
  onGive,
  onDelete,
}: {
  m: Medication;
  petName: string;
  active: boolean;
  onGive: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className={`mb-3 ${active ? '' : 'opacity-80'}`} accessibilityLabel={`${m.name} for ${petName}`}>
      <View className="flex-row items-start">
        <IconBubble icon="medical" accent={active ? accents.coral : accents.cocoa} size={46} />
        <View className="ml-3 flex-1">
          <View className="flex-row items-start justify-between">
            <AppText variant="h3" className="flex-1 pr-2" numberOfLines={1}>{m.name}</AppText>
            <StatusPill status={active ? 'active' : 'done'} label={active ? 'Active' : 'Completed'} />
          </View>
          <AppText variant="caption">{petName} · {m.dosage}</AppText>
          <AppText variant="caption">{frequencyLabel[m.frequency]} · since {formatDate(m.startDate)}{m.endDate ? ` until ${formatDate(m.endDate)}` : ''}</AppText>
          {m.instructions ? <AppText variant="tiny" className="mt-1" numberOfLines={2}>{m.instructions}</AppText> : null}
        </View>
      </View>
      {active ? (
        <View className="mt-3 rounded-2xl bg-lavender-light p-2.5">
          <View className="flex-row items-center">
            <Ionicons name="time-outline" size={16} color={colors.grape} />
            <AppText variant="label" className="ml-1.5 flex-1">
              {m.nextDose ? `Next dose: ${relativeDay(m.nextDose)}, ${formatTime(m.nextDose)}` : 'No more doses scheduled'}
            </AppText>
          </View>
          {m.nextDose ? <Button title="Mark dose given" compact variant="outline" icon="checkmark" className="mt-2" onPress={onGive} /> : null}
        </View>
      ) : null}
      <View className="mt-2 flex-row justify-end">
        <Pressable onPress={() => go(`/health/record?id=${m.id}`)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Edit ${m.name}`} className="mr-4 flex-row items-center p-1">
          <Ionicons name="create-outline" size={15} color={colors.grapeDark} />
          <AppText variant="tiny" className="ml-1" style={{ color: colors.grapeDark }}>Edit</AppText>
        </Pressable>
        <Pressable onPress={onDelete} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Delete ${m.name}`} className="flex-row items-center p-1">
          <Ionicons name="trash-outline" size={15} color={colors.coralDark} />
          <AppText variant="tiny" className="ml-1" style={{ color: colors.coralDark }}>Delete</AppText>
        </Pressable>
      </View>
    </Card>
  );
}

export default function MedicationsScreen({ petId }: { petId?: string }) {
  const vm = useMedicationsViewModel(petId);
  const filteredPet = vm.pets.find((p) => p.id === vm.petFilter);
  const addHref = `/health/record?type=medication${filteredPet ? `&petId=${filteredPet.id}` : ''}`;
  const del = (m: Medication) => confirmAction(`Delete ${m.name}?`, 'This removes the medication from the record. Reminders you created stay in Reminders.', async () => {
      const err = await vm.remove(m.id);
      if (err) notify('Could not delete', err);
    });

  return (
    <Screen
      header={<ScreenHeader title="Medications" subtitle={filteredPet?.name ?? 'All pets'} right={{ icon: 'add', label: 'Add medication', onPress: () => go(addHref) }} />}
      footer={vm.pets.length ? <Button title="Add medication" icon="add" onPress={() => go(addHref)} /> : undefined}
    >
      {vm.pets.length === 0 ? (
        <EmptyState icon="paw" title="No pets yet" message="Add a pet to start tracking medications." action={<Button title="Add a pet" icon="add" onPress={() => go('/pet/form')} />} />
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerStyle={{ paddingHorizontal: 20 }}>
            <Pressable onPress={() => vm.setPetFilter('all')} accessibilityRole="button" accessibilityState={{ selected: vm.petFilter === 'all' }} className={`mr-2 h-10 justify-center rounded-pill px-4 ${vm.petFilter === 'all' ? 'bg-grape' : 'border border-mist bg-white'}`}>
              <AppText variant="label" style={{ color: vm.petFilter === 'all' ? '#fff' : colors.cocoa }}>All pets</AppText>
            </Pressable>
            {vm.pets.map((p) => {
              const sel = vm.petFilter === p.id;
              return (
                <Pressable key={p.id} onPress={() => vm.setPetFilter(p.id)} accessibilityRole="button" accessibilityState={{ selected: sel }} accessibilityLabel={`Show ${p.name}`} className={`mr-2 h-10 flex-row items-center rounded-pill pl-1 pr-3.5 ${sel ? 'bg-grape' : 'border border-mist bg-white'}`}>
                  <PetAvatar species={p.species} fur={p.furHex} size={30} radius={15} bg={sel ? '#fff' : colors.lavenderLight} photo={petPhotos[p.id]} />
                  <AppText variant="label" className="ml-1.5" style={{ color: sel ? '#fff' : colors.cocoa }}>{p.name}</AppText>
                </Pressable>
              );
            })}
          </ScrollView>

          <View className="mt-4 flex-row justify-between">
            <View className="w-[48.5%] rounded-card bg-blush-light p-3.5">
              <AppText variant="display" style={{ color: colors.coralDark }}>{vm.active.length}</AppText>
              <AppText variant="label">active</AppText>
            </View>
            <View className="w-[48.5%] rounded-card bg-sage-light p-3.5">
              <AppText variant="display" style={{ color: colors.sageDark }}>{vm.completed.length}</AppText>
              <AppText variant="label">completed courses</AppText>
            </View>
          </View>

          <SectionHeader title="Active" />
          {vm.active.length === 0 ? (
            <EmptyState
              icon="medical-outline"
              title="No active medications"
              message={vm.total ? 'All courses are finished.' : `Add a medication to track doses${filteredPet ? ` for ${filteredPet.name}` : ''}.`}
              action={<Button title="Add medication" icon="add" onPress={() => go(addHref)} />}
            />
          ) : (
            vm.active.map(({ m, petName }) => <MedCard key={m.id} m={m} petName={petName} active onGive={async () => {
              const err = await vm.giveDose(m.id);
              if (err) notify('Could not record dose', err);
            }} onDelete={() => del(m)} />)
          )}

          {vm.completed.length ? (
            <>
              <SectionHeader title="Completed" />
              {vm.completed.map(({ m, petName }) => (
                <MedCard key={m.id} m={m} petName={petName} active={false} onGive={() => {}} onDelete={() => del(m)} />
              ))}
            </>
          ) : null}
          <AppText variant="tiny" className="mt-3">Always follow your vet’s dosing instructions. PawPal only keeps a record.</AppText>
        </>
      )}
    </Screen>
  );
}
