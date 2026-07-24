import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAppState } from '@/contexts/app-state';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function MessagesScreen() {
  const { state } = useAppState();
  const icon = Colors[useColorScheme() ?? 'light'].icon;

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">Messages</ThemedText>
      </View>

      <FlatList
        data={state.conversations}
        keyExtractor={(conversation) => String(conversation.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const author = state.users[item.userId];
          return (
            <Link href={{ pathname: '/thread/[id]', params: { id: String(item.id) } }} asChild>
              <Pressable style={styles.row}>
                <Image source={{ uri: author?.url }} style={styles.avatar} />
                <View style={styles.rowText}>
                  <ThemedText type="defaultSemiBold">{author?.name ?? 'Utilisateur'}</ThemedText>
                  <ThemedText numberOfLines={1} style={{ color: icon }}>
                    {item.text}
                  </ThemedText>
                </View>
              </Pressable>
            </Link>
          );
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 12,
  },
  list: {
    paddingBottom: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ccc',
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
});
