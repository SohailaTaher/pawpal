import { useEffect } from 'react';
import { addDays, formatDate, parseLocal, toISODate } from '@/model/entities/dates';
import { useHealthRecordFormViewModel } from '@/viewmodels/healthViewModels';
import { AppText } from '@/views/components/AppText';
import { DateField, FormSection, SwitchRow, TextField, TimeField } from '@/views/components/forms';
import { Sheet } from '@/views/components/Sheet';
import { ServerError } from '@/views/components/ServerError';
import { Button } from '@/views/components/ui';

export interface RecordSheetResult {
  message: string;
}

export function HealthRecordSheet({
  petId,
  type,
  prefill,
  onClose,
  onSaved,
}: {
  petId: string;
  type: 'vaccination' | 'visit';
  prefill?: { vaccineName?: string; clinic?: string };
  onClose: () => void;
  onSaved: (r: RecordSheetResult) => void;
}) {
  const vm = useHealthRecordFormViewModel(petId, type);
  const v = vm.values;
  const e = vm.errors;
  const { set } = vm;

  useEffect(() => {
    if (prefill?.vaccineName) set('vaccineName', prefill.vaccineName);
    if (prefill?.clinic) set('clinic', prefill.clinic);
  }, [prefill?.vaccineName, prefill?.clinic, set]);

  const onSave = async () => {
    const res = await vm.save();
    if (!res.ok) return;
    if (type === 'vaccination') {
      const vac = res.vaccination!;
      onSaved({
        message: vac.nextDue
          ? `${vac.name} recorded. Next dose due ${formatDate(vac.nextDue)}${!v.addReminder ? '.' : res.reminderAdded ? ' — a reminder was added.' : ' — but the reminder could not be added.'}`
          : `${vac.name} recorded.`,
      });
    } else {
      onSaved({ message: `Vet visit on ${formatDate(v.date)} saved.` });
    }
  };

  const nextDuePicks = v.date
    ? [
        { label: '+1 month', value: toISODate(addDays(parseLocal(v.date), 30)) },
        { label: '+3 months', value: toISODate(addDays(parseLocal(v.date), 91)) },
        { label: '+1 year', value: toISODate(addDays(parseLocal(v.date), 365)) },
      ]
    : undefined;

  return (
    <Sheet
      title={type === 'vaccination' ? 'Record vaccination' : 'Log a vet visit'}
      subtitle={vm.pet?.name}
      onClose={onClose}
      footer={
        <>
          <ServerError message={vm.serverError} />
          <Button title={vm.busy ? 'Saving…' : type === 'vaccination' ? 'Save vaccination' : 'Save visit'} icon="checkmark" onPress={onSave} disabled={vm.busy} />
        </>
      }
    >
      {type === 'vaccination' ? (
        <FormSection>
          <TextField label="Vaccine name" required value={v.vaccineName} onChangeText={(t) => vm.set('vaccineName', t)} error={e.vaccineName} placeholder="e.g. Rabies, DHPP, FVRCP" icon="shield-checkmark-outline" />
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
      ) : (
        <FormSection>
          <DateField label="Visit date" required value={v.date} onChange={(d) => vm.set('date', d)} error={e.date} max={vm.today} />
          <TimeField label="Time" value={v.time} onChange={(t) => vm.set('time', t)} />
          <TextField label="Clinic" required value={v.clinic} onChangeText={(t) => vm.set('clinic', t)} error={e.clinic} icon="medkit-outline" />
          <TextField label="Reason for visit" required value={v.reason} onChangeText={(t) => vm.set('reason', t)} error={e.reason} placeholder="e.g. Annual check-up" />
          <TextField label="Diagnosis / treatment notes" value={v.notes} onChangeText={(t) => vm.set('notes', t)} multiline maxLength={300} placeholder="What the vet said" />
          <TextField label="Prescribed medication" value={v.prescribed} onChangeText={(t) => vm.set('prescribed', t)} placeholder="Optional" />
          <DateField label="Follow-up date" value={v.followUp} onChange={(d) => vm.set('followUp', d)} error={e.followUp} min={v.date} />
        </FormSection>
      )}
      <AppText variant="tiny" className="text-center">Fields marked * are required.</AppText>
    </Sheet>
  );
}
