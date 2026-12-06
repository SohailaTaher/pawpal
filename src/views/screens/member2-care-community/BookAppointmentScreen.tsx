import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { addDays, formatShortDate, formatTime, toISODate } from '@/model/entities/dates';
import type { AppointmentType } from '@/model/entities/types';
import { useAppointmentFormViewModel } from '@/viewmodels/careViewModels';
import { AppText } from '@/views/components/AppText';
import { go } from '@/views/components/cards';
import { confirmAction, notify } from '@/views/components/confirm';
import { ChipSelect, DateField, FieldError, FieldLabel, FormSection, PetPicker, SwitchRow, TextField, TimeField } from '@/views/components/forms';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { ServerError } from '@/views/components/ServerError';
import { Button, Card, EmptyState, IconBubble, SectionHeader } from '@/views/components/ui';
import { accents, appointmentTypeMeta, serviceCategoryMeta } from '@/views/theme/meta';
import { colors } from '@/views/theme/tokens';

const TIME_PICKS = ['10:00', '12:00', '15:00', '18:00'];

export default function BookAppointmentScreen({ serviceId, petId }: { serviceId?: string; petId?: string }) {
  const vm = useAppointmentFormViewModel({ serviceId, petId });
  const v = vm.values;
  const e = vm.errors;
  const today = new Date();

  if (vm.pets.length === 0) {
    return (
      <Screen header={<ScreenHeader title="Book appointment" />}>
        <EmptyState icon="paw" title="No pets yet" message="Add a pet before booking an appointment." action={<Button title="Add a pet" icon="add" onPress={() => go('/pet/form')} />} />
      </Screen>
    );
  }

  const onBook = async () => {
    const res = await vm.book();
    if (!res) return;
    const reminderNote = v.addReminder && !res.reminderAdded ? ' The reminder could not be added.' : '';
    notify('Appointment booked', `${res.petName} is booked at ${res.clinic} on ${formatShortDate(res.when)} at ${formatTime(res.when)}.${reminderNote}`);
    if (router.canGoBack()) router.back();
  };

  return (
    <Screen
      header={<ScreenHeader title="Book appointment" subtitle={vm.selectedClinic?.name ?? 'Vets & grooming'} />}
      footer={
        <View>
          <ServerError message={vm.serverError} />
          <Button title={vm.busy ? 'Booking…' : 'Book appointment'} icon="calendar" onPress={onBook} disabled={vm.busy} />
          {vm.hasErrors ? <AppText variant="caption" className="mt-1.5 text-center text-coral-dark">Please fix the highlighted fields.</AppText> : null}
        </View>
      }
    >
      <FormSection title="Who & what">
        <PetPicker pets={vm.pets} value={v.petId} onChange={(id) => vm.set('petId', id)} error={e.petId} />
        <ChipSelect<AppointmentType>
          label="Appointment type"
          required
          options={(Object.keys(appointmentTypeMeta) as AppointmentType[]).map((t) => ({ value: t, label: appointmentTypeMeta[t].label, icon: appointmentTypeMeta[t].icon }))}
          value={v.type}
          onChange={(t) => vm.set('type', t)}
        />
      </FormSection>

      <FormSection title="Clinic">
        <FieldLabel label="Choose a clinic" required />
        {vm.clinics.map((c) => {
          const sel = v.serviceId === c.id;
          const meta = serviceCategoryMeta[c.category];
          return (
            <Pressable
              key={c.id}
              onPress={() => vm.set('serviceId', c.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected: sel }}
              accessibilityLabel={`${c.name}, ${c.area}`}
              className={`mb-2 flex-row items-center rounded-2xl border-2 p-2.5 ${sel ? 'border-grape bg-lavender-light' : 'border-lavender-light bg-cream'}`}
            >
              <IconBubble icon={meta.icon} accent={meta.accent} size={38} />
              <View className="ml-3 flex-1">
                <AppText variant="label" numberOfLines={1}>{c.name}</AppText>
                <AppText variant="caption" numberOfLines={1}>{c.area} · {c.sampleDistanceKm} km* · {c.hours}</AppText>
              </View>
              <Ionicons name={sel ? 'radio-button-on' : 'radio-button-off'} size={20} color={sel ? colors.grape : colors.cocoa} />
            </Pressable>
          );
        })}
        <Pressable
          onPress={() => vm.set('serviceId', 'other')}
          accessibilityRole="radio"
          accessibilityState={{ selected: v.serviceId === 'other' }}
          className={`mb-2 flex-row items-center rounded-2xl border-2 p-2.5 ${v.serviceId === 'other' ? 'border-grape bg-lavender-light' : 'border-lavender-light bg-cream'}`}
        >
          <IconBubble icon="create-outline" accent={accents.cocoa} size={38} />
          <AppText variant="label" className="ml-3 flex-1">Another clinic</AppText>
          <Ionicons name={v.serviceId === 'other' ? 'radio-button-on' : 'radio-button-off'} size={20} color={v.serviceId === 'other' ? colors.grape : colors.cocoa} />
        </Pressable>
        <FieldError message={e.serviceId} />
        {v.serviceId === 'other' ? (
          <View className="mt-2">
            <TextField label="Clinic name" required value={v.otherClinic} onChangeText={(t) => vm.set('otherClinic', t)} error={e.otherClinic} maxLength={60} icon="medkit-outline" />
          </View>
        ) : null}
        <AppText variant="tiny">*Sample listings and distances for the prototype.</AppText>
      </FormSection>

      <FormSection title="When">
        <DateField
          label="Date"
          required
          value={v.date}
          onChange={(d) => vm.set('date', d)}
          error={e.date}
          min={toISODate(today)}
          quickPicks={[
            { label: 'Tomorrow', value: toISODate(addDays(today, 1)) },
            { label: 'In 3 days', value: toISODate(addDays(today, 3)) },
            { label: 'Next week', value: toISODate(addDays(today, 7)) },
          ]}
        />
        <TimeField label="Time" required value={v.time} onChange={(t) => vm.set('time', t)} error={e.time} />
        <View className="-mt-2 mb-2 flex-row flex-wrap">
          {TIME_PICKS.map((t) => (
            <Pressable key={t} onPress={() => vm.set('time', t)} accessibilityRole="button" className={`mb-2 mr-2 rounded-pill px-3 py-1.5 ${v.time === t ? 'bg-grape' : 'border border-mist bg-white'}`}>
              <AppText variant="label" style={{ color: v.time === t ? '#fff' : colors.cocoa }}>{formatTime(`2000-01-01T${t}`)}</AppText>
            </Pressable>
          ))}
        </View>
        <SwitchRow icon="alarm-outline" label="Remind me 1 hour before" value={v.addReminder} onChange={(b) => vm.set('addReminder', b)} />
      </FormSection>

      <FormSection title="Notes">
        <TextField label="Reason or notes for the vet" value={v.notes} onChangeText={(t) => vm.set('notes', t)} error={e.notes} multiline maxLength={200} placeholder="Symptoms, questions, records to bring…" />
      </FormSection>

      <SectionHeader title="Upcoming appointments" />
      {vm.upcoming.length === 0 ? (
        <EmptyState icon="calendar-outline" title="No upcoming appointments" message="Appointments you book will appear here." />
      ) : (
        vm.upcoming.map(({ a, petName }) => (
          <Card key={a.id} className="mb-2.5 flex-row items-center p-3">
            <IconBubble icon={appointmentTypeMeta[a.type].icon} accent={accents.grape} size={42} />
            <View className="ml-3 flex-1">
              <AppText variant="label" numberOfLines={1}>{petName} · {appointmentTypeMeta[a.type].label}</AppText>
              <AppText variant="caption" numberOfLines={1}>{a.clinicName}</AppText>
              <AppText variant="caption">{formatShortDate(a.dateTime)} · {formatTime(a.dateTime)}</AppText>
            </View>
            <Pressable
              onPress={() => confirmAction('Cancel appointment?', `${petName} at ${a.clinicName}`, async () => {
                const err = await vm.cancel(a.id);
                if (err) notify('Could not cancel', err);
              }, 'Cancel appointment')}
              accessibilityRole="button"
              accessibilityLabel={`Cancel ${petName}'s appointment`}
              hitSlop={8}
              className="rounded-pill bg-blush-light px-3 py-1.5"
            >
              <AppText variant="tiny" style={{ color: colors.coralDark }}>Cancel</AppText>
            </Pressable>
          </Card>
        ))
      )}
    </Screen>
  );
}
