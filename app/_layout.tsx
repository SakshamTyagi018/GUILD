import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GuildProvider } from '../src/lib/storage';
import { C } from '../src/theme';
export default function RootLayout() { return <GuildProvider><StatusBar style="light" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'slide_from_right' }}><Stack.Screen name="(tabs)" /><Stack.Screen name="scan" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} /><Stack.Screen name="split" /><Stack.Screen name="session/[id]" /></Stack></GuildProvider>; }
