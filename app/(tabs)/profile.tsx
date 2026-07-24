import { Image } from 'expo-image';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { CURRENT_USER_ID, useAppState } from '@/contexts/app-state';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Tab = 'posts' | 'saved';

export default function ProfileScreen() {
  const { state } = useAppState();
  const [tab, setTab] = useState<Tab>('posts');
  const colorScheme = useColorScheme() ?? 'light';
  const tint = Colors[colorScheme].tint;
  const icon = Colors[colorScheme].icon;

  const currentUser = state.users[CURRENT_USER_ID];
  const profile = state.profile;

  if (state.status === 'loading' || !profile) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Chargement du profil…</ThemedText>
      </ThemedView>
    );
  }

  const images = tab === 'posts' ? profile.addedImages : profile.likedImages;

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <Image source={{ uri: currentUser?.url }} style={styles.avatar} />
        <ThemedText type="title">{currentUser?.name ?? 'Mon profil'}</ThemedText>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <ThemedText type="defaultSemiBold">{profile.postsNumber}</ThemedText>
            <ThemedText style={{ color: icon }}>Posts</ThemedText>
          </View>
          <View style={styles.stat}>
            <ThemedText type="defaultSemiBold">{profile.followersNumber}</ThemedText>
            <ThemedText style={{ color: icon }}>Abonnés</ThemedText>
          </View>
          <View style={styles.stat}>
            <ThemedText type="defaultSemiBold">{profile.followsNumber}</ThemedText>
            <ThemedText style={{ color: icon }}>Abonnements</ThemedText>
          </View>
        </View>

        <View style={styles.tabs}>
          <Pressable style={styles.tabButton} onPress={() => setTab('posts')}>
            <ThemedText style={{ color: tab === 'posts' ? tint : icon }}>Mes posts</ThemedText>
            {tab === 'posts' && <View style={[styles.tabIndicator, { backgroundColor: tint }]} />}
          </Pressable>
          <Pressable style={styles.tabButton} onPress={() => setTab('saved')}>
            <ThemedText style={{ color: tab === 'saved' ? tint : icon }}>Sauvegardés</ThemedText>
            {tab === 'saved' && <View style={[styles.tabIndicator, { backgroundColor: tint }]} />}
          </Pressable>
        </View>
      </View>

      <FlatList
        key={tab}
        data={images}
        keyExtractor={(image) => String(image.id)}
        numColumns={3}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => <Image source={{ uri: item.url }} style={styles.gridImage} />}
      />
    </ThemedView>
  );
}

const GAP = 2;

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
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 12,
    gap: 8,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ccc',
  },
  stats: {
    flexDirection: 'row',
    gap: 32,
    marginTop: 8,
  },
  stat: {
    alignItems: 'center',
  },
  tabs: {
    flexDirection: 'row',
    gap: 32,
    marginTop: 16,
  },
  tabButton: {
    alignItems: 'center',
    paddingBottom: 8,
  },
  tabIndicator: {
    marginTop: 6,
    height: 2,
    width: 60,
    borderRadius: 1,
  },
  grid: {
    gap: GAP,
  },
  gridImage: {
    flex: 1 / 3,
    aspectRatio: 1,
    margin: GAP / 2,
    backgroundColor: '#eee',
  },
});
