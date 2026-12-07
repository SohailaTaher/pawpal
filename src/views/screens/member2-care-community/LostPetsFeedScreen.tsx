import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, View } from 'react-native';
import { formatDate, formatShortDate, relativeDay } from '@/model/entities/dates';
import type { LostFoundReport, Species } from '@/model/entities/types';
import { useLostFoundViewModel } from '@/viewmodels/communityViewModels';
import { AppText } from '@/views/components/AppText';
import { go } from '@/views/components/cards';
import { notify } from '@/views/components/confirm';
import { SwitchRow } from '@/views/components/forms';
import { PetAvatar } from '@/views/components/PetIllustration';
import { Screen, TabTitle } from '@/views/components/Screen';
import { Button, Chip, EmptyState, SearchBar, SectionHeader } from '@/views/components/ui';
import { VideoList } from '@/views/components/CareVideos';
import { useLostPetTipsViewModel } from '@/viewmodels/videoViewModels';
import { speciesMeta } from '@/views/theme/meta';
import { reportPhotoOf } from '@/views/theme/petPhotos';
import { colors, shadow } from '@/views/theme/tokens';

function ReportBadge({ r }: { r: LostFoundReport }) {
  if (r.resolved) return <View className="rounded-pill bg-sage-light px-2.5 py-1"><AppText variant="tiny" style={{ color: colors.sageDark }}>REUNITED</AppText></View>;
  return (
    <View className="rounded-pill px-2.5 py-1" style={{ backgroundColor: r.type === 'lost' ? colors.coral : colors.sage }}>
      <AppText variant="tiny" style={{ color: colors.ink }}>{r.type === 'lost' ? 'LOST' : 'FOUND'}</AppText>
    </View>
  );
}

