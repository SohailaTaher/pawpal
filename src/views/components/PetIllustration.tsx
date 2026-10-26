import { Image, type ImageSourcePropType, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { Species } from '@/model/entities/types';
import { colors, shade } from '../theme/tokens';

const INK = colors.ink;
const PINK = '#F29BB3';

function Eyes({ y = 64, dx = 14 }: { y?: number; dx?: number }) {
  return (
    <G>
      <Ellipse cx={60 - dx} cy={y} rx={5.2} ry={5.8} fill={INK} />
      <Ellipse cx={60 + dx} cy={y} rx={5.2} ry={5.8} fill={INK} />
      <Circle cx={60 - dx + 1.8} cy={y - 2} r={1.8} fill="#fff" />
      <Circle cx={60 + dx + 1.8} cy={y - 2} r={1.8} fill="#fff" />
    </G>
  );
}

function Cheeks({ y = 76, dx = 22 }: { y?: number; dx?: number }) {
  return (
    <G opacity={0.55}>
      <Ellipse cx={60 - dx} cy={y} rx={6} ry={3.6} fill={PINK} />
      <Ellipse cx={60 + dx} cy={y} rx={6} ry={3.6} fill={PINK} />
    </G>
  );
}

function Cat({ fur }: { fur: string }) {
  const dark = shade(fur, -0.18);
  const light = shade(fur, 0.55);
  return (
    <G>
      <Path d="M24 58 L30 16 L56 40 Z" fill={dark} />
      <Path d="M96 58 L90 16 L64 40 Z" fill={dark} />
      <Path d="M31 46 L34 26 L47 38 Z" fill={PINK} />
      <Path d="M89 46 L86 26 L73 38 Z" fill={PINK} />
      <Ellipse cx={60} cy={68} rx={38} ry={33} fill={fur} />
      <Path d="M52 38 Q60 46 68 38" stroke={dark} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Ellipse cx={52} cy={81} rx={9} ry={7} fill={light} />
      <Ellipse cx={68} cy={81} rx={9} ry={7} fill={light} />
      <Eyes />
      <Cheeks />
      <Path d="M56 74 L64 74 L60 79 Z" fill={PINK} />
      <Path d="M60 79 Q56 85 52 82 M60 79 Q64 85 68 82" stroke={INK} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <G stroke={shade(fur, -0.35)} strokeWidth={1.4} strokeLinecap="round" opacity={0.6}>
        <Path d="M30 76 L14 72 M30 82 L15 84" />
        <Path d="M90 76 L106 72 M90 82 L105 84" />
      </G>
    </G>
  );
}

function Dog({ fur }: { fur: string }) {
  const dark = shade(fur, -0.25);
  const light = shade(fur, 0.6);
  return (
    <G>
      <Ellipse cx={60} cy={64} rx={35} ry={34} fill={fur} />
      <Path d="M30 40 Q14 44 16 72 Q18 90 30 86 Q36 70 34 46 Z" fill={dark} />
      <Path d="M90 40 Q106 44 104 72 Q102 90 90 86 Q84 70 86 46 Z" fill={dark} />
      <Ellipse cx={60} cy={36} rx={9} ry={6} fill={light} opacity={0.7} />
      <Ellipse cx={60} cy={82} rx={20} ry={15} fill={light} />
      <Eyes y={62} dx={14} />
      <Cheeks y={78} dx={25} />
      <Ellipse cx={60} cy={75} rx={7} ry={5} fill={INK} />
      <Circle cx={58} cy={73.5} r={1.5} fill="#fff" opacity={0.8} />
      <Path d="M60 80 L60 84 M60 84 Q55 89 50 85 M60 84 Q65 89 70 85" stroke={INK} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <Path d="M56 86 Q60 96 64 86 Z" fill={PINK} />
    </G>
  );
}

function Rabbit({ fur }: { fur: string }) {
  const dark = shade(fur, -0.15);
  const light = shade(fur, 0.6);
  return (
    <G>
      <Ellipse cx={44} cy={30} rx={10} ry={27} fill={dark} transform="rotate(-12 44 30)" />
      <Ellipse cx={76} cy={30} rx={10} ry={27} fill={dark} transform="rotate(12 76 30)" />
      <Ellipse cx={44} cy={32} rx={4.5} ry={18} fill={PINK} transform="rotate(-12 44 32)" />
      <Ellipse cx={76} cy={32} rx={4.5} ry={18} fill={PINK} transform="rotate(12 76 32)" />
      <Ellipse cx={60} cy={74} rx={34} ry={30} fill={fur} />
      <Ellipse cx={60} cy={86} rx={16} ry={11} fill={light} />
      <Eyes y={70} dx={14} />
      <Cheeks y={82} dx={22} />
      <Path d="M57 80 Q60 84 63 80 Z" fill={PINK} />
      <Path d="M60 83 L60 87" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M57 87 L57 92 Q60 93 63 92 L63 87 Z" fill="#fff" stroke={shade(fur, -0.3)} strokeWidth={0.8} />
    </G>
  );
}

function Bird({ fur }: { fur: string }) {
  const dark = shade(fur, -0.25);
  const light = shade(fur, 0.55);
  return (
    <G>
      <Path d="M56 30 Q52 14 60 10 Q58 22 62 30 Z" fill={dark} />
      <Path d="M62 30 Q66 14 74 16 Q66 22 66 32 Z" fill={dark} />
      <Circle cx={60} cy={66} r={36} fill={fur} />
      <Ellipse cx={60} cy={86} rx={24} ry={17} fill={light} />
      <Path d="M24 70 Q18 90 34 96 Q32 80 36 70 Z" fill={dark} />
      <Path d="M96 70 Q102 90 86 96 Q88 80 84 70 Z" fill={dark} />
      <Eyes y={60} dx={15} />
      <Cheeks y={72} dx={24} />
      <Path d="M54 68 Q60 64 66 68 Q62 78 60 80 Q58 78 54 68 Z" fill={colors.peach} />
      <Path d="M55.5 70 Q60 68 64.5 70" stroke={shade(colors.peach, -0.3)} strokeWidth={1.2} fill="none" />
    </G>
  );
}

function Hamster({ fur }: { fur: string }) {
  const light = shade(fur, 0.65);
  return (
    <G>
      <Circle cx={32} cy={40} r={11} fill={shade(fur, -0.15)} />
      <Circle cx={88} cy={40} r={11} fill={shade(fur, -0.15)} />
      <Circle cx={32} cy={40} r={6} fill={PINK} />
      <Circle cx={88} cy={40} r={6} fill={PINK} />
      <Ellipse cx={60} cy={70} rx={40} ry={34} fill={fur} />
      <Ellipse cx={60} cy={84} rx={26} ry={18} fill={light} />
      <Eyes y={64} dx={16} />
      <Cheeks y={80} dx={28} />
      <Ellipse cx={60} cy={76} rx={3.6} ry={2.8} fill={PINK} />
      <Path d="M60 79 Q56 84 53 81 M60 79 Q64 84 67 81" stroke={INK} strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </G>
  );
}

const SHAPES: Record<Species, (p: { fur: string }) => React.JSX.Element> = {
  cat: Cat,
  dog: Dog,
  rabbit: Rabbit,
  bird: Bird,
  hamster: Hamster,
};

export function PetIllustration({ species, fur, size = 120 }: { species: Species; fur: string; size?: number }) {
  const Shape = SHAPES[species];
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" accessibilityRole="image">
      <Shape fur={fur} />
    </Svg>
  );
}

