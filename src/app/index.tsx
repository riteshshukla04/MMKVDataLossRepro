import * as Device from 'expo-device';
import { Button, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { createMMKV } from 'react-native-mmkv';
import { useEffect, useMemo, useState } from 'react';

type MMKVSecureStorageParams = {
  "set" :{
    key:string,
    value:string
  },
  "get":{
    key:string
  }
}


const encryptionKey="Marc";

const SOME_TEXT = "RITESH"

export const secureStorage = createMMKV({
  id: 'secure-storage',
  encryptionKey
});

export const setMMKVSecureStorageItem = ({
  key,
  value,
}: MMKVSecureStorageParams['set']) => {
  try {
    secureStorage.set(key, value);
    return [true, null];
  } catch (e) {
    return [false, e];
  }
};



export const getFromMMKV = ({
  key,
}: MMKVSecureStorageParams['get']) => {
  try {
    const value = secureStorage.getString(key);
    return [value, null];
  } catch (e) {
    return [null, e];
  }
};

type StoredEntry = {
  key: string;
  value: string | undefined;
};

export default function HomeScreen() {
  const [keyInput, setKeyInput] = useState('');
  const [valueInput, setValueInput] = useState('');
  const [entries, setEntries] = useState<StoredEntry[]>([]);


  const loadEntries = () => {
    const keys = secureStorage.getAllKeys();
    const mapped: StoredEntry[] = keys.map((k) => ({
      key: k,
      value: secureStorage.getString(k) ?? undefined,
    }));
    setEntries(mapped);
  };

  useEffect(() => {
    loadEntries();
  }, []);

  const handleSave = () => {


    setMMKVSecureStorageItem({
      key: keyInput.trim(),
      value: valueInput.trim(),
    });
    console.log("Data saved with encryption key" + encryptionKey)
    setKeyInput('');
    setValueInput('');
    loadEntries();
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.titleText}>MMKV Secure Storage Demo</Text>
          <Text style={styles.subtitleText}>
            Add key/value pairs below and see everything currently stored. 
            {SOME_TEXT}
          </Text>
        </View>

        <View style={styles.form}>
          <TextInput
            placeholder="Key"
            value={keyInput}
            onChangeText={setKeyInput}
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TextInput
            placeholder="Value"
            value={valueInput}
            onChangeText={setValueInput}
            style={styles.input}
          />
          <Button title="Save to MMKV" onPress={handleSave} />
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Stored keys</Text>
          <View style={styles.listHeaderButtons}>
            <Button title="Refresh" onPress={loadEntries} />
            <Button
              title="Clear all"
              onPress={() => {
                secureStorage.clearAll();
                loadEntries();
              }}
              color="red"
            />
          </View>
        </View>

        <FlatList
          data={entries}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No keys stored yet. Add one above.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.listItem}>
              <Text style={styles.itemKey}>{item.key}</Text>
              <Text style={styles.itemValue}>{item.value ?? '<no string value>'}</Text>
            </View>
          )}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  header: {
    alignSelf: 'stretch',
    gap: Spacing.one,
    marginTop: Spacing.three,
  },
  titleText: {
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
  },
  subtitleText: {
    textAlign: 'center',
    opacity: 0.7,
  },
  form: {
    alignSelf: 'stretch',
    marginTop: Spacing.four,
    gap: Spacing.two,
  },
  input: {
    borderRadius: Spacing.two,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    marginTop: Spacing.four,
  },
  listHeaderButtons: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '500',
  },
  listContent: {
    alignSelf: 'stretch',
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  listItem: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.one,
  },
  itemKey: {
    fontWeight: '600',
  },
  itemValue: {
    opacity: 0.8,
  },
  emptyText: {
    opacity: 0.7,
    textAlign: 'center',
    marginTop: Spacing.three,
  },
});
