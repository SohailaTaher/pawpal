import { useLocalSearchParams } from 'expo-router';
import type { ServiceCategory } from '@/model/entities/types';
import ExploreServicesScreen from '@/views/screens/member2-care-community/ExploreServicesScreen';

export default function ExploreRoute() {
  const { category } = useLocalSearchParams<{ category?: ServiceCategory }>();
  return <ExploreServicesScreen key={category ?? 'all'} category={category} />;
}
