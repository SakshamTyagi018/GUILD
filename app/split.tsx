import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Page } from '../src/components/Page';
import { Avatar, Body, Button, Card, Field, Label, Title } from '../src/components/ui';
import { useGuild } from '../src/lib/storage';
import { equalSplit, inr, validateShares } from '../src/lib/split';
import { itemWiseSplit, percentageSplit } from '../src/lib/splitModes';
import { merchantNameFromUpiDetails } from '../src/lib/upi';
import { C } from '../src/theme';
import type { BillItem, Session, SplitMode } from '../src/types';

type QrDetails = { payeeName?: string; vpa?: string; amount?: number };

export default function SplitScreen() {
  const params = useLocalSearchParams<{ qr?: string }>();
  const { data, update } = useGuild();
  const qr = useMemo<QrDetails>(() => {
    if (!params.qr) return {};
    try { return JSON.parse(params.qr) as QrDetails; } catch { return {}; }
  }, [params.qr]);
  const [merchant, setMerchant] = useState(merchantNameFromUpiDetails(qr));
  const [amountText, setAmountText] = useState(qr.amount ? String(qr.amount) : '');
  const [selected, setSelected] = useState<string[]>([]);
  const [custom, setCustom] = useState(false);
  const [shares, setShares] = useState<Record<string, number>>({});
  const [mode, setMode] = useState<SplitMode>('equal');
  const [groupId, setGroupId] = useState<string | undefined>();
  const [percentages, setPercentages] = useState<Record<string, string>>({});
  const [items, setItems] = useState<BillItem[]>([]);
  const [itemName, setItemName] = useState('');
  const [itemAmount, setItemAmount] = useState('');
  const [itemQuantity, setItemQuantity] = useState('1');
  const [itemFriendIds, setItemFriendIds] = useState<string[]>([]);
  const [taxText, setTaxText] = useState('0');

  const total = Number(amountText);
  useEffect(() => {
    if (custom || !Number.isFinite(total) || total < 0 || selected.length === 0) return;
    const next = equalSplit(total, selected).reduce<Record<string, number>>((result, share) => {
      result[share.id] = share.cents / 100;
      return result;
    }, {});
    setShares(next);
  }, [custom, total, selected]);

  const allocation = useMemo(() => {
    if (!Number.isFinite(total) || total <= 0 || selected.length === 0) return null;
    try {
      if (mode === 'equal') return equalSplit(total, selected).map(share => ({ id: share.id, amount: share.cents / 100 }));
      if (mode === 'custom') {
        const customShares = Object.fromEntries(selected.map(id => [id, shares[id] ?? 0]));
        if (!validateShares(total, customShares)) return null;
        return selected.map(id => ({ id, amount: Math.round((customShares[id] ?? 0) * 100) / 100 }));
      }
      const result = mode === 'percentage'
        ? percentageSplit(total, selected.map(id => ({ id, percentage: Number(percentages[id] ?? '0') })))
        : itemWiseSplit(total, items, Number(taxText), selected);
      return result.map(share => ({ id: share.id, amount: share.cents / 100 }));
    } catch { return null; }
  }, [items, mode, percentages, selected, shares, taxText, total]);
  const valid = allocation !== null;
  const toggle = (id: string) => setSelected(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  const updateShare = (id: string, value: string) => setShares(current => ({ ...current, [id]: value === '' ? 0 : Number(value) }));
  const selectGroup = (id: string) => {
    const group = data.groups.find(item => item.id === id);
    if (!group) return;
    setGroupId(group.id);
    setSelected(group.memberIds.filter(friendId => data.friends.some(friend => friend.id === friendId)));
  };
  const addBillItem = () => {
    const price = Number(itemAmount);
    const quantity = Number(itemQuantity);
    if (!itemName.trim() || !Number.isFinite(price) || price <= 0 || !Number.isSafeInteger(quantity) || quantity < 1 || itemFriendIds.length === 0 || itemFriendIds.some(id => !selected.includes(id))) {
      Alert.alert('Add an item', 'Enter a name, a price, a whole-number quantity, and assign the item to selected friends.');
      return;
    }
    setItems(current => [...current, { id: `item-${Date.now()}`, name: itemName.trim(), unitAmount: price, quantity, friendIds: [...itemFriendIds] }]);
    setItemName(''); setItemAmount(''); setItemQuantity('1'); setItemFriendIds([]);
  };

  const createSession = () => {
    if (!valid) {
      Alert.alert('Check the split', 'Enter a bill above zero and make sure member shares add up to the full bill.');
      return;
    }
    const session: Session = {
      id: `s${Date.now()}`,
      ref: `GLD-${Date.now().toString().slice(-6)}`,
      merchant: merchant.trim() || 'Group bill',
      payeeVpa: qr.vpa,
      total: Math.round(total * 100) / 100,
      createdAt: new Date().toISOString(),
      lines: (allocation ?? []).map(share => ({ friendId: share.id, amount: share.amount, state: 'pending' })),
      groupId,
      splitMode: mode,
      ...(mode === 'items' ? { items: items.map(item => ({ ...item })) , tax: Number(taxText) } : {}),
    };
    update(current => ({ ...current, sessions: [session, ...current.sessions] }));
    router.replace(`/session/${session.id}`);
  };

  return <Page>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()}><Ionicons name="arrow-back" size={23} color={C.white} /></Pressable>
      <View style={{ flex: 1 }}><Label>NEW BILL</Label><Title style={{ fontSize: 24 }}>Split the bill</Title></View>
    </View>

    <Card style={{ gap: 16 }}>
      <Field label="Bill total" value={amountText} onChangeText={setAmountText} placeholder="0.00" keyboardType="decimal-pad" />
      <Field label="Merchant or session" value={merchant} onChangeText={setMerchant} placeholder="Dinner, groceries…" />
      {qr.vpa ? <Body>Merchant UPI ID from the scanned QR: {qr.vpa}</Body> : null}
    </Card>

    {data.groups.length > 0 && <View style={{ gap: 11 }}><Label>ADD A GROUP</Label><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{data.groups.map(group => <Pressable key={group.id} onPress={() => selectGroup(group.id)} style={{ paddingHorizontal: 13, paddingVertical: 9, borderRadius: 18, backgroundColor: groupId === group.id ? C.violet : C.elevated, borderColor: C.line, borderWidth: 1 }}><Text style={{ color: C.white, fontWeight: '600' }}>{group.emoji} {group.name}</Text></Pressable>)}</View></View>}

    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Title style={{ fontSize: 19 }}>Who’s in?</Title><Pressable onPress={() => router.push('/(tabs)/groups')}><Text style={{ color: C.purple, fontWeight: '700' }}>Add or edit friends</Text></Pressable></View>
      {data.friends.length === 0 ? <Card><Body>Add a friend first, then return here to create a split.</Body></Card> : data.friends.map(friend => {
        const isSelected = selected.includes(friend.id);
        return <Pressable key={friend.id} accessibilityRole="checkbox" accessibilityState={{ checked: isSelected }} onPress={() => toggle(friend.id)}><Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderColor: isSelected ? C.purple : C.line }}><Avatar name={friend.name} color={friend.color} /><Text style={{ flex: 1, color: C.white, fontWeight: '700' }}>{friend.name}</Text><Ionicons name={isSelected ? 'checkmark-circle' : 'ellipse-outline'} size={23} color={isSelected ? C.purple : C.muted} /></Card></Pressable>;
      })}
    </View>

    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{([['equal', 'Equal'], ['custom', 'Custom'], ['percentage', '% Split'], ['items', 'By item']] as const).map(([value, label]) => <Pressable key={value} onPress={() => { setMode(value); setCustom(value === 'custom'); }} style={{ paddingHorizontal: 13, paddingVertical: 9, borderRadius: 18, backgroundColor: mode === value ? C.violet : C.elevated }}><Text style={{ color: C.white, fontSize: 13, fontWeight: '700' }}>{label}</Text></Pressable>)}</View>
      {mode === 'items' && <Card style={{ gap: 12 }}><Text style={{ color: C.white, fontWeight: '700' }}>Bill items</Text><Field label="Item" value={itemName} onChangeText={setItemName} placeholder="e.g. Shared platter" /><Field label="Unit price" value={itemAmount} onChangeText={setItemAmount} placeholder="0.00" keyboardType="decimal-pad" /><Field label="Quantity" value={itemQuantity} onChangeText={setItemQuantity} placeholder="1" keyboardType="number-pad" /><Label>ASSIGN TO</Label><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>{selected.map(id => { const friend = data.friends.find(person => person.id === id); if (!friend) return null; const assigned = itemFriendIds.includes(id); return <Pressable key={id} onPress={() => setItemFriendIds(current => assigned ? current.filter(value => value !== id) : [...current, id])} style={{ borderRadius: 18, paddingHorizontal: 11, paddingVertical: 8, backgroundColor: assigned ? C.violet : C.elevated }}><Text style={{ color: C.white, fontSize: 12, fontWeight: '600' }}>{assigned ? '✓ ' : ''}{friend.name}</Text></Pressable>; })}</View><Button title="Add item" secondary onPress={addBillItem} />{items.map(item => <View key={item.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}><Text style={{ color: C.soft, flex: 1 }}>{item.name} × {item.quantity} · {item.friendIds.map(id => data.friends.find(person => person.id === id)?.name ?? 'Member').join(', ')}</Text><Text style={{ color: C.white }}>{inr(item.unitAmount * item.quantity)}</Text></View>)}<Field label="Tax / extra charge" value={taxText} onChangeText={setTaxText} placeholder="0.00" keyboardType="decimal-pad" /><Body>Items plus tax must match the entered bill total exactly.</Body></Card>}
      {selected.length === 0 ? <Body>Select friends to see the share breakdown.</Body> : selected.map(id => { const friend = data.friends.find(item => item.id === id); if (!friend) return null; const allocated = allocation?.find(share => share.id === id)?.amount; const editable = mode === 'custom' || mode === 'percentage'; return <Card key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}><Avatar name={friend.name} color={friend.color} size={38} /><Text style={{ flex: 1, color: C.white, fontWeight: '600' }}>{friend.name}</Text>{editable ? <View style={{ width: 100 }}><Field label={mode === 'percentage' ? '%' : '₹'} value={mode === 'percentage' ? (percentages[id] ?? '') : (shares[id] === undefined ? '' : String(shares[id]))} onChangeText={value => mode === 'percentage' ? setPercentages(current => ({ ...current, [id]: value })) : updateShare(id, value)} placeholder="0" keyboardType="decimal-pad" /></View> : <Text style={{ color: C.white, fontWeight: '800' }}>{allocated === undefined ? '—' : inr(allocated)}</Text>}</Card>; })}
      {(mode === 'custom' || mode === 'percentage' || mode === 'items') && selected.length > 0 && !valid && <Body style={{ color: C.amber }}>{mode === 'percentage' ? 'Percentages must add up to exactly 100%.' : mode === 'items' ? 'Items plus tax must equal the bill total, with each item assigned.' : `Member shares need to add up to ${Number.isFinite(total) && total > 0 ? inr(total) : 'the bill total'}.`}</Body>}
    </View>

    <Card style={{ gap: 6 }}><Text style={{ color: C.white, fontWeight: '700' }}>Organiser pays the merchant</Text><Body>GUILD shares each member’s reimbursement obligation. Friends choose and authorise their own payments.</Body></Card>
    <Button title="Review split" icon="↗" disabled={!valid} onPress={createSession} />
  </Page>;
}
