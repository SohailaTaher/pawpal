import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { monthLabel } from '@/model/entities/dates';
import { formatWeight } from '@/model/entities/rules';
import type { WeightEntry, WeightUnit } from '@/model/entities/types';
import { colors } from '../theme/tokens';
import { AppText } from './AppText';

export function WeightChart({ entries, unit, height = 120 }: { entries: WeightEntry[]; unit: WeightUnit; height?: number }) {
  const W = 300;
  const H = height;
  if (entries.length < 2) {
    return (
      <AppText variant="caption" className="py-4 text-center">
        Add at least two weigh-ins to see a trend.
      </AppText>
    );
  }
  const values = entries.map((e) => e.kg);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min || 1) * 0.25;
  const x = (i: number) => 12 + (i * (W - 24)) / (entries.length - 1);
  const y = (v: number) => 12 + (1 - (v - (min - pad)) / (max - min + 2 * pad)) * (H - 24);
  const line = entries.map((e, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(e.kg).toFixed(1)}`).join(' ');
  const area = `${line} L${x(entries.length - 1)} ${H} L${x(0)} ${H} Z`;

  return (
    <View accessibilityLabel={`Weight trend from ${formatWeight(entries[0].kg, unit)} to ${formatWeight(entries.at(-1)!.kg, unit)}`}>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="wfill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.lilac} stopOpacity={0.45} />
            <Stop offset="1" stopColor={colors.lilac} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={area} fill="url(#wfill)" />
        <Path d={line} stroke={colors.grape} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        {entries.map((e, i) => (
          <Circle key={e.id} cx={x(i)} cy={y(e.kg)} r={i === entries.length - 1 ? 6 : 4} fill={i === entries.length - 1 ? colors.coral : '#fff'} stroke={colors.grape} strokeWidth={2} />
        ))}
      </Svg>
      <View className="mt-1 flex-row justify-between px-1">
        {entries.map((e) => (
          <AppText key={e.id} variant="tiny">
            {monthLabel(e.date)}
          </AppText>
        ))}
      </View>
    </View>
  );
}
