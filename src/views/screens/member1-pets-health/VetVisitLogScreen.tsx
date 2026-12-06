import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { View } from 'react-native';
import { formatDate, formatTime, monthLabel, parseLocal, relativeDay } from '@/model/entities/dates';
import { useVisitsViewModel } from '@/viewmodels/healthViewModels';
import { AppText } from '@/views/components/AppText';
import { confirmAction, notify } from '@/views/components/confirm';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { Button, Card, EmptyState } from '@/views/components/ui';
import { colors } from '@/views/theme/tokens';
import { HealthRecordSheet } from './sheets/HealthRecordSheet';
import { SavedBanner } from './VaccinationScheduleScreen';

export default function VetVisitLogScreen({ petId }: { petId: string }) {
  const vm = useVisitsViewModel(petId);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  return (
    <Screen
      header={<ScreenHeader title="Vet visits" subtitle={vm.pet?.name} right={{ icon: 'add', label: 'Log a vet visit', onPress: () => setOpen(true) }} />}
      footer={<Button title="Log a vet visit" icon="add" onPress={() => setOpen(true)} />}
    >
      {saved ? <SavedBanner message={saved} onDismiss={() => setSaved(null)} /> : null}
      {vm.visits.length === 0 ? (
        <EmptyState icon="document-text" title="No visits yet" message="Log a visit to keep the vet’s notes, prescriptions and follow-ups in one place." />
      ) : (
        vm.visits.map((v) => {
          const d = parseLocal(v.dateTime);
          return (
            <View key={v.id} className="mb-3 flex-row">
              <View className="mr-3 w-14 items-center rounded-2xl bg-peach-light py-2" style={{ alignSelf: 'flex-start' }}>
                <AppText variant="h2" style={{ color: colors.peachDark }}>{d.getDate()}</AppText>
                <AppText variant="tiny" style={{ color: colors.peachDark }}>{monthLabel(v.dateTime).toUpperCase()}</AppText>
                <AppText variant="tiny" style={{ color: colors.peachDark }}>{d.getFullYear()}</AppText>
              </View>
              <Card className="flex-1 p-3.5">
                <AppText variant="h3">{v.reason}</AppText>
                <AppText variant="caption">{v.clinic} · {formatTime(v.dateTime)}</AppText>
                {v.notes ? (
                  <View className="mt-2.5 rounded-xl bg-cream p-2.5">
                    <AppText variant="tiny">VET NOTES</AppText>
                    <AppText variant="body">{v.notes}</AppText>
                  </View>
                ) : null}
                {v.prescribed ? (
                  <View className="mt-2 flex-row items-center">
                    <Ionicons name="medical" size={14} color={colors.coralDark} />
                    <AppText variant="caption" className="ml-1.5 flex-1">Prescribed: {v.prescribed}</AppText>
                  </View>
                ) : null}
                {v.followUp ? (
                  <View className="mt-1 flex-row items-center">
                    <Ionicons name="refresh" size={14} color={colors.grape} />
                    <AppText variant="caption" className="ml-1.5">Follow-up {formatDate(v.followUp)} ({relativeDay(v.followUp)})</AppText>
                  </View>
                ) : null}
                <View className="mt-2 flex-row justify-end">
                  <Button title="Delete" compact variant="ghost" onPress={() => confirmAction('Delete visit?', `${v.reason} on ${formatDate(v.dateTime)}`, async () => { const err = await vm.remove(v.id); if (err) notify('Could not delete', err); })} />
                </View>
              </Card>
            </View>
          );
        })
      )}
      {open ? (
        <HealthRecordSheet
          petId={petId}
          type="visit"
          onClose={() => setOpen(false)}
          onSaved={(r) => {
            setOpen(false);
            setSaved(r.message);
          }}
        />
      ) : null}
    </Screen>
  );
}
