import { View } from 'react-native';
import { addDays, toISODate } from '@/model/entities/dates';
import type { CareCategory, Recurrence } from '@/model/entities/types';
import { useReminderFormViewModel } from '@/viewmodels/careViewModels';
import { AppText } from '@/views/components/AppText';
import { confirmAction } from '@/views/components/confirm';
import { ChipSelect, DateField, FormSection, PetPicker, TextField, TimeField } from '@/views/components/forms';
import { Sheet } from '@/views/components/Sheet';
import { Button, IconBubble } from '@/views/components/ui';
import { careCategoryMeta, recurrenceLabel } from '@/views/theme/meta';

export function ReminderSheet({ id, petId, category, onClose }: { id?: string; petId?: string; category?: CareCategory; onClose: () => void }) {
  const vm = useReminderFormViewModel({ id, petId, category });
  const v = vm.values;
  const e = vm.errors;
  const today = new Date();
  const meta = careCategoryMeta[v.category];

  return (
    <Sheet
      title={vm.isEdit ? 'Edit reminder' : 'New reminder'}
      onClose={onClose}
      footer={
        <View>
          <Button title={vm.isEdit ? 'Save changes' : 'Save reminder'} icon="checkmark" onPress={() => vm.save() && onClose()} />
          {vm.isEdit ? (
            <View className="mt-2 flex-row justify-between">
              <Button title={vm.completed ? 'Not done' : 'Mark done'} compact variant="secondary" icon={vm.completed ? 'refresh' : 'checkmark-done'} className="w-[48.5%]" onPress={() => { vm.toggleComplete(); onClose(); }} />
              <Button title="Delete" compact variant="danger" icon="trash-outline" className="w-[48.5%]" onPress={() => confirmAction('Delete reminder?', v.title, () => { vm.remove(); onClose(); })} />
            </View>
          ) : null}
        </View>
      }
    >
      <View className="mb-4 flex-row items-center rounded-card p-3.5" style={{ backgroundColor: meta.accent.bg }}>
        <IconBubble icon={meta.icon} accent={{ bg: '#fff', fg: meta.accent.fg }} size={48} />
        <View className="ml-3 flex-1">
          <AppText variant="h3">{v.title || 'Untitled task'}</AppText>
          <AppText variant="caption">{meta.label} · {recurrenceLabel[v.recurrence]}</AppText>
        </View>
      </View>
      <FormSection>
        <PetPicker pets={vm.pets} value={v.petId} onChange={(pid) => vm.set('petId', pid)} error={e.petId} />
        <ChipSelect<CareCategory>
          label="Care category"
          options={(Object.keys(careCategoryMeta) as CareCategory[]).map((c) => ({ value: c, label: careCategoryMeta[c].label, icon: careCategoryMeta[c].icon }))}
          value={v.category}
          onChange={vm.setCategory}
        />
        <TextField label="Task title" required value={v.title} onChangeText={(t) => vm.set('title', t)} error={e.title} maxLength={40} placeholder="e.g. Evening meal" />
      </FormSection>
      <FormSection title="When">
        <DateField
          label="Date"
          required
          value={v.date}
          onChange={(d) => vm.set('date', d)}
          error={e.date}
          min={vm.isEdit ? undefined : toISODate(today)}
          quickPicks={[
            { label: 'Today', value: toISODate(today) },
            { label: 'Tomorrow', value: toISODate(addDays(today, 1)) },
            { label: 'In a week', value: toISODate(addDays(today, 7)) },
          ]}
        />
        <TimeField label="Time" required value={v.time} onChange={(t) => vm.set('time', t)} error={e.time} />
        <ChipSelect<Recurrence> label="Repeat" options={(Object.keys(recurrenceLabel) as Recurrence[]).map((r) => ({ value: r, label: recurrenceLabel[r] }))} value={v.recurrence} onChange={(r) => vm.set('recurrence', r)} />
      </FormSection>
      <FormSection title="Notes">
        <TextField label="Instructions" value={v.notes} onChangeText={(t) => vm.set('notes', t)} error={e.notes} multiline maxLength={200} placeholder="Amounts, products, anything to remember" />
      </FormSection>
    </Sheet>
  );
}
