import { View } from 'react-native';
import { Screen, ScreenHeader } from '@/views/components/Screen';

export default function EmptyScreen({ title }: { title: string }) {
  return (
    <Screen header={<ScreenHeader title={title} />}>
      <View />
    </Screen>
  );
}
