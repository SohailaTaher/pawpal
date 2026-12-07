import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { toISODate } from '@/model/entities/dates';
import type { Species } from '@/model/entities/types';
import { usePetFormViewModel } from '@/viewmodels/petsViewModels';
import { AppText } from '@/views/components/AppText';
import { notify } from '@/views/components/confirm';
import { ChipSelect, ColourPicker, DateField, FormSection, SwitchRow, TextField } from '@/views/components/forms';
import { PetAvatar } from '@/views/components/PetIllustration';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { ServerError } from '@/views/components/ServerError';
import { Button } from '@/views/components/ui';
import { furPalette, speciesMeta } from '@/views/theme/meta';
import { colors } from '@/views/theme/tokens';

const SPECIES = (Object.keys(speciesMeta) as Species[]).map((s) => ({ value: s, label: speciesMeta[s].label }));

export default function PetFormScreen({ id }: { id?: string }) {
  const vm = usePetFormViewModel(id);
  const v = vm.values;
  const e = vm.errors;

  const onSave = async () => {
    const res = await vm.save();
    if (!res) return;
    const { pet } = res;
    if (res.photoError) notify(`${pet.name} was saved`, res.photoError);
    if (vm.isEdit) router.back();
    else router.replace(`/pet/${pet.id}`);
  };

  return (
    <Screen
      header={<ScreenHeader title={vm.isEdit ? `Edit ${v.name || 'pet'}` : 'Add a pet'} />}
      footer={
        <>
          <ServerError message={vm.serverError} />
          <Button title={vm.busy ? 'Saving…' : vm.isEdit ? 'Save changes' : 'Add pet'} icon="checkmark" onPress={onSave} disabled={vm.busy} />
        </>
      }
    >
      <View className="mb-4 items-center rounded-card bg-lavender-light py-3">
        {vm.previewUri ? (
          <View className="mb-2">
            <PetAvatar species={v.species} fur={v.furHex} size={130} radius={36} photo={{ uri: vm.previewUri }} />
          </View>
        ) : (
          <View
            accessibilityLabel="No photo yet"
            className="my-2 h-[120px] w-[120px] items-center justify-center rounded-3xl border-2 border-dashed bg-white/60"
            style={{ borderColor: colors.grape }}
          >
            <Ionicons name="camera-outline" size={32} color={colors.grapeDark} />
            <AppText variant="label" className="mt-1" style={{ color: colors.grapeDark }}>Add photo</AppText>
          </View>
        )}
        <AppText variant="h2">{v.name || 'Your pet'}</AppText>
        <View className="mt-3 flex-row flex-wrap justify-center">
          <Button title="Take photo" icon="camera" compact variant="secondary" className="mx-1" onPress={vm.takePhoto} disabled={vm.busy} />
          <Button title="Gallery" icon="images" compact variant="secondary" className="mx-1" onPress={vm.choosePhoto} disabled={vm.busy} />
          {vm.hasPhoto ? <Button title="Remove" icon="trash-outline" compact variant="ghost" className="mx-1" onPress={vm.removePhoto} disabled={vm.busy} /> : null}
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
        <FormSection title="Basics">
          <TextField label="Name" required value={v.name} onChangeText={(t) => vm.set('name', t)} error={e.name} placeholder="e.g. Luna" maxLength={20} icon="paw" />
          <ChipSelect label="Species" required options={SPECIES} value={v.species} onChange={(s) => vm.set('species', s)} />
          <TextField label="Breed" required value={v.breed} onChangeText={(t) => vm.set('breed', t)} error={e.breed} placeholder="e.g. Persian, Mixed breed" />
          <ChipSelect
            label="Sex"
            required
            options={[
              { value: 'female', label: 'Female', icon: 'female' },
              { value: 'male', label: 'Male', icon: 'male' },
            ]}
            value={v.sex}
            onChange={(s) => vm.set('sex', s)}
          />
          <SwitchRow label="Neutered / spayed" value={v.neutered} onChange={(b) => vm.set('neutered', b)} />
        </FormSection>

        <FormSection title="Appearance & ID">
          <ColourPicker colours={furPalette} value={v.furHex} onChange={(c) => vm.set('furHex', c)} />
          <TextField label="Colour / markings" required value={v.colour} onChangeText={(t) => vm.set('colour', t)} error={e.colour} placeholder="e.g. Black with white paws" />
          <TextField label="Microchip number" value={v.microchip} onChangeText={(t) => vm.set('microchip', t)} error={e.microchip} placeholder="Optional, 9–15 digits" keyboardType="number-pad" icon="hardware-chip-outline" />
        </FormSection>

        <FormSection title="Age & weight">
          <DateField label="Date of birth" required value={v.birthDate} onChange={(d) => vm.set('birthDate', d)} error={e.birthDate} max={vm.today} />
          <TextField label="Current weight" required value={v.weight} onChangeText={(t) => vm.set('weight', t)} error={e.weight} placeholder="e.g. 4.2" keyboardType="decimal-pad" suffix={vm.unit} />
        </FormSection>

        <FormSection title="Health & care notes">
          <TextField label="Allergies" value={v.allergies} onChangeText={(t) => vm.set('allergies', t)} placeholder="Separate with commas, e.g. Chicken, Pollen" />
          <TextField label="Health notes" value={v.healthNotes} onChangeText={(t) => vm.set('healthNotes', t)} placeholder="Existing conditions or things your vet told you" multiline maxLength={300} />
          <TextField label="Daily care instructions" value={v.careInstructions} onChangeText={(t) => vm.set('careInstructions', t)} placeholder="Feeding amounts, walk routine…" multiline maxLength={300} />
        </FormSection>
        <AppText variant="tiny" className="text-center">
          Fields marked * are required. Today is {toISODate(new Date())}.
        </AppText>
      </View>
    </Screen>
  );
}
