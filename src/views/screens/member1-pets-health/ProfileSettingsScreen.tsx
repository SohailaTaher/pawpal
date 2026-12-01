import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import { REMINDER_LEAD_OPTIONS, useProfileViewModel } from '@/viewmodels/profileViewModels';
import { AppText } from '@/views/components/AppText';
import { go } from '@/views/components/cards';
import { confirmAction, notify } from '@/views/components/confirm';
import { ChipSelect, FormSection, SwitchRow, TextField } from '@/views/components/forms';
import { Screen, ScreenHeader } from '@/views/components/Screen';
import { Button, Card, SectionHeader } from '@/views/components/ui';
import { colors, gradients } from '@/views/theme/tokens';

const leadLabel = (m: number) => (m === 0 ? 'At due time' : m < 60 ? `${m} min before` : `${m / 60} hr before`);

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View className="flex-1 items-center">
      <AppText variant="h1" style={{ color: '#fff' }}>{value}</AppText>
      <AppText variant="tiny" style={{ color: '#fff' }}>{label}</AppText>
    </View>
  );
}

export default function ProfileSettingsScreen() {
  const vm = useProfileViewModel();
  const v = vm.values;
  const e = vm.errors;

  const onSave = () => {
    if (vm.save()) notify('Profile saved', 'Your details have been updated.');
  };

  return (
    <Screen header={<ScreenHeader title="Profile & Settings" />}>
      <LinearGradient colors={gradients.dream} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 26, padding: 18 }}>
        <View className="flex-row items-center">
          <View className="h-16 w-16 items-center justify-center rounded-[22px] bg-white/25">
            <AppText variant="display" style={{ color: '#fff' }}>{(vm.owner.name[0] ?? '?').toUpperCase()}</AppText>
          </View>
          <View className="ml-3 flex-1">
            <AppText variant="h2" style={{ color: '#fff' }} numberOfLines={1}>{vm.owner.name}</AppText>
            <AppText variant="caption" style={{ color: colors.lavender }} numberOfLines={1}>{vm.owner.email}</AppText>
            <AppText variant="caption" style={{ color: colors.lavender }} numberOfLines={1}>{vm.owner.city}</AppText>
          </View>
        </View>
        <View className="mt-4 flex-row rounded-2xl bg-white/15 py-3">
          <Stat value={vm.stats.pets} label="PETS" />
          <Stat value={vm.stats.reminders} label="OPEN TASKS" />
          <Stat value={vm.stats.reports} label="MY REPORTS" />
        </View>
      </LinearGradient>

      <SectionHeader title="Your details" />
      <FormSection>
        <TextField label="Full name" required value={v.name} onChangeText={(t) => vm.set('name', t)} error={e.name} icon="person-outline" maxLength={40} autoComplete="name" autoCapitalize="words" />
        <TextField label="Email" required value={v.email} onChangeText={(t) => vm.set('email', t)} error={e.email} icon="mail-outline" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <TextField label="Phone" required value={v.phone} onChangeText={(t) => vm.set('phone', t)} error={e.phone} icon="call-outline" keyboardType="phone-pad" placeholder="+20 100 000 0000" />
        <TextField label="City / area" required value={v.city} onChangeText={(t) => vm.set('city', t)} error={e.city} icon="location-outline" maxLength={60} />
        <Button title="Save details" icon="checkmark" onPress={onSave} disabled={!vm.dirty} />
        {vm.dirty ? <Button title="Discard changes" variant="ghost" compact className="mt-1" onPress={vm.reset} /> : null}
      </FormSection>

      <SectionHeader title="Preferences" />
      <FormSection>
        <ChipSelect<'kg' | 'lb'>
          label="Weight unit"
          options={[
            { value: 'kg', label: 'Kilograms (kg)' },
            { value: 'lb', label: 'Pounds (lb)' },
          ]}
          value={vm.prefs.weightUnit}
          onChange={(u) => vm.setPreference('weightUnit', u)}
        />
        <ChipSelect<string>
          label="Remind me"
          options={REMINDER_LEAD_OPTIONS.map((m) => ({ value: String(m), label: leadLabel(m) }))}
          value={String(vm.prefs.reminderLeadMinutes)}
          onChange={(m) => vm.setPreference('reminderLeadMinutes', Number(m))}
        />
        <SwitchRow icon="sunny-outline" label="Daily summary" description="A morning overview of today's care" value={vm.prefs.dailySummary} onChange={(b) => vm.setPreference('dailySummary', b)} />
      </FormSection>

      <SectionHeader title="Privacy" />
      <FormSection>
        <SwitchRow icon="call-outline" label="Show my phone on reports" description="Lets people contact you about lost & found posts" value={vm.prefs.showPhoneOnReports} onChange={(b) => vm.setPreference('showPhoneOnReports', b)} />
        <SwitchRow icon="navigate-outline" label="Share approximate location" description="Used to sort nearby vets and services" value={vm.prefs.shareApproxLocation} onChange={(b) => vm.setPreference('shareApproxLocation', b)} />
      </FormSection>

      <SectionHeader title="More" />
      <Card className="p-2">
        <Button title="Home dashboard" variant="ghost" icon="grid-outline" onPress={() => go('/home')} />
        <Button title="Health Centre" variant="ghost" icon="fitness-outline" onPress={() => go('/health/centre')} />
      </Card>

      <Button
        title="Sign out"
        variant="danger"
        icon="log-out-outline"
        className="mt-6"
        onPress={() => confirmAction('Sign out?', `Signed in as ${vm.owner.email}`, vm.signOut, 'Sign out')}
      />
      <AppText variant="tiny" className="mt-3 text-center">PawPal stores your data on this device only (prototype).</AppText>
    </Screen>
  );
}
