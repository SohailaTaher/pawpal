import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, Switch, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { formatDate, formatTime, isValidISODate, parseLocal, toISODate } from '@/model/entities/dates';
import type { Pet } from '@/model/entities/types';
import type { IconName } from '../theme/meta';
import { colors, shadow } from '../theme/tokens';
import { AppText } from './AppText';
import { PetAvatar } from './PetIllustration';
import { petPhotos } from '../theme/petPhotos';
import { Button, Chip } from './ui';

export function FormSection({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View className="mb-4 rounded-card bg-white p-4" style={shadow.card}>
      {title ? (
        <AppText variant="h3" className="mb-3">
          {title}
        </AppText>
      ) : null}
      {children}
    </View>
  );
}

export function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <AppText variant="label" className="mb-1.5">
      {label}
      {required ? <AppText variant="label" className="text-coral-dark"> *</AppText> : null}
    </AppText>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <View className="mt-1.5 flex-row items-center">
      <Ionicons name="alert-circle" size={14} color={colors.coralDark} />
      <AppText variant="caption" className="ml-1 text-coral-dark" accessibilityLiveRegion="polite">
        {message}
      </AppText>
    </View>
  );
}

export function TextField({
  label,
  value,
  onChangeText,
  error,
  placeholder,
  required,
  multiline,
  keyboardType,
  icon,
  maxLength,
  suffix,
  secureTextEntry,
  autoCapitalize,
  autoComplete,
  right,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  icon?: IconName;
  maxLength?: number;
  suffix?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words';
  autoComplete?: 'email' | 'password' | 'new-password' | 'name';
  right?: ReactNode;
}) {
  return (
    <View className="mb-4">
      <FieldLabel label={label} required={required} />
      <View
        className={`flex-row rounded-2xl border-2 bg-cream px-3.5 ${error ? 'border-coral' : 'border-lavender-light'} ${
          multiline ? 'items-start py-2' : 'h-12 items-center'
        }`}
      >
        {icon ? <Ionicons name={icon} size={18} color={colors.cocoa} style={{ marginRight: 8, marginTop: multiline ? 4 : 0 }} /> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#A8978F"
          multiline={multiline}
          keyboardType={keyboardType}
          maxLength={maxLength}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          autoCorrect={autoCapitalize === 'none' ? false : undefined}
          accessibilityLabel={label}
          className="flex-1 font-regular text-[15px] text-ink"
          style={[{ outlineStyle: 'none' } as never, multiline ? { minHeight: 84, textAlignVertical: 'top' } : null]}
        />
        {suffix ? <AppText variant="label" className="ml-2 text-cocoa">{suffix}</AppText> : null}
        {right}
      </View>
      <FieldError message={error} />
    </View>
  );
}

export function ChipSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
  required,
}: {
  label: string;
  options: { value: T; label: string; icon?: IconName }[];
  value: T | undefined;
  onChange: (v: T) => void;
  error?: string;
  required?: boolean;
}) {
  return (
    <View className="mb-3">
      <FieldLabel label={label} required={required} />
      <View className="flex-row flex-wrap">
        {options.map((o) => (
          <Chip key={o.value} label={o.label} icon={o.icon} selected={value === o.value} onPress={() => onChange(o.value)} />
        ))}
      </View>
      <FieldError message={error} />
    </View>
  );
}

export function SwitchRow({
  label,
  description,
  value,
  onChange,
  icon,
}: {
  label: string;
  description?: string;
  value: boolean;
  onChange: (v: boolean) => void;
  icon?: IconName;
}) {
  return (
    <View className="flex-row items-center py-2.5">
      {icon ? (
        <View className="mr-3 h-9 w-9 items-center justify-center rounded-xl bg-lavender-light">
          <Ionicons name={icon} size={17} color={colors.grape} />
        </View>
      ) : null}
      <View className="flex-1 pr-3">
        <AppText variant="label">{label}</AppText>
        {description ? <AppText variant="caption">{description}</AppText> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.mist, true: colors.lilac }}
        thumbColor={value ? colors.grape : '#fff'}
        {...({ activeThumbColor: colors.grape } as object)}
        accessibilityLabel={label}
      />
    </View>
  );
}

