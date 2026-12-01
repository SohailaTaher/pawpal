import { View } from 'react-native';
import type { CareCategory } from '@/model/entities/types';
import { useReminderFormViewModel } from '@/viewmodels/careViewModels';
import { confirmAction } from '@/views/components/confirm';
import { Sheet } from '@/views/components/Sheet';
import { Button } from '@/views/components/ui';
import { ReminderFormFields } from '../forms/ReminderFormFields';

export function ReminderSheet({ id, petId, category, onClose }: { id?: string; petId?: string; category?: CareCategory; onClose: () => void }) {
  const vm = useReminderFormViewModel({ id, petId, category });
  const v = vm.values;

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
      <ReminderFormFields vm={vm} />
    </Sheet>
  );
}
