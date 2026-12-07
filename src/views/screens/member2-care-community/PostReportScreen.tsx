import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import type { ReportType, Species } from '@/model/entities/types';
import { usePostReportViewModel } from '@/viewmodels/communityViewModels';
import { AppText } from '@/views/components/AppText';
import { notify } from '@/views/components/confirm';
import { PetAvatar } from '@/views/components/PetIllustration';
import { ChipSelect, ColourPicker, DateField, FormSection, TextField } from '@/views/components/forms';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { ServerError } from '@/views/components/ServerError';
import { Button } from '@/views/components/ui';
import { furPalette, speciesMeta } from '@/views/theme/meta';
import { colors, shadow } from '@/views/theme/tokens';

const SPECIES = (Object.keys(speciesMeta) as Species[]).map((s) => ({ value: s, label: speciesMeta[s].label }));
const TYPES: { value: ReportType; label: string }[] = [
  { value: 'lost', label: 'I lost my pet' },
  { value: 'found', label: 'I found a pet' },
];

export default function PostReportScreen() {
  const vm = usePostReportViewModel();
  const v = vm.values;
  const e = vm.errors;
  const lost = v.type === 'lost';

  const onPost = async () => {
    const res = await vm.post();
    if (!res) return;
    if (res.photoError) notify('Report posted', res.photoError);
    router.replace(`/report/${res.report.id}`);
  };

  return (
    <Screen
      header={<ScreenHeader title="Report a pet" />}
      footer={
        <>
          <ServerError message={vm.serverError} />
          <Button title={vm.busy ? 'Posting…' : 'Post report'} icon="megaphone" onPress={onPost} disabled={vm.busy} />
        </>
      }
    >
      <View className="flex-row rounded-2xl bg-lavender-light p-1">
        {TYPES.map((t) => {
          const selected = v.type === t.value;
          return (
            <Pressable
              key={t.value}
              onPress={() => vm.set('type', t.value)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              className={`h-11 flex-1 items-center justify-center rounded-xl ${selected ? 'bg-white' : ''}`}
              style={selected ? shadow.soft : undefined}
            >
              <AppText variant="label" style={{ color: selected ? colors.grapeDark : colors.cocoa }}>{t.label}</AppText>
            </Pressable>
          );
        })}
      </View>

      <View className={`mt-4 items-center rounded-card py-3 ${lost ? 'bg-blush-light' : 'bg-sage-light'}`}>
        {vm.photoUri ? (
          <View className="my-2">
            <PetAvatar species={v.species} fur={v.furHex} size={130} radius={36} photo={{ uri: vm.photoUri }} />
          </View>
        ) : (
          <View
            accessibilityLabel="No photo yet"
            className="my-2 h-[120px] w-[120px] items-center justify-center rounded-3xl border-2 border-dashed bg-white/60"
            style={{ borderColor: lost ? colors.coral : colors.sage }}
          >
            <Ionicons name="camera-outline" size={32} color={lost ? colors.coralDark : colors.sageDark} />
            <AppText variant="label" className="mt-1" style={{ color: lost ? colors.coralDark : colors.sageDark }}>Add photo</AppText>
          </View>
        )}
        <AppText variant="h2">{v.petName.trim() || (lost ? 'Your pet' : 'Found pet')}</AppText>
        <AppText variant="caption" className="mx-6 text-center">A clear photo helps people recognise the pet.</AppText>
        <View className="mt-3 flex-row flex-wrap justify-center">
          <Button title="Take photo" icon="camera" compact variant="secondary" className="mx-1" onPress={vm.takePhoto} disabled={vm.busy} />
          <Button title="Gallery" icon="images" compact variant="secondary" className="mx-1" onPress={vm.choosePhoto} disabled={vm.busy} />
          {vm.photoUri ? <Button title="Remove" icon="trash-outline" compact variant="ghost" className="mx-1" onPress={vm.removePhoto} disabled={vm.busy} /> : null}
        </View>
        {vm.photoMessage ? (
          <View accessibilityRole="alert" className="mx-4 mt-3 items-center">
            <AppText variant="caption" className="text-center" style={{ color: colors.coralDark }}>{vm.photoMessage.text}</AppText>
            {vm.photoMessage.openSettings ? <Button title="Open Settings" compact variant="ghost" onPress={vm.openSettings} /> : null}
          </View>
        ) : null}
      </View>

      {vm.hasErrors ? (
        <View className="mt-3 rounded-2xl bg-blush-light p-3">
          <AppText variant="label" style={{ color: colors.coralDark }}>
            Please fix the highlighted fields.
          </AppText>
        </View>
      ) : null}

      <View className="mt-4">
        <FormSection title="The pet">
          <TextField label="Pet's name" required={lost} value={v.petName} onChangeText={(t) => vm.set('petName', t)} error={e.petName} placeholder={lost ? 'e.g. Max' : 'Leave empty if unknown'} maxLength={20} icon="paw" />
          <ChipSelect label="Species" required options={SPECIES} value={v.species} onChange={(s) => vm.set('species', s)} />
          <TextField label="Breed" value={v.breed} onChangeText={(t) => vm.set('breed', t)} error={e.breed} placeholder="Optional, e.g. Beagle" />
          <ColourPicker colours={furPalette} value={v.furHex} onChange={(c) => vm.set('furHex', c)} />
          <TextField label="Colour / markings" required value={v.colour} onChangeText={(t) => vm.set('colour', t)} error={e.colour} placeholder="e.g. Brown with a white chest" />
          <TextField label="Description" required value={v.description} onChangeText={(t) => vm.set('description', t)} error={e.description} placeholder="Collar, behaviour, anything that helps people recognise the pet" multiline maxLength={300} />
        </FormSection>

        <FormSection title={lost ? 'Last seen' : 'Where you found it'}>
          <TextField label="Place" required value={v.lastSeenArea} onChangeText={(t) => vm.set('lastSeenArea', t)} error={e.lastSeenArea} placeholder="Street, landmark or area" icon="location-outline" />
          <View className="-mt-1 mb-3">
            {vm.hasCoords ? (
              <View className="flex-row items-center rounded-2xl bg-sage-light px-3 py-2.5">
                <Ionicons name="checkmark-circle" size={18} color={colors.sageDark} />
                <AppText variant="caption" className="ml-2 flex-1" style={{ color: colors.sageDark }}>
                  {vm.shareLocation ? 'Your location will be shown on the map (rounded to about 100 m).' : 'Location found. It will not be shared because "Share approximate location" is off in Settings.'}
                </AppText>
                <Button title="Remove" compact variant="ghost" onPress={vm.clearLocation} />
              </View>
            ) : (
              <Button
                title={vm.locating ? 'Finding your location…' : 'Use my current location'}
                icon="navigate"
                compact
                variant="secondary"
                onPress={vm.useMyLocation}
                disabled={vm.locating}
              />
            )}
            {vm.locationError ? (
              <View accessibilityRole="alert" className="mt-2">
                <AppText variant="caption" style={{ color: colors.coralDark }}>{vm.locationError.text}</AppText>
                {vm.locationError.openSettings ? <Button title="Open Settings" compact variant="ghost" onPress={vm.openSettings} /> : null}
              </View>
            ) : null}
          </View>
          <DateField label="Date" required value={v.seenDate} onChange={(d) => vm.set('seenDate', d)} error={e.seenDate} max={vm.today} />
        </FormSection>

        <FormSection title="Contact">
          <TextField label="Contact name" required value={v.contactName} onChangeText={(t) => vm.set('contactName', t)} error={e.contactName} icon="person-outline" />
          <TextField label="Phone" required value={v.contactPhone} onChangeText={(t) => vm.set('contactPhone', t)} error={e.contactPhone} placeholder="+20 100 000 0000" keyboardType="phone-pad" icon="call-outline" />
        </FormSection>
      </View>
    </Screen>
  );
}
