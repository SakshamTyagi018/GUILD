import React, { useEffect } from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../../src/theme';

function TabIcon({ icon, color, size, focused }: { icon: string; color: string; size: number; focused: boolean }) {
  const scale = useSharedValue(focused ? 1.04 : 1);
  useEffect(() => { scale.value = withSpring(focused ? 1.04 : 1, { damping: 16, stiffness: 190, mass: 0.7 }); }, [focused, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={style}><Ionicons name={`${icon}-outline` as any} color={String(color)} size={size} /></Animated.View>;
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.purple, tabBarInactiveTintColor: C.muted, tabBarStyle: { backgroundColor: '#13101A', borderTopColor: C.line, height: 60 + bottomInset, paddingTop: 8, paddingBottom: bottomInset }, tabBarLabelStyle: { fontSize: 10, fontWeight: '600' }, tabBarItemStyle: { minHeight: 48 } }}>
    {[
      ['index', 'Home', 'home'],
      ['groups', 'Groups', 'people'],
      ['activity', 'Activity', 'time'],
      ['profile', 'Profile', 'person'],
    ].map(([name, label, icon]) => <Tabs.Screen key={name} name={name} options={{
      title: label,
      tabBarIcon: ({ color, size, focused }) => <TabIcon icon={icon} color={String(color)} size={size} focused={focused} />,
    }} />)}
  </Tabs>;
}
