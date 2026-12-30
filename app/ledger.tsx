import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { Alert, Share, Text, View } from 'react-native';
import { Page } from '../src/components/Page';
import { Body, Button, Card, Label, Title } from '../src/components/ui';
import { useGuild } from '../src/lib/storage';
import { summarizeGroupSettlement } from '../src/lib/settlement';
import { inr } from '../src/lib/split';
import { C } from '../src/theme';

export default function GroupLedgerScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const { data } = useGuild();
  const group = data.groups.find(item => item.id === groupId);
  const sessions = data.sessions.filter(item => item.groupId === groupId);
  const ledger = useMemo(() => group ? summarizeGroupSettlement(sessions, group.memberIds) : null, [group, sessions]);
  if (!group || !ledger) return <Page><Title>Group ledger unavailable</Title><Body>This group could not be found on this device.</Body><Button title="Go back" secondary onPress={() => router.back()} /></Page>;

  const sendReminder = async (friendId: string, amountPaise: number) => {
    const friend = data.friends.find(item => item.id === friendId);
    if (!friend) return;
    try { await Share.share({ title: `GUILD reminder · ${group.name}`, message: `Hi ${friend.name}, a friendly reminder about your outstanding GUILD balance for ${group.name}: ${inr(amountPaise / 100)}. Please check with ${data.profile.name || 'the organiser'} if you have already paid. This is a manual reminder and does not confirm settlement.` }); }
    catch { Alert.alert('Could not open sharing', 'Please try again.'); }
  };

  return <Page>
    <View style={{ gap: 7 }}><Label>GROUP LEDGER</Label><Title>{group.emoji} {group.name}</Title><Body>On-device session history. GUILD is a ledger, not a stored-money wallet.</Body></View>
    <Card style={{ gap: 12 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.soft }}>Group expenses</Text><Text style={{ color: C.white, fontWeight: '700' }}>{inr(ledger.totalExpensePaise / 100)}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.soft }}>Organiser paid merchant</Text><Text style={{ color: C.white, fontWeight: '700' }}>{inr(ledger.organiserPaidPaise / 100)}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.green }}>Verified contributions</Text><Text style={{ color: C.green, fontWeight: '700' }}>{inr(ledger.verifiedPaise / 100)}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.amber }}>Reported · unverified</Text><Text style={{ color: C.amber, fontWeight: '700' }}>{inr(ledger.reportedPaise / 100)}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.white }}>Outstanding, including reports</Text><Text style={{ color: C.white, fontWeight: '800' }}>{inr(ledger.outstandingPaise / 100)}</Text></View></Card>
    <View style={{ gap: 12 }}><Text style={{ color: C.white, fontSize: 18, fontWeight: '700' }}>Member balances</Text>{ledger.members.map(row => { const friend = data.friends.find(item => item.id === row.friendId); const name = friend?.name ?? `Former member (${row.friendId})`; return <Card key={row.friendId} style={{ gap: 10 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.white, fontWeight: '700' }}>{name}</Text><Text style={{ color: C.white, fontWeight: '800' }}>{inr(row.outstandingPaise / 100)} due</Text></View><Body>Share {inr(row.originalPaise / 100)} · verified {inr(row.verifiedPaise / 100)} · reported {inr(row.reportedPaise / 100)}</Body>{friend && row.requestablePaise > 0 && <Button title={`Share reminder · ${inr(row.requestablePaise / 100)}`} secondary onPress={() => sendReminder(row.friendId, row.requestablePaise)} />}</Card>; })}</View>
    <Card style={{ gap: 8 }}><Text style={{ color: C.white, fontWeight: '700' }}>Transfer suggestions</Text>{ledger.transfers.length ? ledger.transfers.map((transfer, index) => <Text key={`${transfer.from}-${transfer.to}-${index}`} style={{ color: C.soft }}>{data.friends.find(item => item.id === transfer.from)?.name ?? transfer.from} → {data.profile.name || 'Organiser'} · {inr(transfer.amountPaise / 100)}</Text>) : <Body>No unreported balances need a new request.</Body>}<Body>Suggestions reduce duplicate requests in the current organiser-paid model. Reported amounts stay visible and are excluded from new reminders. No balances are changed automatically.</Body></Card>
    <View style={{ gap: 10 }}><Text style={{ color: C.white, fontSize: 18, fontWeight: '700' }}>Expense history</Text>{sessions.length ? sessions.map(session => <Card key={session.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}><View><Text style={{ color: C.white, fontWeight: '700' }}>{session.merchant}</Text><Text style={{ color: C.muted, fontSize: 12 }}>{session.ref} · {session.lines.length} members</Text></View><Text style={{ color: C.white, fontWeight: '700' }}>{inr(session.total)}</Text></Card>) : <Card><Body>No sessions are linked to this group yet. New splits selected from a group will appear here.</Body></Card>}</View>
  </Page>;
}
