import { Link, useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { PostCard } from '@/components/post-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useAppState } from '@/contexts/app-state';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function FeedScreen() {
  const { state, toggleLike, startConversation } = useAppState();
  const router = useRouter();
  const accent = Colors[useColorScheme() ?? 'light'].accent;

  if (state.status === 'loading') {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Chargement du feed…</ThemedText>
      </ThemedView>
    );
  }

  if (state.status === 'error') {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Impossible de charger le feed. {state.error}</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">Feed</ThemedText>
        <Link href="/create-post" asChild>
          <Pressable style={{ ...styles.addButton, backgroundColor: accent }} hitSlop={8}>
            <IconSymbol name="plus" size={22} color="#11181C" />
          </Pressable>
        </Link>
      </View>

      <FlatList
        data={state.feed}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 12,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingBottom: 24,
  },
});
