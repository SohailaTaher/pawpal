import { useLocalSearchParams } from 'expo-router';
import HealthRecordFormScreen from '@/views/screens/member1-pets-health/HealthRecordFormScreen';

export default function HealthRecordRoute() {
  const { petId, type, id } = useLocalSearchParams<{ petId?: string; type?: string; id?: string }>();
  return <HealthRecordFormScreen petId={petId} type={type} id={id} />;
}
