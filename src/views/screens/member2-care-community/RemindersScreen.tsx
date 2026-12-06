import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { formatTime, relativeDay } from '@/model/entities/dates';
import { useRemindersViewModel, type CareTab } from '@/viewmodels/careViewModels';
import { AppText } from '@/views/components/AppText';
import { notify } from '@/views/components/confirm';
import { go } from '@/views/components/cards';
import { PetAvatar } from '@/views/components/PetIllustration';
import { petPhotos } from '@/views/theme/petPhotos';
import { Screen, TabTitle } from '@/views/components/Screen';
import { Button, EmptyState, IconBubble } from '@/views/components/ui';
import { careCategoryMeta, recurrenceLabel } from '@/views/theme/meta';
import { colors, gradients, shadow } from '@/views/theme/tokens';

const TABS: { key: CareTab; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Done' },
];

export default function RemindersScreen({ initialTab }: { initialTab?: CareTab }) {
  const vm = useRemindersViewModel(initialTab);
  const { setTab } = vm;
  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab, setTab]);

  const pct = vm.progress.total ? vm.progress.done / vm.progress.total : 1;

  return (
    <Screen tabScreen>
      <TabTitle
        title="Reminders"
        subtitle="Feeding, medication & daily care"
        right={
          <Pressable onPress={() => go(vm.petFilter === 'all' ? '/care/reminder' : `/care/reminder?petId=${vm.petFilter}`)} accessibilityRole="button" accessibilityLabel="Add reminder" className="h-12 w-12 items-center justify-center rounded-2xl bg-grape active:opacity-80" style={shadow.raised}>
            <Ionicons name="add" size={26} color="#fff" />
          </Pressable>
        }
      />

      <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ borderRadius: 24, padding: 16, marginTop: 12 }, shadow.card]}>
        <View className="flex-row items-center justify-between">
          <View>
            <AppText variant="tiny" style={{ color: colors.ink }}>TODAY’S ROUTINE</AppText>
            <AppText variant="h1">{vm.progress.done} of {vm.progress.total} done</AppText>
          </View>
          <View className="h-14 w-14 items-center justify-center rounded-full bg-white/60">
            <AppText variant="h3">{Math.round(pct * 100)}%</AppText>
          </View>
        </View>
        <View className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/60">
          <View className="h-full rounded-full bg-white" style={{ width: `${pct * 100}%` }} />
        </View>
        {vm.counts.overdue ? (
          <AppText variant="caption" className="mt-2" style={{ color: colors.ink }}>
            {vm.counts.overdue === 1 ? '1 overdue task needs attention.' : `${vm.counts.overdue} overdue tasks need attention.`}
          </AppText>
        ) : null}
      </LinearGradient>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5 mt-4" contentContainerStyle={{ paddingHorizontal: 20 }}>
        <Pressable onPress={() => vm.setPetFilter('all')} className={`mr-2 h-10 justify-center rounded-pill px-4 ${vm.petFilter === 'all' ? 'bg-grape' : 'border border-mist bg-white'}`}>
          <AppText variant="label" style={{ color: vm.petFilter === 'all' ? '#fff' : colors.cocoa }}>All pets</AppText>
        </Pressable>
        {vm.pets.map((p) => {
          const sel = vm.petFilter === p.id;
          return (
            <Pressable key={p.id} onPress={() => vm.setPetFilter(p.id)} accessibilityLabel={`Show ${p.name}`} className={`mr-2 h-10 flex-row items-center rounded-pill pl-1 pr-3.5 ${sel ? 'bg-grape' : 'border border-mist bg-white'}`}>
              <PetAvatar species={p.species} fur={p.furHex} size={30} radius={15} bg={sel ? '#fff' : colors.lavenderLight} photo={petPhotos[p.id]} />
              <AppText variant="label" className="ml-1.5" style={{ color: sel ? '#fff' : colors.cocoa }}>{p.name}</AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <View className="mt-3 flex-row border-b border-mist">
        {TABS.map((t) => {
          const sel = vm.tab === t.key;
          const n = vm.counts[t.key];
          return (
            <Pressable key={t.key} onPress={() => vm.setTab(t.key)} accessibilityRole="tab" accessibilityState={{ selected: sel }} className="flex-1 items-center pb-2.5 pt-1">
              <View className="flex-row items-center">
                <AppText variant="label" style={{ color: sel ? colors.grapeDark : colors.cocoa }}>{t.label}</AppText>
                {n ? (
                  <View className="ml-1 rounded-pill px-1.5" style={{ backgroundColor: t.key === 'overdue' ? colors.coral : sel ? colors.grape : colors.mist }}>
                    <AppText variant="tiny" style={{ color: t.key === 'overdue' || sel ? '#fff' : colors.cocoa }}>{n}</AppText>
                  </View>
                ) : null}
              </View>
              {sel ? <View className="absolute bottom-0 h-[3px] w-10 rounded-full bg-grape" /> : null}
            </Pressable>
          );
        })}
      </View>

      <View className="mt-3">
        {vm.list.length === 0 ? (
          <EmptyState
            icon={vm.tab === 'overdue' ? 'happy-outline' : 'calendar-outline'}
            title={vm.tab === 'overdue' ? 'Nothing overdue' : vm.tab === 'completed' ? 'Nothing completed yet' : 'No tasks here'}
            message={vm.tab === 'overdue' ? 'Great job keeping up with care!' : 'Add a reminder to build a routine.'}
            action={vm.tab !== 'overdue' && vm.tab !== 'completed' ? <Button title="Add reminder" icon="add" onPress={() => go(vm.petFilter === 'all' ? '/care/reminder' : `/care/reminder?petId=${vm.petFilter}`)} /> : undefined}
          />
        ) : (
          vm.list.map(({ r, bucket, pet }) => {
            const m = careCategoryMeta[r.category];
            const done = bucket === 'completed';
            return (
              <Pressable
                key={r.id}
                onPress={() => go(`/care/reminder?id=${r.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`${r.title}, ${pet?.name}, ${bucket}`}
                className={`mb-2.5 flex-row items-center rounded-2xl bg-white p-3 active:opacity-80 ${bucket === 'overdue' ? 'border-l-4 border-coral' : ''}`}
                style={shadow.soft}
              >
                <IconBubble icon={m.icon} accent={m.accent} size={44} />
                <View className="ml-3 flex-1">
                  <AppText variant="label" className={done ? 'line-through opacity-60' : ''} numberOfLines={1}>{r.title}</AppText>
                  <AppText variant="caption" numberOfLines={1}>{pet?.name} · {relativeDay(r.due)} {formatTime(r.due)}</AppText>
                  <View className="mt-1 flex-row">
                    <AppText variant="tiny" style={{ color: m.accent.fg }}>{m.label}</AppText>
                    {r.recurrence !== 'none' ? <AppText variant="tiny"> · {recurrenceLabel[r.recurrence]}</AppText> : null}
                  </View>
                </View>
                <Pressable
                  onPress={async () => {
                    const err = await (done ? vm.reopen(r.id) : vm.complete(r.id));
                    if (err) notify('Could not update reminder', err);
                  }}
                  hitSlop={8}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: done }}
                  accessibilityLabel={done ? `Mark ${r.title} not done` : `Mark ${r.title} done`}
                  className={`h-10 w-10 items-center justify-center rounded-full ${done ? 'bg-sage' : 'border-2 border-lavender-dark bg-white'}`}
                >
                  {done ? <Ionicons name="checkmark" size={20} color="#fff" /> : null}
                </Pressable>
              </Pressable>
            );
          })
        )}
      </View>
      <AppText variant="tiny" className="mt-2">
        Tick a recurring task and the next one is scheduled automatically.
      </AppText>

    </Screen>
  );
}
