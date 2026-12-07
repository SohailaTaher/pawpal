import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { formatDate, formatShortDate, relativeDay } from '@/model/entities/dates';
import type { LostFoundReport } from '@/model/entities/types';
import { useReportDetailsViewModel } from '@/viewmodels/communityViewModels';
import { AppText } from '@/views/components/AppText';
import { go } from '@/views/components/cards';
import { confirmAction, notify } from '@/views/components/confirm';
import { PawPrint, PetAvatar } from '@/views/components/PetIllustration';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { Button, Card, EmptyState, SampleNotice, SectionHeader } from '@/views/components/ui';
import { speciesMeta, type IconName } from '@/views/theme/meta';
import { reportPhotoOf } from '@/views/theme/petPhotos';
import { colors, shadow } from '@/views/theme/tokens';

const reportTitle = (r: LostFoundReport) => (r.petName && r.petName !== 'Unknown' ? r.petName : `Unknown ${speciesMeta[r.species].label.toLowerCase()}`);

function InfoRow({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View className="flex-row items-start py-2.5">
      <View className="mr-3 h-9 w-9 items-center justify-center rounded-xl bg-lavender-light">
        <Ionicons name={icon} size={17} color={colors.grape} />
      </View>
      <View className="flex-1">
        <AppText variant="tiny">{label}</AppText>
        <AppText variant="body">{value}</AppText>
      </View>
    </View>
  );
}

