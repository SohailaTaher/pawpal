import { router } from 'expo-router';
import { View } from 'react-native';
import type { CareCategory } from '@/model/entities/types';
import { useReminderFormViewModel } from '@/viewmodels/careViewModels';
import { AppText } from '@/views/components/AppText';
import { go } from '@/views/components/cards';
import { confirmAction } from '@/views/components/confirm';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { Button, EmptyState } from '@/views/components/ui';
import { ReminderFormFields } from './forms/ReminderFormFields';

const close = () => (router.canGoBack() ? router.back() : router.replace('/reminders'));

export default function ReminderFormScreen({ id, petId, category }: { id?: string; petId?: string; category?: CareCategory }) {
  const vm = useReminderFormViewModel({ id, petId, category });
  const title = vm.isEdit ? 'Edit reminder' : 'New reminder';

  if (id && !vm.isEdit) {
    return (
      <Screen header={<ScreenHeader title="Reminder" />}>
        <EmptyState icon="alarm-outline" title="Reminder not found" message="It may have been completed or deleted." action={<Button title="Back to reminders" onPress={() => router.replace('/reminders')} />} />
      </Screen>
    );
  }
  if (vm.pets.length === 0) {
    return (
      <Screen header={<ScreenHeader title={title} />}>
        <EmptyState icon="paw" title="No pets yet" message="Add a pet before creating care reminders." action={<Button title="Add a pet" icon="add" onPress={() => go('/pet/form')} />} />
      </Screen>
    );
  }

  return (
    <Screen
      header={<ScreenHeader title={title} subtitle={vm.isEdit ? (vm.completed ? 'Completed' : 'Scheduled') : 'Feeding, medication & daily care'} />}
      footer={
        <View>
          <Button title={vm.isEdit ? 'Save changes' : 'Save reminder'} icon="checkmark" onPress={() => vm.save() && close()} />
          {vm.hasErrors ? <AppText variant="caption" className="mt-1.5 text-center text-coral-dark">Please fix the highlighted fields.</AppText> : null}
        </View>
      }
    >
      <ReminderFormFields vm={vm} />
      {vm.isEdit ? (
        <View className="flex-row justify-between">
          <Button
            title={vm.completed ? 'Mark not done' : 'Mark done'}
            compact
            variant="secondary"
            icon={vm.completed ? 'refresh' : 'checkmark-done'}
            className="w-[48.5%]"
            onPress={() => {
              vm.toggleComplete();
              close();
            }}
          />
          <Button
            title="Delete"
            compact
            variant="danger"
            icon="trash-outline"
            className="w-[48.5%]"
            onPress={() =>
              confirmAction('Delete reminder?', vm.values.title, () => {
                vm.remove();
                close();
              })
            }
          />
        </View>
      ) : (
        <AppText variant="tiny" className="text-center">Fields marked * are required. Recurring tasks reschedule themselves when ticked.</AppText>
      )}
    </Screen>
  );
}
