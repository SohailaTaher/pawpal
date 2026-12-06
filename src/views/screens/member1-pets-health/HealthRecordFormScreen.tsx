import { router } from 'expo-router';
import { View } from 'react-native';
import { addDays, formatDate, parseLocal, toISODate } from '@/model/entities/dates';
import type { Frequency } from '@/model/entities/types';
import { useHealthRecordFormViewModel, useRecordTargetViewModel, type RecordType } from '@/viewmodels/healthViewModels';
import { AppText } from '@/views/components/AppText';
import { go } from '@/views/components/cards';
import { notify } from '@/views/components/confirm';
import { ChipSelect, DateField, FormSection, PetPicker, SwitchRow, TextField, TimeField } from '@/views/components/forms';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { ServerError } from '@/views/components/ServerError';
import { Button, EmptyState, IconBubble } from '@/views/components/ui';
import { accents, frequencyLabel, type Accent, type IconName } from '@/views/theme/meta';

const TYPES: { value: RecordType; label: string; icon: IconName; accent: Accent; hint: string }[] = [
  { value: 'vaccination', label: 'Vaccination', icon: 'shield-checkmark', accent: accents.sky, hint: 'A vaccine or booster your pet received' },
  { value: 'visit', label: 'Vet visit', icon: 'medkit', accent: accents.sage, hint: 'A check-up, treatment or consultation' },
  { value: 'medication', label: 'Medication', icon: 'medical', accent: accents.coral, hint: 'A course of tablets, drops or treatments' },
];

const isRecordType = (t?: string): t is RecordType => t === 'vaccination' || t === 'visit' || t === 'medication';

export default function HealthRecordFormScreen({ petId, type, id }: { petId?: string; type?: string; id?: string }) {
  const target = useRecordTargetViewModel(petId, id);
  const recordType: RecordType = id ? 'medication' : isRecordType(type) ? type : 'vaccination';
  const title = id ? 'Edit medication' : 'Add health record';

  if (!target.medicationFound) {
    return (
      <Screen header={<ScreenHeader title={title} />}>
        <EmptyState icon="medical" title="Medication not found" message="It may have been removed." />
      </Screen>
    );
  }
  if (target.pets.length === 0) {
    return (
      <Screen header={<ScreenHeader title={title} />}>
        <EmptyState icon="paw" title="No pets yet" message="Add a pet before recording health information." action={<Button title="Add a pet" icon="add" onPress={() => go('/pet/form')} />} />
      </Screen>
    );
  }

  const meta = TYPES.find((t) => t.value === recordType)!;
  return (
    <Screen header={<ScreenHeader title={title} subtitle={target.pets.find((p) => p.id === target.petId)?.name} />}>
      {!id ? (
        <FormSection>
          <PetPicker pets={target.pets} value={target.petId} onChange={(pid) => router.setParams({ petId: pid })} error={target.petId ? undefined : 'Choose which pet this record is for.'} />
          <ChipSelect<RecordType>
            label="Record type"
            required
            options={TYPES.map((t) => ({ value: t.value, label: t.label, icon: t.icon }))}
            value={recordType}
            onChange={(t) => router.setParams({ type: t })}
          />
          <View className="flex-row items-center rounded-2xl p-3" style={{ backgroundColor: meta.accent.bg }}>
            <IconBubble icon={meta.icon} accent={{ bg: '#fff', fg: meta.accent.fg }} size={38} />
            <AppText variant="caption" className="ml-3 flex-1">{meta.hint}</AppText>
          </View>
        </FormSection>
      ) : null}
      {target.petId ? (
        <RecordForm key={`${target.petId}-${recordType}-${id ?? 'new'}`} petId={target.petId} type={recordType} medicationId={id} />
      ) : (
        <EmptyState icon="paw-outline" title="Choose a pet" message="Pick the pet this record belongs to." />
      )}
    </Screen>
  );
}

