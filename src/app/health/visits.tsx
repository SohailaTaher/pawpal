import { useLocalSearchParams } from 'expo-router';
import VetVisitLogScreen from '@/views/screens/member1-pets-health/VetVisitLogScreen';

export default function VisitsRoute() {
  const { petId } = useLocalSearchParams<{ petId: string }>();
  return <VetVisitLogScreen petId={petId} />;
}
