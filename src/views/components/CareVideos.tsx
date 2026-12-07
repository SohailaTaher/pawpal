import { ActivityIndicator, Image, Pressable, ScrollView, View } from 'react-native';
import type { Species } from '@/model/entities/types';
import { useCareVideosViewModel, type VideoSearchViewModel } from '@/viewmodels/videoViewModels';
import { AppText } from '@/views/components/AppText';
import { notify } from '@/views/components/confirm';
import { Button, Card } from '@/views/components/ui';

/** Horizontal list of YouTube care videos for a pet (Google API feature). */
export function CareVideos({ species, breed }: { species: Species; breed?: string }) {
  return <VideoList vm={useCareVideosViewModel(species, breed)} />;
}

/** Horizontal list of YouTube videos with loading, error and empty states. */
export function VideoList({ vm }: { vm: VideoSearchViewModel }) {
  if (vm.status === 'loading') {
    return (
      <Card className="items-center py-6">
        <ActivityIndicator />
        <AppText variant="caption" className="mt-2">Finding videos…</AppText>
      </Card>
    );
  }
  if (vm.status === 'error') {
    return (
      <Card className="items-center py-5">
        <AppText variant="body" className="text-center">{vm.error}</AppText>
        <Button title="Try again" variant="secondary" icon="refresh" className="mt-3" onPress={vm.retry} />
      </Card>
    );
  }
  if (!vm.videos.length) {
    return (
      <Card className="py-5">
        <AppText variant="caption" className="text-center">No videos found for “{vm.query}”.</AppText>
      </Card>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 8 }}>
      {vm.videos.map((v) => (
        <Pressable
          key={v.id}
          onPress={async () => {
            const err = await vm.open(v);
            if (err) notify('Could not open video', err);
          }}
          accessibilityRole="link"
          accessibilityLabel={`Watch ${v.title} on YouTube`}
          className="mr-3 w-56 overflow-hidden rounded-2xl bg-white active:opacity-75"
        >
          <Image source={{ uri: v.thumbnail }} style={{ width: '100%', height: 126 }} resizeMode="cover" />
          <View className="p-3">
            <AppText variant="label" numberOfLines={2}>{v.title}</AppText>
            <AppText variant="tiny" className="mt-1" numberOfLines={1}>{v.channel}</AppText>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}
