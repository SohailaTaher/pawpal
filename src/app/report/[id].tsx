import { useLocalSearchParams } from 'expo-router';
import ReportDetailsScreen from '@/views/screens/member2-care-community/ReportDetailsScreen';

export default function ReportDetailsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ReportDetailsScreen key={id} id={id} />;
}
