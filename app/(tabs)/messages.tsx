import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Brand, Colors } from '@/constants/theme';
import { useAppState } from '@/contexts/app-state';
import { useColorScheme } from '@/hooks/use-color-scheme';

// Une couleur d'accent par personne, tirée de la palette de marque.
const ACCENTS = [Brand.purple, Brand.teal, Brand.green, Brand.mauve, Brand.yellow];
const accentFor = (id: number) => ACCENTS[id % ACCENTS.length];

export default function MessagesScreen() {
  const { state } = useAppState();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const icon = Colors[colorScheme].icon;
  // Lavis + bordure de la couleur de la personne : chaque carte devient un bloc distinct et coloré.
  const washAlpha = colorScheme === 'light' ? '26' : '3A';
  const borderAlpha = colorScheme === 'light' ? '59' : '4D';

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
          const accent = accentFor(item.userId);
          const initial = (author?.name ?? '?').charAt(0).toUpperCase();
          return (
            <Pressable
              onPress={() =>
                router.push({ pathname: '/thread/[id]', params: { id: String(item.id) } })
              }
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: accent + washAlpha,
                  borderColor: accent + borderAlpha,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}>
              {/* liseré coloré propre à la personne */}
              <View style={[styles.accentBar, { backgroundColor: accent }]} />

              <View style={[styles.avatarRing, { borderColor: accent }]}>
                {author?.url ? (
                  <Image source={{ uri: author.url }} style={styles.avatar} />
                ) : (
                  <View style={[styles.avatar, styles.avatarFallback, { backgroundColor: accent }]}>
                    <ThemedText style={styles.avatarInitial}>{initial}</ThemedText>
                  </View>
                )}
              </View>

              <View style={styles.rowText}>
                <ThemedText type="defaultSemiBold" numberOfLines={1}>
                  {author?.name ?? 'Utilisateur'}
                </ThemedText>
                <ThemedText numberOfLines={1} style={{ color: icon }}>
                  {item.text}
                </ThemedText>
              </View>

              <IconSymbol name="chevron.right" size={20} color={icon} />
            </Pressable>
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
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingRight: 12,
    paddingLeft: 16,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
  },
  avatarRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ccc',
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  rowText: {
    flex: 1,
    gap: 3,
  },
});