export default function ReportDetailsScreen({ id }: { id: string }) {
  const vm = useReportDetailsViewModel(id);

  if (!vm.report) {
    return (
      <Screen header={<ScreenHeader title="Report" />}>
        <EmptyState icon="megaphone-outline" title="Report not found" message="It may have been removed by the person who posted it." action={<Button title="Back to Lost & Found" onPress={() => router.replace('/lost-found')} />} />
      </Screen>
    );
  }

  const r = vm.report;
  const lost = r.type === 'lost';
  const tint = lost ? colors.blushLight : colors.sageLight;
  const accent = lost ? colors.coralDark : colors.sageDark;

  return (
    <Screen header={<ScreenHeader title={lost ? 'Lost pet' : 'Found pet'} subtitle={r.isMine ? 'Your report' : `Posted ${formatDate(r.reportedAt)}`} />}>
      <View className="items-center overflow-hidden rounded-[28px] py-6" style={{ backgroundColor: tint }}>
        <View className="absolute left-4 top-4"><PawPrint size={36} color={accent} opacity={0.15} /></View>
        <View className="absolute bottom-3 right-6"><PawPrint size={48} color={accent} opacity={0.12} /></View>
        <View style={[{ borderRadius: 34, borderWidth: 4, borderColor: '#fff' }, shadow.card]}>
          <PetAvatar species={r.species} fur={r.furHex} size={150} radius={30} bg="#fff" photo={reportPhotoOf(r)} />
        </View>
        <View className="mt-3 rounded-pill px-3 py-1" style={{ backgroundColor: r.resolved ? colors.sage : lost ? colors.coral : colors.sage }}>
          <AppText variant="tiny" style={{ color: colors.ink }}>{r.resolved ? 'REUNITED' : lost ? 'LOST' : 'FOUND'}</AppText>
        </View>
        <AppText variant="h1" className="mt-2 px-6 text-center">{reportTitle(r)}</AppText>
        <AppText variant="caption">{[speciesMeta[r.species].label, r.breed].filter(Boolean).join(' · ')}</AppText>
      </View>

      {r.resolved ? (
        <View className="mt-4 flex-row items-center rounded-2xl bg-sage-light p-3">
          <Ionicons name="heart" size={18} color={colors.sageDark} />
          <AppText variant="label" className="ml-2 flex-1" style={{ color: colors.sageDark }}>This pet is back home. Thank you for helping!</AppText>
        </View>
      ) : null}

      <Card className="mt-4">
        <InfoRow icon="location-outline" label={lost ? 'LAST SEEN' : 'FOUND AT'} value={r.lastSeenArea} />
        {vm.hasLocation ? (
          <Button
            title="Open in Maps"
            icon="map-outline"
            compact
            variant="secondary"
            className="mb-2"
            onPress={async () => {
              const err = await vm.openInMaps();
              if (err) notify('Could not open Maps', err);
            }}
          />
        ) : null}
        <InfoRow icon="calendar-outline" label="DATE" value={`${formatShortDate(r.seenDate)} · ${relativeDay(r.seenDate).toLowerCase()}`} />
        <InfoRow icon="color-palette-outline" label="COLOUR & MARKINGS" value={r.colour} />
      </Card>

      <SectionHeader title="Description" />
      <AppText variant="body">{r.description}</AppText>

      <SectionHeader title="Contact" />
      <Card className="flex-row items-center">
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-lavender-light">
          <AppText variant="h2" style={{ color: colors.grapeDark }}>{r.contactName[0]}</AppText>
        </View>
        <View className="ml-3 flex-1">
          <AppText variant="label">{r.contactName}{r.isMine ? ' (you)' : ''}</AppText>
          <AppText variant="caption">{vm.showPhone ? r.contactPhone : 'Phone hidden (privacy setting)'}</AppText>
        </View>
      </Card>

      {r.isMine ? (
        <View className="mt-4">
          <Button
            title={r.resolved ? 'Reopen report' : lost ? 'My pet is home' : 'Owner found'}
            icon={r.resolved ? 'refresh' : 'heart'}
            variant={r.resolved ? 'secondary' : 'primary'}
            onPress={async () => {
              const err = await vm.setResolved(!r.resolved);
              if (err) notify('Could not update report', err);
            }}
          />
          <Button
            title="Delete report"
            icon="trash-outline"
            variant="danger"
            className="mt-2"
            onPress={() =>
              confirmAction('Delete this report?', 'It will be removed from the Lost & Found feed.', async () => {
                const err = await vm.remove();
                if (err) notify('Could not delete', err);
                else if (router.canGoBack()) router.back();
                else router.replace('/lost-found');
              })
            }
          />
        </View>
      ) : !r.resolved ? (
        <Button
          title={lost ? 'I have seen this pet' : 'This is my pet'}
          icon="call"
          className="mt-4"
          onPress={() => notify('Contact', `Contact ${r.contactName} on ${r.contactPhone}.`)}
        />
      ) : null}

      <SectionHeader title={lost ? 'Similar found reports' : 'Similar lost reports'} />
      {vm.matches.length === 0 ? (
        <EmptyState icon="search-outline" title="No similar reports" message={`No open ${lost ? 'found' : 'lost'} ${speciesMeta[r.species].plural.toLowerCase()} right now.`} />
      ) : (
        vm.matches.map((m) => (
          <Pressable key={m.id} onPress={() => router.push(`/report/${m.id}`)} accessibilityRole="button" accessibilityLabel={`${reportTitle(m)}, ${m.lastSeenArea}`} className="mb-2.5 flex-row items-center rounded-2xl bg-white p-3 active:opacity-80" style={shadow.soft}>
            <PetAvatar species={m.species} fur={m.furHex} size={52} radius={16} bg={m.type === 'lost' ? colors.blushLight : colors.sageLight} photo={reportPhotoOf(m)} />
            <View className="ml-3 flex-1">
              <AppText variant="label" numberOfLines={1}>{reportTitle(m)}</AppText>
              <AppText variant="caption" numberOfLines={1}>{m.colour} · {m.lastSeenArea}</AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.cocoa} />
          </Pressable>
        ))
      )}

      <View className="mt-4">
        <SampleNotice text="Meet in a public place and ask for proof of ownership before handing over a pet." />
      </View>
      <Button title="Post a report" variant="ghost" icon="megaphone-outline" className="mt-2" onPress={() => go('/report/new')} />
    </Screen>
  );
}
