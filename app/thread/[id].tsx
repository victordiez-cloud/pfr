import { useNavigation } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Brand, Colors } from '@/constants/theme';
import { useAppState } from '@/contexts/app-state';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function ThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const threadId = Number(id);
  const navigation = useNavigation();
  const router = useRouter();
  const { state, ensureThreadLoaded, sendMessage } = useAppState();
  const [draft, setDraft] = useState('');
  const colorScheme = useColorScheme() ?? 'light';
  const send = Colors[colorScheme].send;
  const icon = Colors[colorScheme].icon;
  const tint = Colors[colorScheme].tint;

  const conversation = state.conversations.find((item) => item.id === threadId);
  const author = conversation ? state.users[conversation.userId] : undefined;
  const messages = state.threads[threadId] ?? [];

  const goBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/messages');
  }, [router]);

  useEffect(() => {
    ensureThreadLoaded(threadId);
  }, [ensureThreadLoaded, threadId]);

  useEffect(() => {
    navigation.setOptions({
      title: author?.name ?? 'Conversation',
      // Libellé de retour « Messages » garanti sur toutes les plateformes.
      headerLeft: () => (
        <Pressable onPress={goBack} hitSlop={8} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={26} color={tint} />
          <ThemedText style={{ color: tint, fontSize: 17 }}>Messages</ThemedText>
        </Pressable>
      ),
    });
  }, [navigation, author?.name, goBack, tint]);

  const handleSend = () => {
    sendMessage(threadId, draft);
    setDraft('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.select({ ios: 'padding', default: undefined })}
      keyboardVerticalOffset={90}>
      <ThemedView style={styles.container}>
        <FlatList
          data={messages}
          keyExtractor={(message) => String(message.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.type === 'from' ? styles.bubbleMine : styles.bubbleTheirs]}>
              <ThemedText style={item.type === 'from' ? { color: '#fff' } : undefined}>
                {item.text}
              </ThemedText>
            </View>
          )}
        />

        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Écrire un message…"
            placeholderTextColor={icon}
            style={[styles.input, { color: Colors[colorScheme].text }]}
            onSubmitEditing={handleSend}
          />
          <Pressable onPress={handleSend} hitSlop={8} disabled={!draft.trim()}>
            <IconSymbol name="paperplane.fill" size={24} color={draft.trim() ? send : icon} />
          </Pressable>
        </View>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingRight: 8,
  },
  list: {
    padding: 16,
    gap: 8,
  },
  bubble: {
    maxWidth: '75%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 8,
  },
  bubbleMine: {
    alignSelf: 'flex-end',
    backgroundColor: Brand.teal,
  },
  bubbleTheirs: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(128,128,128,0.15)',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(128,128,128,0.3)',
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
  },
});
