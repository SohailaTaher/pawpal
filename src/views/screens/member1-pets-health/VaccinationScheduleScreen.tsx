import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { formatDate, relativeDay } from '@/model/entities/dates';
import type { VaccineStatus } from '@/model/entities/rules';
import { useVaccinationsViewModel } from '@/viewmodels/healthViewModels';
import { AppText } from '@/views/components/AppText';
import { confirmAction, notify } from '@/views/components/confirm';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { Button, Card, EmptyState, SectionHeader, StatusPill } from '@/views/components/ui';
import type { Status } from '@/views/theme/meta';
import { colors } from '@/views/theme/tokens';
import { HealthRecordSheet } from './sheets/HealthRecordSheet';

const STATUS: Record<VaccineStatus, Status> = { overdue: 'overdue', 'due-soon': 'due-soon', 'up-to-date': 'healthy', complete: 'done' };
const BAR: Record<VaccineStatus, string> = { overdue: colors.coral, 'due-soon': colors.peach, 'up-to-date': colors.sage, complete: colors.lavender };

export function SavedBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <View className="mb-4 flex-row items-center rounded-2xl bg-sage-light p-3" accessibilityLiveRegion="polite">
      <Ionicons name="checkmark-circle" size={22} color={colors.sageDark} />
      <AppText variant="label" className="ml-2 flex-1" style={{ color: colors.sageDark }}>{message}</AppText>
      <Pressable onPress={onDismiss} hitSlop={10} accessibilityLabel="Dismiss">
        <Ionicons name="close" size={18} color={colors.sageDark} />
      </Pressable>
    </View>
  );
}

export default function VaccinationScheduleScreen({ petId }: { petId: string }) {
  const vm = useVaccinationsViewModel(petId);
  const [sheet, setSheet] = useState<{ vaccineName?: string; clinic?: string } | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const name = vm.pet?.name ?? 'Pet';

  return (
    <Screen
      header={<ScreenHeader title="Vaccinations" subtitle={name} right={{ icon: 'add', label: 'Record vaccination', onPress: () => setSheet({}) }} />}
      footer={<Button title="Record vaccination" icon="shield-checkmark" onPress={() => setSheet({})} />}
    >
      {saved ? <SavedBanner message={saved} onDismiss={() => setSaved(null)} /> : null}

      <View className="flex-row justify-between">
        {[
          { label: 'Overdue', n: vm.counts.overdue, bg: colors.blushLight, fg: colors.coralDark },
          { label: 'Due in 30 days', n: vm.counts.dueSoon, bg: colors.butterLight, fg: '#8A6D12' },
          { label: 'Up to date', n: vm.counts.ok, bg: colors.sageLight, fg: colors.sageDark },
        ].map((s) => (
          <View key={s.label} className="w-[31.5%] items-center rounded-2xl py-3" style={{ backgroundColor: s.bg }}>
            <AppText variant="h1" style={{ color: s.fg }}>{s.n}</AppText>
            <AppText variant="tiny" style={{ color: s.fg }}>{s.label}</AppText>
          </View>
        ))}
      </View>

      <SectionHeader title="Current schedule" />
      {vm.current.length === 0 ? (
        <EmptyState icon="shield-checkmark" title="No vaccinations yet" message={`Record ${name}’s first vaccine to start tracking due dates.`} action={<Button title="Record vaccination" icon="add" onPress={() => setSheet({})} />} />
      ) : (
        <View className="ml-2 border-l-2 border-lavender pl-4">
          {vm.current.map(({ v, status }) => (
            <View key={v.id} className="mb-3">
              <View className="absolute -left-[25px] top-5 h-4 w-4 rounded-full border-2 border-white" style={{ backgroundColor: BAR[status] }} />
              <Card className="p-3.5" onPress={() => setSheet({ vaccineName: v.name, clinic: v.clinic })} accessibilityLabel={`${v.name}, ${status}. Tap to record the next dose.`}>
                <View className="flex-row items-start justify-between">
                  <View className="flex-1 pr-2">
                    <AppText variant="h3">{v.name}</AppText>
                    <AppText variant="caption">Given {formatDate(v.dateGiven)} · {v.clinic}</AppText>
                  </View>
                  <StatusPill status={STATUS[status]} label={status === 'complete' ? 'No booster' : undefined} />
                </View>
                {v.nextDue ? (
                  <View className="mt-2.5 flex-row items-center justify-between rounded-xl px-3 py-2" style={{ backgroundColor: status === 'overdue' ? colors.blushLight : colors.lavenderLight }}>
                    <AppText variant="label">Next dose: {formatDate(v.nextDue)}</AppText>
                    <AppText variant="caption" style={{ color: status === 'overdue' ? colors.coralDark : colors.grapeDark }}>{relativeDay(v.nextDue)}</AppText>
                  </View>
                ) : null}
                {v.notes ? <AppText variant="caption" className="mt-2">{v.notes}</AppText> : null}
              </Card>
            </View>
          ))}
        </View>
      )}

      {vm.history.length ? (
        <>
          <SectionHeader title="Earlier doses" />
          {vm.history.map((v) => (
            <Card key={v.id} className="mb-2 flex-row items-center p-3">
              <View className="flex-1">
                <AppText variant="label">{v.name}</AppText>
                <AppText variant="caption">{formatDate(v.dateGiven)} · {v.clinic}</AppText>
              </View>
              <Button title="Delete" compact variant="ghost" onPress={() => confirmAction('Delete record?', `${v.name} on ${formatDate(v.dateGiven)}`, async () => { const err = await vm.remove(v.id); if (err) notify('Could not delete', err); })} />
            </Card>
          ))}
        </>
      ) : null}
      <AppText variant="tiny" className="mt-3">Tap a vaccine to record its next dose. “Due soon” means within 30 days.</AppText>

      {sheet ? (
        <HealthRecordSheet
          petId={petId}
          type="vaccination"
          prefill={sheet}
          onClose={() => setSheet(null)}
          onSaved={(r) => {
            setSheet(null);
            setSaved(r.message);
          }}
        />
      ) : null}
    </Screen>
  );
}
