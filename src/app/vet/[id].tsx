import { useLocalSearchParams } from 'expo-router';
import VetDetailsScreen from '@/views/screens/member2-care-community/VetDetailsScreen';

export default function VetDetailsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <VetDetailsScreen id={id} />;
}
