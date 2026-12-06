/** Red message box for errors returned by the server (wrong password, no internet…). */
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { colors } from '../theme/tokens';
import { AppText } from './AppText';

export function ServerError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <View accessibilityRole="alert" className="mb-3 flex-row items-start rounded-2xl bg-blush-light px-3 py-2.5">
      <Ionicons name="alert-circle" size={18} color={colors.coralDark} style={{ marginTop: 1 }} />
      <AppText variant="caption" className="ml-2 flex-1" style={{ color: colors.coralDark }}>
        {message}
      </AppText>
    </View>
  );
}
