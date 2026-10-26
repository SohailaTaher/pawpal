import { useLocalSearchParams } from 'expo-router';
import PetFormScreen from '@/views/screens/member1-pets-health/PetFormScreen';

export default function PetFormRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <PetFormScreen key={id ?? 'new'} id={id} />;
}
