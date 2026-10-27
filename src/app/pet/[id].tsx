import { useLocalSearchParams } from 'expo-router';
import PetProfileScreen from '@/views/screens/member1-pets-health/PetProfileScreen';

export default function PetProfileRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PetProfileScreen key={id} id={id} />;
}
