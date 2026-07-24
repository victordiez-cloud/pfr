import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { PostCard } from '@/components/post-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAppState } from '@/contexts/app-state';

export default function FavoritesScreen() {
  const { state, toggleLike, startConversation } = useAppState();
  const router = useRouter();
  const favorites = state.feed.filter((post) => post.likedByMe);

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">Favoris</ThemedText>
      </View>

      {favorites.length === 0 ? (
        <ThemedView style={styles.centered}>
          <ThemedText>Aucun post aimé pour le moment.</ThemedText>
        </ThemedView>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(post) => String(post.itemId)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              author={state.users[item.authorId]}
              onToggleLike={() => toggleLike(item.itemId)}
              onOpenComments={() => {
                const threadId = startConversation(item.authorId);
                router.push({ pathname: '/thread/[id]', params: { id: String(threadId) } });
              }}
            />
          )}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 12,
  },
  list: {
    paddingBottom: 24,
  },
});
