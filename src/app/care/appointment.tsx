import { useLocalSearchParams } from 'expo-router';
import BookAppointmentScreen from '@/views/screens/member2-care-community/BookAppointmentScreen';

export default function AppointmentRoute() {
  const { serviceId, petId } = useLocalSearchParams<{ serviceId?: string; petId?: string }>();
  return <BookAppointmentScreen key={`${serviceId ?? ''}-${petId ?? ''}`} serviceId={serviceId} petId={petId} />;
}
