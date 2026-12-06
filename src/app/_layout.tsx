import '../../global.css';
import {
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useSession } from '@/viewmodels/authViewModels';
import { colors } from '@/views/theme/tokens';

export default function RootLayout() {
  const [loaded, error] = useFonts({ Nunito_500Medium, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  const { signedIn, loading } = useSession();

  if ((!loaded && !error) || loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream }}>
        <ActivityIndicator color={colors.grape} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.cream }, animation: 'slide_from_right' }}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="pet/[id]" />
          <Stack.Screen name="pet/form" />
          <Stack.Screen name="health/vaccinations" />
          <Stack.Screen name="health/visits" />
          <Stack.Screen name="vet/[id]" />
          <Stack.Screen name="report/new" />

          <Stack.Screen name="home" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="health/centre" />
          <Stack.Screen name="health/medications" />
          <Stack.Screen name="health/record" />
          <Stack.Screen name="care/reminder" />
          <Stack.Screen name="care/appointment" />
          <Stack.Screen name="explore/index" />
          <Stack.Screen name="explore/shop" />
          <Stack.Screen name="report/[id]" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="sign-in" />
          <Stack.Screen name="sign-up" />
        </Stack.Protected>
      </Stack>
    </SafeAreaProvider>
  );
}