export function PetPicker({
  pets,
  value,
  onChange,
  error,
}: {
  pets: Pet[];
  value?: string;
  onChange: (id: string) => void;
  error?: string;
}) {
  return (
    <View className="mb-4">
      <FieldLabel label="Pet" required />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {pets.map((p) => {
          const selected = p.id === value;
          return (
            <Pressable
              key={p.id}
              onPress={() => onChange(p.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`Select ${p.name}`}
              className={`mr-3 items-center rounded-2xl border-2 p-2 ${selected ? 'border-grape bg-lavender-light' : 'border-transparent'}`}
            >
              <PetAvatar species={p.species} fur={p.furHex} size={56} bg={selected ? '#fff' : colors.lavenderLight} photo={petPhotos[p.id]} />
              <AppText variant="label" className="mt-1">
                {p.name}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
      <FieldError message={error} />
    </View>
  );
}

export function ColourPicker({ colours, value, onChange }: { colours: string[]; value: string; onChange: (c: string) => void }) {
  return (
    <View className="mb-4">
      <FieldLabel label="Avatar colour" />
      <View className="flex-row flex-wrap">
        {colours.map((c) => (
          <Pressable
            key={c}
            onPress={() => onChange(c)}
            accessibilityRole="button"
            accessibilityLabel={`Colour ${c}`}
            accessibilityState={{ selected: value === c }}
            className="mb-2 mr-2.5 h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: c, borderWidth: value === c ? 3 : 0, borderColor: colors.grape }}
          >
            {value === c ? <Ionicons name="checkmark" size={18} color="#fff" /> : null}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function Calendar({ value, onPick, min, max }: { value?: string; onPick: (iso: string) => void; min?: string; max?: string }) {
  const initial = value && isValidISODate(value) ? parseLocal(value) : new Date();
  const [cursor, setCursor] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1));
  const first = cursor.getDay();
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const today = toISODate(new Date());
  const shift = (months: number) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + months, 1));

  return (
    <View>
      <View className="mb-3 flex-row items-center justify-between">
        <Pressable onPress={() => shift(-12)} accessibilityLabel="Previous year" hitSlop={8} className="p-1">
          <Ionicons name="play-back" size={16} color={colors.cocoa} />
        </Pressable>
        <Pressable onPress={() => shift(-1)} accessibilityLabel="Previous month" hitSlop={8} className="p-1">
          <Ionicons name="chevron-back" size={22} color={colors.grape} />
        </Pressable>
        <AppText variant="h3">
          {MONTH_NAMES[cursor.getMonth()]} {cursor.getFullYear()}
        </AppText>
        <Pressable onPress={() => shift(1)} accessibilityLabel="Next month" hitSlop={8} className="p-1">
          <Ionicons name="chevron-forward" size={22} color={colors.grape} />
        </Pressable>
        <Pressable onPress={() => shift(12)} accessibilityLabel="Next year" hitSlop={8} className="p-1">
          <Ionicons name="play-forward" size={16} color={colors.cocoa} />
        </Pressable>
      </View>
      <View className="flex-row">
        {WEEKDAYS.map((d, i) => (
          <View key={i} style={{ width: `${100 / 7}%` }} className="items-center pb-1">
            <AppText variant="tiny">{d}</AppText>
          </View>
        ))}
      </View>
      <View className="flex-row flex-wrap">
        {cells.map((d, i) => {
          if (d === null) return <View key={i} style={{ width: `${100 / 7}%`, height: 42 }} />;
          const iso = toISODate(new Date(cursor.getFullYear(), cursor.getMonth(), d));
          const disabled = (min && iso < min) || (max && iso > max);
          const selected = iso === value;
          return (
            <View key={i} style={{ width: `${100 / 7}%`, height: 42 }} className="items-center justify-center">
              <Pressable
                disabled={!!disabled}
                onPress={() => onPick(iso)}
                accessibilityLabel={formatDate(iso)}
                className={`h-10 w-10 items-center justify-center rounded-full ${selected ? 'bg-grape' : iso === today ? 'bg-lavender-light' : ''}`}
              >
                <AppText variant="label" style={{ color: selected ? '#fff' : disabled ? '#CFC6C2' : colors.ink }}>
                  {d}
                </AppText>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function PickerSheet({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 items-center justify-center bg-black/40 px-5" onPress={onClose} accessibilityLabel="Close picker">
        <Pressable className="w-full max-w-[400px] rounded-card bg-white p-5" onPress={() => {}}>
          <AppText variant="h2" className="mb-3">
            {title}
          </AppText>
          {children}
          <Button title="Close" variant="ghost" compact onPress={onClose} className="mt-2" />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function PickerTrigger({ icon, text, placeholder, error, onPress, label }: { icon: IconName; text?: string; placeholder: string; error?: string; onPress: () => void; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${text ?? 'not set'}`}
      className={`h-12 flex-row items-center rounded-2xl border-2 bg-cream px-3.5 ${error ? 'border-coral' : 'border-lavender-light'}`}
    >
      <Ionicons name={icon} size={18} color={colors.grape} />
      <AppText variant="body" className="ml-2 flex-1" style={{ color: text ? colors.ink : '#A8978F' }}>
        {text ?? placeholder}
      </AppText>
      <Ionicons name="chevron-down" size={16} color={colors.cocoa} />
    </Pressable>
  );
}

export function DateField({
  label,
  value,
  onChange,
  error,
  required,
  min,
  max,
  quickPicks,
}: {
  label: string;
  value?: string;
  onChange: (iso: string) => void;
  error?: string;
  required?: boolean;
  min?: string;
  max?: string;
  quickPicks?: { label: string; value: string }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <View className="mb-4">
      <FieldLabel label={label} required={required} />
      <PickerTrigger icon="calendar" label={label} text={value ? formatDate(value) : undefined} placeholder="Choose a date" error={error} onPress={() => setOpen(true)} />
      {quickPicks ? (
        <View className="mt-2 flex-row flex-wrap">
          {quickPicks.map((q) => (
            <Chip key={q.label} label={q.label} selected={value === q.value} onPress={() => onChange(q.value)} />
          ))}
        </View>
      ) : null}
      <FieldError message={error} />
      <PickerSheet visible={open} title={label} onClose={() => setOpen(false)}>
        <Calendar
          value={value}
          min={min}
          max={max}
          onPick={(iso) => {
            onChange(iso);
            setOpen(false);
          }}
        />
      </PickerSheet>
    </View>
  );
}

const HOURS = Array.from({ length: 24 }, (_, h) => h);
const MINUTES = [0, 15, 30, 45];

export function TimeField({ label, value, onChange, error, required }: { label: string; value?: string; onChange: (hhmm: string) => void; error?: string; required?: boolean }) {
  const [open, setOpen] = useState(false);
  const [h, m] = (value ?? '09:00').split(':').map(Number);
  const set = (hh: number, mm: number) => onChange(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`);
  return (
    <View className="mb-4">
      <FieldLabel label={label} required={required} />
      <PickerTrigger icon="time" label={label} text={value ? formatTime(`2000-01-01T${value}`) : undefined} placeholder="Choose a time" error={error} onPress={() => setOpen(true)} />
      <FieldError message={error} />
      <PickerSheet visible={open} title={label} onClose={() => setOpen(false)}>
        <AppText variant="tiny" className="mb-2">HOUR</AppText>
        <View className="flex-row flex-wrap">
          {HOURS.map((hh) => (
            <Pressable
              key={hh}
              onPress={() => set(hh, m || 0)}
              className={`mb-1.5 mr-1.5 h-10 w-[15%] items-center justify-center rounded-xl ${hh === h ? 'bg-grape' : 'bg-lavender-light'}`}
              accessibilityLabel={`${hh} hours`}
            >
              <AppText variant="label" style={{ color: hh === h ? '#fff' : colors.ink }}>
                {formatTime(`2000-01-01T${String(hh).padStart(2, '0')}:00`).replace(':00', '')}
              </AppText>
            </Pressable>
          ))}
        </View>
        <AppText variant="tiny" className="mb-2 mt-2">MINUTE</AppText>
        <View className="flex-row">
          {MINUTES.map((mm) => (
            <Pressable
              key={mm}
              onPress={() => {
                set(h || 0, mm);
                setOpen(false);
              }}
              className={`mr-2 h-10 flex-1 items-center justify-center rounded-xl ${mm === m ? 'bg-grape' : 'bg-lavender-light'}`}
              accessibilityLabel={`${mm} minutes`}
            >
              <AppText variant="label" style={{ color: mm === m ? '#fff' : colors.ink }}>
                :{String(mm).padStart(2, '0')}
              </AppText>
            </Pressable>
          ))}
        </View>
      </PickerSheet>
    </View>
  );
}
