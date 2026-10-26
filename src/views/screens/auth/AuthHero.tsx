import { LinearGradient } from 'expo-linear-gradient';
import { Image, View } from 'react-native';
import { AppText } from '@/views/components/AppText';
import { PawPrint, PetAvatar } from '@/views/components/PetIllustration';
import { petPhotos } from '@/views/theme/petPhotos';
import { colors, gradients } from '@/views/theme/tokens';

const logo = require('../../../../assets/icon.png');

export function AuthHero({ title, subtitle, compact }: { title: string; subtitle: string; compact?: boolean }) {
  return (
    <LinearGradient colors={gradients.dream} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderBottomLeftRadius: 36, borderBottomRightRadius: 36, paddingTop: compact ? 72 : 28, paddingBottom: 116, alignItems: 'center', overflow: 'hidden' }}>
      <View className="absolute left-6 top-8"><PawPrint size={38} /></View>
      <View className="absolute right-8 top-20"><PawPrint size={26} /></View>
      <View className="absolute bottom-8 right-6"><PawPrint size={22} /></View>
      {!compact ? <Image source={logo} style={{ width: 76, height: 76, borderRadius: 22, borderWidth: 3, borderColor: 'rgba(255,255,255,0.6)' }} accessibilityLabel="PawPal logo" /> : null}
      <AppText variant="display" className="mt-3" style={{ color: '#fff' }}>{title}</AppText>
      <AppText variant="body" className="mt-1 px-8 text-center" style={{ color: colors.lavenderLight }}>{subtitle}</AppText>
      <View className="absolute bottom-3 flex-row items-end">
        {([['cat', 'pet-milo', 64], ['dog', 'pet-bella', 80], ['rabbit', 'pet-coco', 64]] as const).map(([species, id, size]) => (
          <View key={id} className="mx-1.5" style={{ borderRadius: size, borderWidth: 3, borderColor: '#fff' }}>
            <PetAvatar species={species} fur="#E2A85F" size={size} radius={size / 2} photo={petPhotos[id]} />
          </View>
        ))}
      </View>
    </LinearGradient>
  );
}
