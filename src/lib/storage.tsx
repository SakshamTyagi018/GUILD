import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { C } from '../theme';
import { initialData } from '../data/defaults';
import { GuildData } from '../types';
import { readGuildData } from './storageData';
const KEY = 'guild.data.v1';
const Context = createContext<{ data: GuildData; update: (fn: (d: GuildData) => GuildData) => void; ready: boolean; error: string | null }>({ data: initialData, update: () => {}, ready: false, error: null });
export function GuildProvider({ children }: React.PropsWithChildren) {
  const [data, setData] = useState(initialData); const [ready, setReady] = useState(false); const [canPersist, setCanPersist] = useState(false); const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then(raw => {
      const result = readGuildData(raw, initialData);
      setData(result.data);
      setCanPersist(result.canPersist);
      setError(result.error);
    }).catch(() => {
      setCanPersist(false);
      setError('Saved GUILD data could not be loaded from this device. The stored value has been preserved.');
    }).finally(() => setReady(true));
  }, []);
  useEffect(() => { if (!ready || !canPersist) return; AsyncStorage.setItem(KEY, JSON.stringify(data)).then(() => setError(null)).catch(() => setError('GUILD could not save your changes. Check available device storage and try again.')); }, [data, ready, canPersist]);
  const update = (fn: (d: GuildData) => GuildData) => setData(current => fn(current));
  return <Context.Provider value={{ data, update, ready, error }}><View style={{ flex: 1 }}>{children}{error && <View accessibilityRole="alert" style={{ position: 'absolute', left: 16, right: 16, bottom: 82, padding: 14, borderRadius: 14, backgroundColor: '#30202A', borderColor: C.red, borderWidth: 1 }}><Text style={{ color: C.white, fontSize: 13, lineHeight: 19 }}>{error}</Text></View>}</View></Context.Provider>;
}
export const useGuild = () => useContext(Context);
