import { Text, type TextProps } from 'react-native';

const variants = {
  display: 'font-heavy text-[28px] leading-[34px] text-ink',
  h1: 'font-heavy text-[22px] leading-[28px] text-ink',
  h2: 'font-bold text-[18px] leading-[24px] text-ink',
  h3: 'font-bold text-[16px] leading-[22px] text-ink',
  body: 'font-regular text-[15px] leading-[21px] text-ink',
  label: 'font-semibold text-[14px] leading-[19px] text-ink',
  caption: 'font-regular text-[13px] leading-[18px] text-cocoa',
  tiny: 'font-semibold text-[11px] leading-[14px] text-cocoa',
} as const;

export type TextVariant = keyof typeof variants;

export function AppText({
  variant = 'body',
  className = '',
  ...rest
}: TextProps & { variant?: TextVariant; className?: string }) {
  return <Text {...rest} className={`${variants[variant]} ${className}`} />;
}
