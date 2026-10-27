import { useLocalSearchParams } from 'expo-router';
import type { CareTab } from '@/viewmodels/careViewModels';
import RemindersScreen from '@/views/screens/member2-care-community/RemindersScreen';

export default function RemindersRoute() {
  const { tab } = useLocalSearchParams<{ tab?: CareTab }>();
  return <RemindersScreen initialTab={tab} />;
}
