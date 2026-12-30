import React from 'react';
import { ScrollView, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
export function Page({ children, style }: React.PropsWithChildren<{ style?: ViewStyle }>) { const insets = useSafeAreaInsets(); return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[{ paddingHorizontal: 22, paddingTop: Math.max(insets.top, 14) + 8, paddingBottom: 36, gap: 27 }, style]} style={{ flex: 1, backgroundColor: '#0D0B12' }} showsVerticalScrollIndicator={false}>{children}</ScrollView>; }
