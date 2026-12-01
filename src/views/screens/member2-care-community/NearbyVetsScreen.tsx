import { View } from 'react-native';
import type { VetFilter } from '@/viewmodels/vetsViewModels';
import { useNearbyVetsViewModel } from '@/viewmodels/vetsViewModels';
import { AppText } from '@/views/components/AppText';
import { go, ServiceCard } from '@/views/components/cards';
import { notify } from '@/views/components/confirm';
import { IllustratedMap } from '@/views/components/IllustratedMap';
import { Screen, TabTitle } from '@/views/components/Screen';
import { Button, Card, Chip, IconBubble, SectionHeader } from '@/views/components/ui';
import { serviceCategoryMeta } from '@/views/theme/meta';

const FILTERS: { key: VetFilter; label: string }[] = [
  { key: 'all', label: 'All vets' },
  { key: 'vet', label: 'Clinics' },
  { key: 'emergency', label: 'Emergency' },
];

export default function NearbyVetsScreen({ focusId }: { focusId?: string }) {
  const vm = useNearbyVetsViewModel(focusId);
  const s = vm.selected;
  return (
    <Screen tabScreen>
      <TabTitle title="Nearby Vets" subtitle={`Around ${vm.city} · sample area`} right={<Button title="Explore" icon="compass" compact variant="secondary" onPress={() => go('/explore')} />} />
      <View className="mt-3 flex-row flex-wrap">
        {FILTERS.map((f) => (
          <Chip key={f.key} label={f.label} selected={vm.filter === f.key} onPress={() => vm.setFilter(f.key)} icon={f.key === 'emergency' ? 'pulse' : f.key === 'vet' ? 'medkit' : undefined} />
        ))}
      </View>
      <View className="mb-3">
      </View>

      <IllustratedMap places={vm.vets} selectedId={s?.id} onSelect={vm.setSelectedId} />

      {s ? (
        <Card className="mt-4">
          <View className="flex-row items-center">
            <IconBubble icon={serviceCategoryMeta[s.category].icon} accent={serviceCategoryMeta[s.category].accent} size={48} />
            <View className="ml-3 flex-1">
              <AppText variant="h3" numberOfLines={1}>{s.name}</AppText>
              <AppText variant="caption">{serviceCategoryMeta[s.category].label} · {s.sampleDistanceKm} km (sample)</AppText>
              <AppText variant="caption">{s.hours}</AppText>
            </View>
          </View>
          <View className="mt-3 flex-row justify-between">
            <Button title="Details" compact variant="secondary" className="w-[48.5%]" onPress={() => go(`/vet/${s.id}`)} />
            <Button title="Call" compact variant="outline" icon="call" className="w-[48.5%]" onPress={() => notify(s.name, s.phone)} />
          </View>
        </Card>
      ) : null}

      <SectionHeader title={`Vets near you (${vm.vets.length})`} />
      {vm.vets.map((v) => (
        <ServiceCard key={v.id} service={v} />
      ))}
      <AppText variant="tiny">* All clinics, phone numbers and distances are sample data for the prototype.</AppText>
    </Screen>
  );
}
