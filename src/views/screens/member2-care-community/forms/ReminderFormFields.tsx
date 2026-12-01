import { View } from 'react-native';
import { addDays, toISODate } from '@/model/entities/dates';
import type { CareCategory, Recurrence } from '@/model/entities/types';
import type { useReminderFormViewModel } from '@/viewmodels/careViewModels';
import { AppText } from '@/views/components/AppText';
import { ChipSelect, DateField, FormSection, PetPicker, TextField, TimeField } from '@/views/components/forms';
import { IconBubble } from '@/views/components/ui';
import { careCategoryMeta, recurrenceLabel } from '@/views/theme/meta';

/** Shared reminder fields, used by the reminder sheet and the full-page reminder form. */
export function ReminderFormFields({ vm }: { vm: ReturnType<typeof useReminderFormViewModel> }) {
  const v = vm.values;
  const e = vm.errors;
  const today = new Date();
  const meta = careCategoryMeta[v.category];

  return (
    <View>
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
    </View>
  );
}
