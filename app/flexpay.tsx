import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, PanResponder, Share, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Page } from '../src/components/Page';
import { Body, Button, Card, Field, Label, Title } from '../src/components/ui';
import { useGuild } from '../src/lib/storage';
import { addReportedContribution, contributionSummary, validateContributionInput } from '../src/lib/flexpay';
import { makeRequestMessage } from '../src/lib/request';
import { inr } from '../src/lib/split';
import { C } from '../src/theme';

export default function FlexPayScreen() {
  const { sessionId, friendId } = useLocalSearchParams<{ sessionId: string; friendId: string }>();
  const { data, update } = useGuild();
  const session = data.sessions.find(item => item.id === sessionId);
  const line = session?.lines.find(item => item.friendId === friendId);
  const friend = data.friends.find(item => item.id === friendId);
  const summary = line ? contributionSummary(line) : null;
  const [paise, setPaise] = useState(summary?.requestablePaise ?? 0);
  const [amountInput, setAmountInput] = useState(((summary?.requestablePaise ?? 0) / 100).toFixed(2));
  const [trackWidth, setTrackWidth] = useState(1);
  const progressWidth = useSharedValue(0);

  const setAmount = (next: number) => {
    const amount = Math.max(0, Math.min(summary?.requestablePaise ?? 0, Math.round(next / 100) * 100));
    setPaise(amount);
    setAmountInput((amount / 100).toFixed(2));
    progressWidth.value = withTiming(summary?.outstandingPaise ? amount / summary.outstandingPaise : 0, { duration: 180 });
    void Haptics.selectionAsync().catch(() => {});
  };
  const slider = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: event => setAmount((event.nativeEvent.locationX / trackWidth) * (summary?.requestablePaise ?? 0)),
    onPanResponderMove: event => setAmount((event.nativeEvent.locationX / trackWidth) * (summary?.requestablePaise ?? 0)),
  }), [summary?.requestablePaise, trackWidth]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${Math.max(0, Math.min(1, progressWidth.value)) * 100}%` }));
  const verifiedProgressStyle = useAnimatedStyle(() => ({ width: `${summary?.originalPaise ? Math.min(100, (summary.verifiedPaise / summary.originalPaise) * 100) : 100}%` }));
  const amountValidation = validateContributionInput(amountInput, summary?.requestablePaise ?? 0);

  if (!session || !line || !friend || !summary) return <Page><Title>FlexPay request unavailable</Title><Body>This session or member could not be found on this device.</Body><Button title="Go back" secondary onPress={() => router.back()} /></Page>;

  const details = { sessionRef: session.ref, sessionName: session.merchant, memberName: friend.name, organiserName: data.profile.name || 'GUILD organiser', organiserVpa: data.profile.upiId || undefined, originalAmount: summary.originalPaise / 100, amountRequested: paise / 100, remainingAmount: Math.max(0, summary.outstandingPaise - paise) / 100 };
  const shareRequest = async () => {
    try { await Share.share({ title: `GUILD · ${session.ref}`, message: makeRequestMessage(details) }); }
    catch { Alert.alert('Could not open sharing', 'Please try again.'); }
  };
  const recordReported = () => {
    try {
      const amount = paise / 100;
      const reference = `${session.ref}-${friend.id}-${Date.now()}`;
      const next = addReportedContribution(line, { id: `c-${Date.now()}`, reference, amount, createdAt: new Date().toISOString(), state: 'reported' });
      update(current => ({ ...current, sessions: current.sessions.map(item => item.id !== session.id ? item : { ...item, lines: item.lines.map(existing => existing.friendId === friend.id ? next : existing) }) }));
      Alert.alert('Payment marked reported', 'This contribution is still unverified. It does not reduce the verified balance.');
      router.back();
    } catch (error) { Alert.alert('Could not record contribution', error instanceof Error ? error.message : 'Please check the amount and try again.'); }
  };

  return <Page>
    <View style={{ gap: 8 }}><Label>GUILD FLEXPAY · {session.ref}</Label><Title>Pay at your pace</Title><Body>{friend.name} can contribute in parts. The original share stays the same until a real payment provider verifies settlement.</Body></View>
    <Card style={{ gap: 14 }}><Label>AMOUNT TO REQUEST NOW</Label><Text style={{ color: C.white, fontSize: 36, fontWeight: '800', letterSpacing: -1 }}>₹{(paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text><View onLayout={event => setTrackWidth(Math.max(1, event.nativeEvent.layout.width))} {...slider.panHandlers} accessibilityRole="adjustable" accessibilityLabel="Request amount slider" style={{ height: 30, justifyContent: 'center' }}><View style={{ height: 8, backgroundColor: C.elevated, borderRadius: 6, overflow: 'hidden' }}><Animated.View style={[{ height: 8, backgroundColor: C.purple, borderRadius: 6 }, fillStyle]} /></View></View><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{[0.25, 0.5, 0.75].map(fraction => { const quick = Math.ceil((summary.requestablePaise * fraction) / 100) * 100; return <Button key={fraction} title={`${Math.round(fraction * 100)}%`} secondary onPress={() => setAmount(quick)} />; })}<Button title="Full balance" secondary onPress={() => setAmount(summary.requestablePaise)} /></View><Body>Drag the slider or use a quick amount. Manual entry accepts paise.</Body><Field label="Manual amount (₹)" value={amountInput} onChangeText={value => { setAmountInput(value); const validation = validateContributionInput(value, summary.requestablePaise); if (validation.valid) { setPaise(validation.amountPaise); progressWidth.value = withTiming(summary.outstandingPaise ? validation.amountPaise / summary.outstandingPaise : 0, { duration: 180 }); } }} keyboardType="decimal-pad" placeholder="0.00" />{!amountValidation.valid && <Body style={{ color: C.amber }}>{amountValidation.error}</Body>}</Card>
    <Card style={{ gap: 12 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.soft }}>Original share</Text><Text style={{ color: C.white, fontWeight: '700' }}>{inr(summary.originalPaise / 100)}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.soft }}>Verified so far</Text><Text style={{ color: C.green, fontWeight: '700' }}>{inr(summary.verifiedPaise / 100)}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.soft }}>Reported, unverified</Text><Text style={{ color: C.amber, fontWeight: '700' }}>{inr(summary.reportedPaise / 100)}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.soft }}>Outstanding</Text><Text style={{ color: C.white, fontWeight: '800' }}>{inr(summary.outstandingPaise / 100)}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.soft }}>After this request</Text><Text style={{ color: C.white, fontWeight: '700' }}>{inr(Math.max(0, summary.outstandingPaise - paise) / 100)}</Text></View><View style={{ height: 7, borderRadius: 5, backgroundColor: C.elevated, overflow: 'hidden' }}><Animated.View style={[{ height: 7, backgroundColor: C.purple }, verifiedProgressStyle]} /></View></Card>
    <Button title="Share payment request" icon="↗" disabled={!amountValidation.valid} onPress={shareRequest} />
    <Button title="Record amount reported by friend" secondary disabled={!amountValidation.valid} onPress={recordReported} />
    <Body>Recording means a person told the organiser they paid. It is not bank or UPI verification. Never use this action just because the payment app opened.</Body>
  </Page>;
}