function RecordForm({ petId, type, medicationId }: { petId: string; type: RecordType; medicationId?: string }) {
  const vm = useHealthRecordFormViewModel(petId, type, medicationId);
  const v = vm.values;
  const e = vm.errors;

  const onSave = async () => {
    const res = await vm.save();
    if (!res.ok) return;
    const name = vm.pet?.name ?? 'your pet';
    const message =
      type === 'vaccination'
        ? `${v.vaccineName.trim()} recorded for ${name}.${res.vaccination?.nextDue ? ` Next dose due ${formatDate(res.vaccination.nextDue)}.` : ''}`
        : type === 'visit'
          ? `Vet visit on ${formatDate(v.date)} saved for ${name}.`
          : `${v.medName.trim()} ${vm.isEdit ? 'updated' : 'added'} for ${name}.${res.reminderAdded ? ' A reminder was added.' : ''}`;
    notify('Saved', message);
    if (router.canGoBack()) router.back();
    else router.replace(`/health/centre?petId=${petId}`);
  };

  const fromDate = (days: number) => (v.date ? toISODate(addDays(parseLocal(v.date), days)) : '');
  const nextDuePicks = v.date
    ? [
        { label: '+1 month', value: fromDate(30) },
        { label: '+3 months', value: fromDate(91) },
        { label: '+1 year', value: fromDate(365) },
      ]
    : undefined;

  return (
    <View>
      {type === 'vaccination' ? (
        <FormSection title="Vaccination">
          <TextField label="Vaccine name" required value={v.vaccineName} onChangeText={(t) => vm.set('vaccineName', t)} error={e.vaccineName} maxLength={40} placeholder="e.g. Rabies, DHPP, FVRCP" icon="shield-checkmark-outline" />
          <DateField label="Date given" required value={v.date} onChange={(d) => vm.set('date', d)} error={e.date} max={vm.today} />
          <TextField label="Clinic or veterinarian" required value={v.clinic} onChangeText={(t) => vm.set('clinic', t)} error={e.clinic} icon="medkit-outline" />
          <SwitchRow label="Needs a booster" description="Track when the next dose is due" value={v.needsBooster} onChange={(b) => vm.set('needsBooster', b)} />
          {v.needsBooster ? (
            <>
              <DateField label="Next dose due" required value={v.nextDue} onChange={(d) => vm.set('nextDue', d)} error={e.nextDue} min={v.date} quickPicks={nextDuePicks} />
              <SwitchRow icon="alarm-outline" label="Add a reminder for the next dose" value={v.addReminder} onChange={(b) => vm.set('addReminder', b)} />
            </>
          ) : null}
          <TextField label="Notes" value={v.notes} onChangeText={(t) => vm.set('notes', t)} multiline maxLength={200} placeholder="Batch number, reactions…" />
        </FormSection>
      ) : type === 'visit' ? (
        <FormSection title="Vet visit">
          <DateField label="Visit date" required value={v.date} onChange={(d) => vm.set('date', d)} error={e.date} max={vm.today} />
          <TimeField label="Time" value={v.time} onChange={(t) => vm.set('time', t)} />
          <TextField label="Clinic" required value={v.clinic} onChangeText={(t) => vm.set('clinic', t)} error={e.clinic} icon="medkit-outline" />
          <TextField label="Reason for visit" required value={v.reason} onChangeText={(t) => vm.set('reason', t)} error={e.reason} maxLength={60} placeholder="e.g. Annual check-up" />
          <TextField label="Diagnosis / treatment notes" value={v.notes} onChangeText={(t) => vm.set('notes', t)} multiline maxLength={300} placeholder="What the vet said" />
          <TextField label="Prescribed medication" value={v.prescribed} onChangeText={(t) => vm.set('prescribed', t)} placeholder="Optional" />
          <DateField label="Follow-up date" value={v.followUp} onChange={(d) => vm.set('followUp', d)} error={e.followUp} min={v.date} />
        </FormSection>
      ) : (
        <>
          <FormSection title="Medication">
            <TextField label="Medication name" required value={v.medName} onChangeText={(t) => vm.set('medName', t)} error={e.medName} maxLength={40} placeholder="e.g. Carprofen" icon="medical-outline" />
            <TextField label="Dosage" required value={v.dosage} onChangeText={(t) => vm.set('dosage', t)} error={e.dosage} maxLength={40} placeholder="e.g. 75 mg (1 tablet)" />
            <ChipSelect<Frequency>
              label="How often"
              required
              options={(Object.keys(frequencyLabel) as Frequency[]).map((f) => ({ value: f, label: frequencyLabel[f] }))}
              value={v.frequency}
              onChange={(f) => vm.set('frequency', f)}
            />
            <TextField label="Instructions" value={v.notes} onChangeText={(t) => vm.set('notes', t)} error={e.notes} multiline maxLength={200} placeholder="With food, where to apply…" />
          </FormSection>
          <FormSection title="Schedule">
            <DateField label="Start date" required value={v.date} onChange={(d) => vm.set('date', d)} error={e.date} />
            <TimeField label="Dose time" required value={v.time} onChange={(t) => vm.set('time', t)} error={e.time} />
            <SwitchRow label="Course has an end date" description="Leave off for ongoing medication" value={v.hasEndDate} onChange={(b) => vm.set('hasEndDate', b)} />
            {v.hasEndDate ? (
              <DateField
                label="End date"
                required
                value={v.endDate}
                onChange={(d) => vm.set('endDate', d)}
                error={e.endDate}
                min={v.date}
                quickPicks={v.date ? [{ label: '5 days', value: fromDate(4) }, { label: '1 week', value: fromDate(6) }, { label: '2 weeks', value: fromDate(13) }] : undefined}
              />
            ) : null}
            <SwitchRow icon="alarm-outline" label="Add a dose reminder" description="Creates a repeating reminder" value={v.addMedReminder} onChange={(b) => vm.set('addMedReminder', b)} />
          </FormSection>
        </>
      )}
      <ServerError message={vm.serverError} />
      <Button title={vm.busy ? 'Saving…' : type === 'medication' && vm.isEdit ? 'Save changes' : 'Save record'} icon="checkmark" onPress={onSave} disabled={vm.busy} />
      {vm.hasErrors ? <AppText variant="caption" className="mt-2 text-center text-coral-dark">Please fix the highlighted fields.</AppText> : null}
      <AppText variant="tiny" className="mt-2 text-center">Fields marked * are required.</AppText>
    </View>
  );
}
