import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Contacts from 'expo-contacts/legacy';
import { Page } from '../src/components/Page';
import { Avatar, Body, Button, Card, Field, Label, Title } from '../src/components/ui';
import { useGuild } from '../src/lib/storage';
import { contactPhoneNumbers, normalizePhoneNumber } from '../src/lib/phone';
import { C } from '../src/theme';
import type { Friend } from '../src/types';

type ContactRow = Awaited<ReturnType<typeof Contacts.getContactsAsync>>['data'][number];
type AccessState = 'loading' | 'granted' | 'denied' | 'blocked' | 'error';
const BATCH_SIZE = 250;
const FRIEND_COLORS = ['#E8A5B7', '#8FC4AE', '#A996E9', '#E5B577', '#7FBDD0', '#D08FB5'];

export default function ContactPicker() {
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const { data, update } = useGuild();
  const [access, setAccess] = useState<AccessState>('loading');
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  const group = data.groups.find(item => item.id === groupId);
  const loadContacts = async () => {
    setAccess('loading');
    try {
      const permission = await Contacts.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        setAccess(permission.canAskAgain ? 'denied' : 'blocked');
        return;
      }

      const all: ContactRow[] = [];
      let offset = 0;
      while (true) {
        const page = await Contacts.getContactsAsync({
          fields: [Contacts.Fields.ID, Contacts.Fields.Name, Contacts.Fields.PhoneNumbers],
          sort: Contacts.SortTypes.FirstName,
          pageSize: BATCH_SIZE,
          pageOffset: offset,
        });
        all.push(...page.data);
        if (!page.hasNextPage || page.data.length === 0) break;
        offset += page.data.length;
      }
      setContacts(all.filter(item => item.name?.trim()));
      setAccess('granted');
    } catch {
      setAccess('error');
    }
  };

  useEffect(() => { void loadContacts(); }, []);

  const filtered = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase();
    if (!needle) return contacts;
    return contacts.filter(contact => contact.name.toLocaleLowerCase().includes(needle)
      || contact.phoneNumbers?.some(phone => phone.number?.toLocaleLowerCase().includes(needle)));
  }, [contacts, search]);

  const toggle = (contact: ContactRow) => setSelected(current => ({ ...current, [contact.id]: !current[contact.id] }));

  const addSelected = () => {
    if (!groupId || !group) {
      Alert.alert('Group unavailable', 'Return to Groups and open a saved group before adding contacts.');
      return;
    }
    const chosen = contacts.filter(contact => selected[contact.id]);
    if (chosen.length === 0) return;
    setSaving(true);

    let added = 0;
    let alreadyInGroup = 0;
    update(current => {
      const target = current.groups.find(item => item.id === groupId);
      if (!target) return current;

      const friends = [...current.friends];
      const memberIds = [...target.memberIds];
      const seenNumbers = new Set<string>();
      for (const contact of chosen) {
        const normalizedNumbers = contactPhoneNumbers(contact.phoneNumbers);
        const primaryNumber = contact.phoneNumbers?.find(phone => phone.isPrimary)?.number
          ?? contact.phoneNumbers?.[0]?.number;
        const normalizedPrimary = primaryNumber ? normalizePhoneNumber(primaryNumber) ?? undefined : undefined;
        const duplicateNumber = normalizedNumbers.find(number => seenNumbers.has(number));
        if (duplicateNumber) continue;
        normalizedNumbers.forEach(number => seenNumbers.add(number));

        const existing = friends.find(friend => friend.contactId === contact.id
          || (normalizedNumbers.length > 0 && friend.phoneNumber
            && normalizedNumbers.includes(normalizePhoneNumber(friend.phoneNumber) ?? '')));
        const friend: Friend = existing ?? {
          id: `contact-${contact.id}`,
          contactId: contact.id,
          name: contact.name.trim(),
          phoneNumber: normalizedPrimary,
          initials: contact.name.trim().slice(0, 1).toUpperCase(),
          color: FRIEND_COLORS[friends.length % FRIEND_COLORS.length],
        };
        if (!existing) friends.push(friend);
        if (memberIds.includes(friend.id)) alreadyInGroup += 1;
        else {
          memberIds.push(friend.id);
          added += 1;
        }
      }

      return {
        ...current,
        friends,
        groups: current.groups.map(item => item.id === groupId ? { ...item, memberIds } : item),
      };
    });

    setSaving(false);
    Alert.alert('Contacts added', `${added} added to ${group.name}${alreadyInGroup ? ` · ${alreadyInGroup} already in this group` : ''}.`);
    router.back();
  };

  return (
    <Page style={{ gap: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to group" onPress={() => router.back()} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="arrow-back" size={23} color={C.white} />
        </Pressable>
        <View style={{ flex: 1, gap: 4 }}><Label>ADD TO {group?.name ?? 'GROUP'}</Label><Title style={{ fontSize: 24 }}>Phone contacts</Title></View>
      </View>

      {access === 'loading' && <Card style={{ alignItems: 'center', gap: 10, padding: 24 }}><Text style={{ color: C.white, fontWeight: '700' }}>Loading contacts…</Text><Body style={{ textAlign: 'center' }}>Only contacts you select are saved to GUILD.</Body></Card>}
      {(access === 'denied' || access === 'blocked') && <Card style={{ gap: 12 }}>
        <Text style={{ color: C.white, fontWeight: '700' }}>Contact access is off</Text>
        <Body>{access === 'blocked' ? 'Enable Contacts access in Android settings to choose group members.' : 'Allow access to choose one or more contacts. GUILD only saves contacts you select.'}</Body>
        {access === 'denied' && <Button title="Allow contacts" onPress={() => { void loadContacts(); }} />}
        {access === 'blocked' && <Button title="Open Android settings" onPress={() => { void Linking.openSettings().catch(() => Alert.alert('Settings unavailable', 'Open GUILD settings from Android Settings.')); }} />}
      </Card>}
      {access === 'error' && <Card style={{ gap: 12 }}><Text style={{ color: C.white, fontWeight: '700' }}>Contacts could not be loaded</Text><Body>Check contact access and try again.</Body><Button title="Try again" onPress={() => { void loadContacts(); }} /></Card>}

      {access === 'granted' && <>
        <Field label="SEARCH CONTACTS" value={search} onChangeText={setSearch} placeholder="Name or phone number" />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Label>{filtered.length} CONTACTS</Label>
          <Text style={{ color: C.purple, fontSize: 12, fontWeight: '700' }}>{Object.values(selected).filter(Boolean).length} selected</Text>
        </View>
        {filtered.length === 0 ? <Card><Body>No matching contacts.</Body></Card> : filtered.map(contact => {
          const phones = contact.phoneNumbers?.map(phone => phone.number).filter((number): number is string => !!number) ?? [];
          const isSelected = !!selected[contact.id];
          return <Pressable key={contact.id} accessibilityRole="checkbox" accessibilityState={{ checked: isSelected }} onPress={() => toggle(contact)}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderColor: isSelected ? C.purple : C.line, backgroundColor: isSelected ? '#211A31' : C.surface }}>
              <Avatar name={contact.name} color={C.purple} size={42} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ color: C.white, fontWeight: '700' }} numberOfLines={1}>{contact.name}</Text>
                <Text style={{ color: C.muted, fontSize: 12 }} numberOfLines={2}>{phones.length ? phones.slice(0, 3).join(' · ') : 'No phone number'}</Text>
              </View>
              <Ionicons name={isSelected ? 'checkbox' : 'square-outline'} size={22} color={isSelected ? C.purple : C.muted} />
            </Card>
          </Pressable>;
        })}
        <Button title={`Add ${Object.values(selected).filter(Boolean).length || ''} to ${group?.name ?? 'group'}`} disabled={saving || Object.values(selected).every(value => !value)} onPress={addSelected} />
      </>}
    </Page>
  );
}
