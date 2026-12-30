import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { Alert, Linking, Share, Text, View } from 'react-native';
import { Page } from '../src/components/Page';
import { Body, Button, Card, Label, Title } from '../src/components/ui';
import { makeRequestUpiUri } from '../src/lib/request';
import { inr } from '../src/lib/split';
import { C } from '../src/theme';

export default function PaymentRequestScreen() {
  const params = useLocalSearchParams<{ ref?: string; session?: string; member?: string; organiser?: string; vpa?: string; original?: string; amount?: string; remaining?: string }>();
  const details = useMemo(() => ({
    sessionRef: params.ref ?? '', sessionName: params.session ?? 'GUILD session', memberName: params.member ?? 'Friend', organiserName: params.organiser ?? 'GUILD organiser', organiserVpa: params.vpa,
    originalAmount: Number(params.original), amountRequested: Number(params.amount), remainingAmount: Number(params.remaining),
  }), [params.amount, params.member, params.organiser, params.original, params.remaining, params.ref, params.session, params.vpa]);
  const valid = !!details.sessionRef && Number.isFinite(details.originalAmount) && Number.isFinite(details.amountRequested) && details.amountRequested > 0 && details.amountRequested <= details.originalAmount && Number.isFinite(details.remainingAmount) && details.remainingAmount >= 0;

  const openUpi = async () => {
    try { const uri = makeRequestUpiUri(details); await Linking.openURL(uri); }
    catch (error) { Alert.alert('Could not open a UPI app', error instanceof Error ? error.message : 'Check that a UPI app is installed and try again.'); }
  };
  const report = async () => {
    try { await Share.share({ title: `Payment report · ${details.sessionRef}`, message: `I’m reporting a payment of ${inr(details.amountRequested)} for ${details.sessionName} (${details.sessionRef}). This is a report only and is not proof of settlement. Please confirm it with your organiser.` }); }
    catch { Alert.alert('Could not open sharing', 'Please tell your organiser directly.'); }
  };

  if (!valid) return <Page><Title>Request details unavailable</Title><Body>This request is incomplete or its amount is invalid. Ask the organiser to share it again.</Body><Button title="Back" secondary onPress={() => router.back()} /></Page>;
  return <Page>
    <View style={{ gap: 8 }}><Label>GUILD · PAYMENT REQUEST</Label><Title>Review before paying</Title><Body>This is a payment request, not a payment confirmation. Check the recipient and amount in your UPI app.</Body></View>
    <Card style={{ gap: 14 }}><View><Label>SESSION</Label><Text style={{ color: C.white, fontSize: 19, fontWeight: '700', marginTop: 5 }}>{details.sessionName}</Text><Text selectable style={{ color: C.muted, marginTop: 4 }}>Reference {details.sessionRef}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.soft }}>Original share</Text><Text style={{ color: C.white, fontWeight: '700' }}>{inr(details.originalAmount)}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.soft }}>Requested now</Text><Text style={{ color: C.white, fontWeight: '800', fontSize: 18 }}>{inr(details.amountRequested)}</Text></View><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.soft }}>Remaining after this request</Text><Text style={{ color: C.white, fontWeight: '700' }}>{inr(details.remainingAmount)}</Text></View><View style={{ borderTopColor: C.line, borderTopWidth: 1, paddingTop: 12, gap: 5 }}><Label>PAY TO · {details.organiserName}</Label><Text selectable style={{ color: C.white, fontSize: 16, fontWeight: '700' }}>{details.organiserVpa || 'Ask the organiser for a UPI ID'}</Text><Text selectable style={{ color: C.soft }}>Amount to enter: ₹{details.amountRequested.toFixed(2)}</Text><Body>Long-press a value to copy it on Android.</Body></View></Card>
    <Button title="OPEN UPI APP" icon="↗" disabled={!details.organiserVpa} onPress={openUpi} />
    <Button title="Report payment to organiser" secondary onPress={report} />
    <Body>Authorise the payment yourself in your UPI app. Returning to GUILD or reporting payment does not verify settlement. The organiser can record your report separately.</Body>
  </Page>;
}
