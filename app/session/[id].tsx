import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, Pressable, Share, Text, View } from 'react-native';
import { Page } from '../../src/components/Page';
import { Avatar, Body, Button, Card, Label, Title } from '../../src/components/ui';
import { useGuild } from '../../src/lib/storage';
import { contributionSummary } from '../../src/lib/flexpay';
import { makeRequestMessage } from '../../src/lib/request';
import { inr } from '../../src/lib/split';
import { C } from '../../src/theme';

export default function SessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useGuild();
  const session = data.sessions.find(item => item.id === id);
  if (!session) return <Page><Pressable onPress={() => router.back()}><Text style={{ color: C.purple }}>← Back</Text></Pressable><Title>Session not found</Title></Page>;

  const totalOutstanding = session.lines.reduce((sum, line) => sum + contributionSummary(line).outstandingPaise, 0);
  const totalReported = session.lines.reduce((sum, line) => sum + contributionSummary(line).reportedPaise, 0);
  const totalVerified = session.lines.reduce((sum, line) => sum + contributionSummary(line).verifiedPaise, 0);
  const share = async (friendId: string) => {
    const friend = data.friends.find(item => item.id === friendId);
    const line = session.lines.find(item => item.friendId === friendId);
    if (!friend || !line) return;
    const summary = contributionSummary(line);
    if (summary.requestablePaise <= 0) {
      Alert.alert('Nothing new to request', 'All remaining amount is already reported or verified.');
      return;
    }
    const amount = summary.requestablePaise / 100;
    const details = { sessionRef: session.ref, sessionName: session.merchant, memberName: friend.name, organiserName: data.profile.name || 'GUILD organiser', organiserVpa: data.profile.upiId || undefined, originalAmount: line.amount, amountRequested: amount, remainingAmount: Math.max(0, summary.outstandingPaise - summary.requestablePaise) / 100 };
    try { await Share.share({ title: `GUILD · ${session.ref}`, message: makeRequestMessage(details) }); }
    catch { Alert.alert('Could not open sharing', 'Please try again.'); }
  };

  return <Page>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={23} color={C.white} /></Pressable><View style={{ flex: 1 }}><Label>SESSION {session.ref}</Label><Title style={{ fontSize: 24 }}>{session.merchant}</Title></View><View style={{ alignItems: 'flex-end' }}><Label>TOTAL</Label><Text style={{ color: C.white, fontSize: 18, fontWeight: '800' }}>{inr(session.total)}</Text></View></View>
    <Card style={{ gap: 12 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><View style={{ gap: 5 }}><Label>OUTSTANDING</Label><Text style={{ color: C.white, fontSize: 22, fontWeight: '800' }}>{inr(totalOutstanding / 100)}</Text></View><View style={{ alignItems: 'flex-end', gap: 5 }}><Label>PARTICIPANTS</Label><Text style={{ color: C.soft, fontWeight: '700' }}>{session.lines.length} friends</Text></View></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.amber }}>Reported · unverified</Text><Text style={{ color: C.amber, fontWeight: '700' }}>{inr(totalReported / 100)}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.green }}>Verified contributions</Text><Text style={{ color: C.green, fontWeight: '700' }}>{inr(totalVerified / 100)}</Text></View></Card>
    <View style={{ gap: 12 }}><Text style={{ color: C.white, fontSize: 18, fontWeight: '700' }}>Payment requests</Text>{session.lines.map(line => { const friend = data.friends.find(item => item.id === line.friendId); if (!friend) return null; const summary = contributionSummary(line); const state = summary.status === 'fullySettled' ? 'verified' : summary.reportedPaise > 0 ? 'reported' : summary.verifiedPaise > 0 ? 'partial' : 'pending'; const stateLabel = state === 'verified' ? 'Fully settled · verified' : state === 'reported' ? 'Payment reported · unverified' : state === 'partial' ? 'Partially settled · verified balance' : 'Pending'; return <Card key={line.friendId} style={{ gap: 12 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}><Avatar name={friend.name} color={friend.color} /><View style={{ flex: 1, gap: 3 }}><Text style={{ color: C.white, fontWeight: '700' }}>{friend.name}</Text><Text style={{ color: state === 'reported' ? C.amber : state === 'verified' ? C.green : C.muted, fontSize: 12, fontWeight: '600' }}>{stateLabel}</Text></View><Text style={{ color: C.white, fontWeight: '700' }}>{inr(line.amount)}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.soft, fontSize: 12 }}>Reported {inr(summary.reportedPaise / 100)}</Text><Text style={{ color: C.soft, fontSize: 12 }}>Verified {inr(summary.verifiedPaise / 100)}</Text><Text style={{ color: C.white, fontSize: 12, fontWeight: '700' }}>Due {inr(summary.outstandingPaise / 100)}</Text></View><Button title="Share request" secondary icon="↗" disabled={summary.requestablePaise <= 0} onPress={() => share(friend.id)} /><Button title="Open FlexPay" secondary onPress={() => router.push({ pathname: '/flexpay', params: { sessionId: session.id, friendId: friend.id } })} />{state !== 'verified' && <Pressable onPress={() => router.push({ pathname: '/flexpay', params: { sessionId: session.id, friendId: friend.id } })} style={{ alignSelf: 'center', paddingVertical: 3 }}><Text style={{ color: state === 'reported' ? C.muted : C.purple, fontSize: 12, fontWeight: '600' }}>{state === 'reported' ? 'Record another amount reported by friend' : 'Record payment reported by friend'}</Text></Pressable>}</Card>; })}</View>
    <Card style={{ gap: 8 }}><Text style={{ color: C.white, fontWeight: '700' }}>Settlement status</Text><Body>Opening a UPI app or a friend reporting payment does not confirm settlement. Verification requires a future eligible payment provider integration.</Body></Card>
  </Page>;
}