export function PetAvatar({
  species,
  fur,
  size = 64,
  bg = colors.lavenderLight,
  radius,
  photo,
}: {
  species: Species;
  fur: string;
  size?: number;
  bg?: string;
  radius?: number;
  photo?: ImageSourcePropType;
}) {
  return (
    <View
      style={{ width: size, height: size, borderRadius: radius ?? size * 0.32, backgroundColor: bg }}
      className="items-center justify-center overflow-hidden"
    >
      {photo ? (
        <Image source={photo} style={{ width: size, height: size }} resizeMode="cover" />
      ) : (
        <PetIllustration species={species} fur={fur} size={size * 0.92} />
      )}
    </View>
  );
}

export function PawPrint({ size = 28, color = '#ffffff', opacity = 0.35 }: { size?: number; color?: string; opacity?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" opacity={opacity}>
      <Ellipse cx={20} cy={27} rx={9} ry={8} fill={color} />
      <Ellipse cx={9} cy={17} rx={4} ry={5} fill={color} />
      <Ellipse cx={16} cy={9} rx={4} ry={5} fill={color} />
      <Ellipse cx={24} cy={9} rx={4} ry={5} fill={color} />
      <Ellipse cx={31} cy={17} rx={4} ry={5} fill={color} />
    </Svg>
  );
}
