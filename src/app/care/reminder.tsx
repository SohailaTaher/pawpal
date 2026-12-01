import { useLocalSearchParams } from 'expo-router';
import type { CareCategory } from '@/model/entities/types';
import ReminderFormScreen from '@/views/screens/member2-care-community/ReminderFormScreen';

export default function ReminderRoute() {
  const { id, petId, category } = useLocalSearchParams<{ id?: string; petId?: string; category?: CareCategory }>();
  return <ReminderFormScreen key={id ?? `new-${petId ?? ''}`} id={id} petId={petId} category={category} />;
}
