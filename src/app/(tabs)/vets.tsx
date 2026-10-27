import { useLocalSearchParams } from 'expo-router';
import NearbyVetsScreen from '@/views/screens/member2-care-community/NearbyVetsScreen';

export default function NearbyVetsRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <NearbyVetsScreen focusId={id} />;
}
