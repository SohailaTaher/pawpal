import { useLocalSearchParams } from 'expo-router';
import VaccinationScheduleScreen from '@/views/screens/member1-pets-health/VaccinationScheduleScreen';

export default function VaccinationsRoute() {
  const { petId } = useLocalSearchParams<{ petId: string }>();
  return <VaccinationScheduleScreen petId={petId} />;
}
