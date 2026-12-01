import { useLocalSearchParams } from 'expo-router';
import MedicationsScreen from '@/views/screens/member1-pets-health/MedicationsScreen';

export default function MedicationsRoute() {
  const { petId } = useLocalSearchParams<{ petId?: string }>();
  return <MedicationsScreen key={petId ?? 'all'} petId={petId} />;
}
