import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSignInViewModel } from '@/viewmodels/authViewModels';
import { AppText } from '@/views/components/AppText';
import { TextField } from '@/views/components/forms';
import { ServerError } from '@/views/components/ServerError';
import { Button } from '@/views/components/ui';
import { colors, shadow } from '@/views/theme/tokens';
import { AuthHero } from './AuthHero';

export default function SignInScreen() {
  const vm = useSignInViewModel();
  const [show, setShow] = useState(false);
  const v = vm.values;
  const e = vm.errors;
  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['bottom']}>
      <StatusBar style="light" />
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
          <SafeAreaView edges={['top']} style={{ backgroundColor: colors.grape }} />
          <AuthHero title="Welcome back!" subtitle="Sign in to see how your pets are doing today." />
          <View className="mx-5 -mt-1 rounded-card bg-white p-5" style={shadow.card}>
            <TextField label="Email" required value={v.email} onChangeText={(t) => vm.set('email', t)} error={e.email} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" icon="mail-outline" />
            <TextField
              label="Password"
              required
              value={v.password}
              onChangeText={(t) => vm.set('password', t)}
              error={e.password}
              placeholder="Your password"
              secureTextEntry={!show}
              autoCapitalize="none"
              autoComplete="password"
              icon="lock-closed-outline"
              right={
                <Pressable onPress={() => setShow((s) => !s)} hitSlop={10} accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'}>
                  <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.cocoa} />
                </Pressable>
              }
            />
            <View className="h-2" />
            <ServerError message={vm.serverError} />
            <Button title={vm.busy ? 'Signing in…' : 'Sign in'} icon="log-in-outline" disabled={vm.busy} onPress={vm.signIn} />
            <View className="mt-4 flex-row items-center justify-center">
              <AppText variant="body">New to PawPal? </AppText>
              <Pressable onPress={() => router.push('/sign-up')} hitSlop={8} accessibilityRole="link">
                <AppText variant="h3" style={{ color: colors.grapeDark }}>Create an account</AppText>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