export default function LostPetsFeedScreen() {
  const vm = useLostFoundViewModel();
  const tips = useLostPetTipsViewModel(vm.filter === 'found' ? 'found' : 'lost', vm.species === 'all' ? undefined : vm.species);
  return (
    <Screen tabScreen>
      <TabTitle title="Lost & Found" subtitle="Help reunite pets in your area" right={<Button title="Report" icon="megaphone" compact onPress={() => go('/report/new')} />} />

      <View className="mt-3 flex-row justify-between">
        <View className="w-[48.5%] rounded-card bg-blush-light p-3.5">
          <AppText variant="display" style={{ color: colors.coralDark }}>{vm.counts.lost}</AppText>
          <AppText variant="label">pets missing</AppText>
        </View>
        <View className="w-[48.5%] rounded-card bg-sage-light p-3.5">
          <AppText variant="display" style={{ color: colors.sageDark }}>{vm.counts.found}</AppText>
          <AppText variant="label">found, waiting for owners</AppText>
        </View>
      </View>

      <View className="mt-4 flex-row rounded-2xl bg-lavender-light p-1">
        {(['all', 'lost', 'found'] as const).map((f) => (
          <Pressable key={f} onPress={() => vm.setFilter(f)} accessibilityRole="tab" accessibilityState={{ selected: vm.filter === f }} className={`h-10 flex-1 items-center justify-center rounded-xl ${vm.filter === f ? 'bg-white' : ''}`} style={vm.filter === f ? shadow.soft : undefined}>
            <AppText variant="label" style={{ color: vm.filter === f ? colors.grapeDark : colors.cocoa }}>{{ all: 'All', lost: 'Lost', found: 'Found' }[f]}</AppText>
          </Pressable>
        ))}
      </View>

      <View className="mt-3">
        <SearchBar value={vm.query} onChangeText={vm.setQuery} placeholder="Search area, colour, breed…" />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5 mt-3" contentContainerStyle={{ paddingHorizontal: 20 }}>
        <Chip label="All animals" selected={vm.species === 'all'} onPress={() => vm.setSpecies('all')} />
        {(Object.keys(speciesMeta) as Species[]).map((s) => (
          <Chip key={s} label={speciesMeta[s].plural} selected={vm.species === s} onPress={() => vm.setSpecies(s)} />
        ))}
      </ScrollView>
      <View className="mt-1 flex-row items-center">
        <Chip label={vm.locating ? 'Locating…' : 'Nearest first'} selected={vm.nearMe} onPress={vm.toggleNearMe} />
      </View>
      {vm.locationError ? (
        <View accessibilityRole="alert" className="mb-1">
          <AppText variant="caption" style={{ color: colors.coralDark }}>{vm.locationError.text}</AppText>
          {vm.locationError.openSettings ? <Button title="Open Settings" compact variant="ghost" onPress={vm.openSettings} /> : null}
        </View>
      ) : null}
      <SwitchRow label="Show reunited pets" value={vm.showResolved} onChange={vm.setShowResolved} />

      {vm.reports.length === 0 ? (
        <EmptyState icon="heart-outline" title="No reports match" message="Try clearing the search or filters." />
      ) : (
        vm.reports.map((r) => {
          const open = vm.expandedId === r.id;
          const lost = r.type === 'lost';
          const title = r.petName && r.petName !== 'Unknown' ? r.petName : `Unknown ${speciesMeta[r.species].label.toLowerCase()}`;
          return (
            <View key={r.id} className={`mb-3 rounded-card bg-white p-3 ${r.resolved ? 'opacity-70' : ''}`} style={shadow.card}>
              <Pressable
                onPress={() => vm.toggle(r.id)}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                accessibilityLabel={`${r.type} ${speciesMeta[r.species].label}, ${r.lastSeenArea}. ${open ? 'Collapse' : 'Show details'}`}
                className="flex-row active:opacity-90"
              >
                <PetAvatar species={r.species} fur={r.furHex} size={88} bg={lost ? colors.blushLight : colors.sageLight} radius={22} photo={reportPhotoOf(r)} />
                <View className="ml-3 flex-1">
                  <View className="flex-row items-center justify-between">
                    <AppText variant="h3" numberOfLines={1} className="flex-1 pr-2">{title}</AppText>
                    <ReportBadge r={r} />
                  </View>
                  <AppText variant="caption" numberOfLines={open ? undefined : 1}>{[r.breed, r.colour].filter(Boolean).join(' · ')}</AppText>
                  <View className="mt-1 flex-row items-center">
                    <Ionicons name="location" size={13} color={colors.coral} />
                    <AppText variant="caption" className="ml-1 flex-1" numberOfLines={open ? undefined : 1}>{r.lastSeenArea}</AppText>
                    {r.distance ? <AppText variant="tiny" className="ml-1" style={{ color: colors.grapeDark }}>{r.distance}</AppText> : null}
                  </View>
                  <View className="mt-1 flex-row items-center justify-between">
                    <AppText variant="tiny">{lost ? 'Last seen' : 'Found'} {relativeDay(r.seenDate).toLowerCase()} · {formatShortDate(r.seenDate)}</AppText>
                    <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.cocoa} />
                  </View>
                </View>
              </Pressable>
              {open ? (
                <View className="mt-3 border-t border-mist pt-3">
                  <AppText variant="tiny">DESCRIPTION</AppText>
                  <AppText variant="body" className="mt-1">{r.description}</AppText>
                  <View className="mt-3 flex-row items-center">
                    <View className="h-10 w-10 items-center justify-center rounded-2xl bg-lavender-light">
                      <AppText variant="h3" style={{ color: colors.grapeDark }}>{r.contactName[0]}</AppText>
                    </View>
                    <View className="ml-3 flex-1">
                      <AppText variant="label">{r.contactName}</AppText>
                      <AppText variant="caption">{r.contactPhone} · posted {formatDate(r.reportedAt)}</AppText>
                    </View>
                  </View>
                  <Button title="View full report" icon="document-text-outline" compact variant="secondary" className="mt-3" onPress={() => go(`/report/${r.id}`)} />
                  {!r.resolved ? (
                    <Button
                      title={lost ? 'I have seen this pet' : 'This is my pet'}
                      icon="call"
                      compact
                      className="mt-3"
                      onPress={() => notify('Contact', `Contact ${r.contactName} on ${r.contactPhone}.`)}
                    />
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })
      )}

      <SectionHeader title={vm.filter === 'found' ? 'Tips: you found a pet' : 'Tips to find a lost pet'} />
      <VideoList vm={tips} />
    </Screen>
  );
}
