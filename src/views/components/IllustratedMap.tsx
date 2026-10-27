import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { Service } from '@/model/entities/types';
import { serviceCategoryMeta } from '../theme/meta';
import { colors, shadow } from '../theme/tokens';
import { AppText } from './AppText';

const W = 350;
const H = 330;

export function IllustratedMap({ places, selectedId, onSelect }: { places: Service[]; selectedId?: string; onSelect: (id: string) => void }) {
  return (
    <View className="overflow-hidden rounded-[28px]" style={[{ aspectRatio: W / H, backgroundColor: '#F4EFE6' }, shadow.card]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
        <Path d="M-10 220 C 60 190, 120 270, 190 240 S 300 200, 370 230 L 370 270 C 300 240, 240 290, 180 280 S 60 230, -10 260 Z" fill="#CFE3F2" />
        <Rect x={40} y={50} width={90} height={62} rx={26} fill={colors.sageLight} />
        <Rect x={230} y={262} width={100} height={52} rx={22} fill={colors.sageLight} />
        <Circle cx={270} cy={80} r={28} fill={colors.sageLight} />
        <Path d="M0 150 L350 132" stroke="#fff" strokeWidth={14} />
        <Path d="M175 0 L188 330" stroke="#fff" strokeWidth={14} />
        <Path d="M0 54 L350 88 M60 0 L40 330 M300 0 L320 330" stroke="#fff" strokeWidth={7} />
        <Path d="M0 300 L350 282" stroke="#fff" strokeWidth={7} />
        <Circle cx={182} cy={142} r={32} fill={colors.lilac} opacity={0.18} />
        <Circle cx={182} cy={142} r={10} fill={colors.grape} stroke="#fff" strokeWidth={4} />
      </Svg>
      {places.map((s) => {
        const meta = serviceCategoryMeta[s.category];
        const sel = s.id === selectedId;
        return (
          <Pressable
            key={s.id}
            onPress={() => onSelect(s.id)}
            accessibilityRole="button"
            accessibilityLabel={`${s.name} pin`}
            style={{ position: 'absolute', left: `${s.mapX * 100}%`, top: `${s.mapY * 100}%`, transform: [{ translateX: -20 }, { translateY: -44 }] }}
          >
            <View className="items-center">
              <View className="h-10 w-10 items-center justify-center rounded-full border-[3px] border-white" style={[{ backgroundColor: sel ? colors.coral : meta.accent.fg }, shadow.raised]}>
                <Ionicons name={meta.icon} size={18} color="#fff" />
              </View>
              <View style={{ width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 9, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#fff', marginTop: -2 }} />
            </View>
          </Pressable>
        );
      })}
      <View className="absolute bottom-3 left-3 flex-row items-center rounded-pill bg-white/95 px-3 py-1.5">
        <View className="mr-1.5 h-3 w-3 rounded-full border-2 border-white bg-grape" />
        <AppText variant="tiny">You (sample position)</AppText>
      </View>
    </View>
  );
}
