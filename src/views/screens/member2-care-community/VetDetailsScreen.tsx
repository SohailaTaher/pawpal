import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { useVetDetailsViewModel } from '@/viewmodels/vetsViewModels';
import { AppText } from '@/views/components/AppText';
import { go } from '@/views/components/cards';
import { notify } from '@/views/components/confirm';
import { PawPrint } from '@/views/components/PetIllustration';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { Button, Card, EmptyState, SampleNotice, SectionHeader } from '@/views/components/ui';
import { serviceCategoryMeta, type IconName } from '@/views/theme/meta';
import { colors } from '@/views/theme/tokens';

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

export default function VetDetailsScreen({ id }: { id: string }) {
  const { vet } = useVetDetailsViewModel(id);
  if (!vet) {
    return (
      <Screen header={<ScreenHeader title="Vet" />}>
        <EmptyState icon="medkit" title="Clinic not found" message="It may have been removed." />
      </Screen>
    );
  }
  const meta = serviceCategoryMeta[vet.category];

  return (
    <Screen header={<ScreenHeader title="Vet details" subtitle={meta.label} />}>
      <View className="items-center overflow-hidden rounded-[28px] py-7" style={{ backgroundColor: meta.accent.bg }}>
        <View className="absolute left-4 top-4"><PawPrint size={36} color={meta.accent.fg} opacity={0.15} /></View>
        <View className="absolute bottom-3 right-6"><PawPrint size={48} color={meta.accent.fg} opacity={0.12} /></View>
        <View className="h-20 w-20 items-center justify-center rounded-[28px] bg-white">
          <Ionicons name={meta.icon} size={38} color={meta.accent.fg} />
        </View>
        <AppText variant="h1" className="mt-3 px-6 text-center">{vet.name}</AppText>
        <AppText variant="caption">{meta.label} · {vet.area}</AppText>
        <View className="mt-2 rounded-pill bg-white px-3 py-1">
          <AppText variant="tiny">{vet.sampleDistanceKm} km away (sample value)</AppText>
        </View>
      </View>

      <View className="mt-4 flex-row justify-between">
        <Button title="Call" variant="secondary" icon="call" className="w-[48.5%]" compact onPress={() => notify(vet.name, vet.phone)} />
        <Button title="Show on map" variant="secondary" icon="map" className="w-[48.5%]" compact onPress={() => go(`/vets?id=${vet.id}`)} />
      </View>

      <Button title="Book appointment" icon="calendar" className="mt-3" onPress={() => go(`/care/appointment?serviceId=${vet.id}`)} />

      <Card className="mt-4">
        <InfoRow icon="location-outline" label="ADDRESS" value={vet.address} />
        <InfoRow icon="time-outline" label="OPENING HOURS" value={vet.hours} />
        <InfoRow icon="call-outline" label="PHONE" value={`${vet.phone} (sample)`} />
      </Card>

      <SectionHeader title="Services offered" />
      <View className="flex-row flex-wrap">
        {vet.offers.map((o) => (
          <View key={o} className="mb-2 mr-2 flex-row items-center rounded-pill bg-white px-3 py-2">
            <Ionicons name="checkmark-circle" size={15} color={colors.sageDark} />
            <AppText variant="label" className="ml-1.5">{o}</AppText>
          </View>
        ))}
      </View>

      <SectionHeader title="About" />
      <AppText variant="body">{vet.about}</AppText>

      <View className="mt-5">
        <SampleNotice text="Sample listing created for the prototype. It is not a real clinic and opening hours are not live." />
      </View>
    </Screen>
  );
}
