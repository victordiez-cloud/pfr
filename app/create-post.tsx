import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useAppState } from '@/contexts/app-state';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function CreatePostScreen() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const { addPost } = useAppState();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const tint = Colors[colorScheme].tint;
  const icon = Colors[colorScheme].icon;

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1],
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handlePublish = () => {
    if (!imageUri) return;
    addPost(imageUri);
    router.back();
  };

  return (
    <ThemedView style={styles.container}>
      <Pressable style={[styles.picker, { borderColor: icon }]} onPress={pickImage}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.preview} contentFit="cover" />
        ) : (
          <View style={styles.pickerPlaceholder}>
            <IconSymbol name="photo" size={32} color={icon} />
            <ThemedText style={{ color: icon }}>Choisir une photo</ThemedText>
          </View>
        )}
      </Pressable>

      <Pressable
        style={[styles.publishButton, { backgroundColor: imageUri ? tint : icon }]}
        onPress={handlePublish}
        disabled={!imageUri}>
        <ThemedText style={{ color: '#fff' }} type="defaultSemiBold">
          Publier
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 20,
  },
  picker: {
    flex: 1,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 12,
    overflow: 'hidden',
  },
  pickerPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  preview: {
    flex: 1,
  },
  publishButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
});
