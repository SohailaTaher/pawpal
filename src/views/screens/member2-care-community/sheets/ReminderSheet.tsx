import { View } from 'react-native';
import type { CareCategory } from '@/model/entities/types';
import { useReminderFormViewModel } from '@/viewmodels/careViewModels';
import { confirmAction, notify } from '@/views/components/confirm';
import { ServerError } from '@/views/components/ServerError';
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
          <ServerError message={vm.serverError} />
          <Button
            title={vm.busy ? 'Saving…' : vm.isEdit ? 'Save changes' : 'Save reminder'}
            icon="checkmark"
            disabled={vm.busy}
            onPress={async () => {
              if (await vm.save()) onClose();
            }}
          />
          {vm.isEdit ? (
            <View className="mt-2 flex-row justify-between">
              <Button title={vm.completed ? 'Not done' : 'Mark done'} compact variant="secondary" icon={vm.completed ? 'refresh' : 'checkmark-done'} className="w-[48.5%]" onPress={async () => { const err = await vm.toggleComplete(); if (err) notify('Could not update reminder', err); else onClose(); }} />
              <Button title="Delete" compact variant="danger" icon="trash-outline" className="w-[48.5%]" onPress={() => confirmAction('Delete reminder?', v.title, async () => { const err = await vm.remove(); if (err) notify('Could not delete', err); else onClose(); })} />
            </View>
          ) : null}
        </View>
      }
    >
      <ReminderFormFields vm={vm} />
    </Sheet>
  );
}
