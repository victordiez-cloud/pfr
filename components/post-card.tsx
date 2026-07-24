import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { FeedPost } from '@/contexts/app-state';
import type { ApiUser } from '@/types/api';

export function PostCard({
  post,
  author,
  onToggleLike,
  onOpenComments,
}: {
  post: FeedPost;
  author: ApiUser | undefined;
  onToggleLike: () => void;
  onOpenComments: () => void;
}) {
  const colorScheme = useColorScheme() ?? 'light';
  const icon = Colors[colorScheme].icon;
  const like = Colors[colorScheme].like;

  return (
    <ThemedView style={styles.card}>
      <View style={styles.header}>
        <Image source={{ uri: author?.url }} style={styles.avatar} />
        <View style={styles.headerText}>
          <ThemedText type="defaultSemiBold">{author?.name ?? 'Utilisateur'}</ThemedText>
          <ThemedText style={{ color: icon }}>{post.timeStamp}</ThemedText>
        </View>
      </View>

      <Image source={{ uri: post.url }} style={styles.image} contentFit="cover" />

      <View style={styles.footer}>
        <Pressable style={styles.action} onPress={onToggleLike} hitSlop={8}>
          <IconSymbol
            name={post.likedByMe ? 'heart.fill' : 'heart'}
            size={22}
            color={post.likedByMe ? like : icon}
          />
          <ThemedText>{post.likesCount}</ThemedText>
        </Pressable>
        <Pressable style={styles.action} onPress={onOpenComments} hitSlop={8}>
          <IconSymbol name="bubble.right" size={22} color={icon} />
          <ThemedText>{post.commentsCount}</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ccc',
  },
  headerText: {
    gap: 2,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#eee',
  },
  footer: {
    flexDirection: 'row',
    gap: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
