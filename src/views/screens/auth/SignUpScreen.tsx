import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSignUpViewModel } from '@/viewmodels/authViewModels';
import { AppText } from '@/views/components/AppText';
import { FieldError, TextField } from '@/views/components/forms';
import { ServerError } from '@/views/components/ServerError';
import { Button, IconButton } from '@/views/components/ui';
import { colors, shadow } from '@/views/theme/tokens';
import { AuthHero } from './AuthHero';

const STRENGTH = [
  { label: '', color: colors.mist },
  { label: 'Weak', color: colors.coral },
  { label: 'Good', color: colors.peach },
  { label: 'Strong', color: colors.sage },
];

export default function SignUpScreen() {
  const vm = useSignUpViewModel();
  const [show, setShow] = useState(false);
  const v = vm.values;
  const e = vm.errors;
  const eye = (
    <Pressable onPress={() => setShow((s) => !s)} hitSlop={10} accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'}>
      <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.cocoa} />
    </Pressable>
  );
  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['bottom']}>
      <StatusBar style="light" />
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
          <SafeAreaView edges={['top']} style={{ backgroundColor: colors.grape }} />
          <View>
            <AuthHero compact title="Join PawPal" subtitle="Create an account to keep every pet’s care in one place." />
            <View className="absolute left-5 top-3">
              <IconButton icon="chevron-back" label="Back to sign in" onPress={() => (router.canGoBack() ? router.back() : router.replace('/sign-in'))} />
            </View>
          </View>
          <View className="mx-5 -mt-1 rounded-card bg-white p-5" style={shadow.card}>
            <TextField label="Full name" required value={v.name} onChangeText={(t) => vm.set('name', t)} error={e.name} placeholder="e.g. Nour Hassan" autoCapitalize="words" autoComplete="name" icon="person-outline" maxLength={40} />
            <TextField label="Email" required value={v.email} onChangeText={(t) => vm.set('email', t)} error={e.email} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" icon="mail-outline" />
            <TextField label="Password" required value={v.password} onChangeText={(t) => vm.set('password', t)} error={e.password} placeholder="At least 8 characters" secureTextEntry={!show} autoCapitalize="none" autoComplete="new-password" icon="lock-closed-outline" right={eye} />
            <View className="-mt-2 mb-4 flex-row items-center">
              {[1, 2, 3].map((i) => (
                <View key={i} className="mr-1.5 h-1.5 flex-1 rounded-full" style={{ backgroundColor: vm.strength >= i ? STRENGTH[vm.strength].color : colors.mist }} />
              ))}
              <AppText variant="tiny" className="ml-1 w-12 text-right">{STRENGTH[vm.strength].label}</AppText>
            </View>
            <TextField label="Confirm password" required value={v.confirm} onChangeText={(t) => vm.set('confirm', t)} error={e.confirm} placeholder="Repeat your password" secureTextEntry={!show} autoCapitalize="none" autoComplete="new-password" icon="lock-closed-outline" />
            <Pressable onPress={() => vm.set('agreed', !v.agreed)} accessibilityRole="checkbox" accessibilityState={{ checked: v.agreed }} accessibilityLabel="I agree to the terms and privacy notice" className="mb-1 flex-row items-center">
              <View className={`h-6 w-6 items-center justify-center rounded-md ${v.agreed ? 'bg-grape' : 'border-2 border-lavender-dark'}`}>
                {v.agreed ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
              </View>
              <AppText variant="body" className="ml-2.5 flex-1">I agree to the Terms and Privacy notice (sample)</AppText>
            </Pressable>
            <FieldError message={e.agreed} />
            <View className="mt-4">
              <ServerError message={vm.serverError} />
            </View>
            <Button title={vm.busy ? 'Creating account…' : 'Create account'} icon="paw" disabled={vm.busy} onPress={vm.signUp} />
            <View className="mt-4 flex-row items-center justify-center">
              <AppText variant="body">Already have an account? </AppText>
              <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/sign-in'))} hitSlop={8} accessibilityRole="link">
                <AppText variant="h3" style={{ color: colors.grapeDark }}>Sign in</AppText>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
