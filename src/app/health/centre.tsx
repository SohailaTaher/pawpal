import { useLocalSearchParams } from 'expo-router';
import HealthCentreScreen from '@/views/screens/member1-pets-health/HealthCentreScreen';

export default function HealthCentreRoute() {
  const { petId } = useLocalSearchParams<{ petId?: string }>();
  return <HealthCentreScreen key={petId ?? 'default'} petId={petId} />;
}
