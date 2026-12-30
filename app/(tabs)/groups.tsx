import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Page } from '../../src/components/Page';
import { Avatar, Body, Button, Card, Field, Label, Title } from '../../src/components/ui';
import { useGuild } from '../../src/lib/storage';
import { makeFriendInvitationMessage, makeInvitationReference } from '../../src/lib/invitation';
import { C } from '../../src/theme';
import { Friend, GuildGroup } from '../../src/types';

const colors = ['#E8A5B7', '#8FC4AE', '#A996E9', '#E5B577', '#7FBDD0', '#D08FB5'];

export default function Groups() {
  const { data, update } = useGuild();
  const [modal, setModal] = useState<'friend' | 'group' | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [upi, setUpi] = useState('');
  const [members, setMembers] = useState<string[]>([]);

  const openFriend = (friend?: Friend) => {
    setEditId(friend?.id ?? null);
    setName(friend?.name ?? '');
    setUpi(friend?.upiId ?? '');
    setModal('friend');
  };

  const openGroup = (group?: GuildGroup) => {
    setEditId(group?.id ?? null);
    setName(group?.name ?? '');
    setMembers(group?.memberIds ?? []);
    setModal('group');
  };

  const inviteFriend = async () => {
    void Haptics.selectionAsync().catch(() => {});
    try {
      await Share.share({
        title: 'Invite a friend to GUILD',
        message: makeFriendInvitationMessage(data.profile.name, makeInvitationReference()),
      });
    } catch {
      Alert.alert('Could not open sharing', 'Please try again.');
    }
  };

  const save = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert('Add a name', 'Enter a name to continue.');
      return;
    }

    if (modal === 'friend') {
      const trimmedUpi = upi.trim();
      if (trimmedUpi && !/^[^\s@]+@[^\s@]+$/.test(trimmedUpi)) {
        Alert.alert('Check the UPI ID', 'Enter an ID like name@bank, or leave it blank.');
        return;
      }

      if (editId) {
        update(current => ({
          ...current,
          friends: current.friends.map(friend => friend.id === editId
            ? { ...friend, name: trimmedName, upiId: trimmedUpi, initials: trimmedName[0].toUpperCase() }
            : friend),
        }));
      } else {
        // This is a local storage key, not a backend or account UID.
        const friend: Friend = {
          id: `f${Date.now()}`,
          name: trimmedName,
          upiId: trimmedUpi,
          initials: trimmedName[0].toUpperCase(),
          color: colors[data.friends.length % colors.length],
        };
        update(current => ({ ...current, friends: [...current.friends, friend] }));
      }

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      Alert.alert('Saved on this device', editId
        ? 'Friend details updated.'
        : 'Friend added to your local circle. No online account was created.');
    } else if (modal === 'group') {
      if (editId) {
        update(current => ({
          ...current,
          groups: current.groups.map(group => group.id === editId
            ? { ...group, name: trimmedName, memberIds: members }
            : group),
        }));
      } else {
        update(current => ({
          ...current,
          groups: [...current.groups, { id: `g${Date.now()}`, name: trimmedName, memberIds: members, emoji: '✳' }],
        }));
      }

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      Alert.alert('Group saved', `${trimmedName} is ready to use in a split.`);
    }
    setModal(null);
  };

  const removeFriend = (friendId: string) => Alert.alert(
    'Remove friend?',
    `Remove ${name} from your circle? Existing sessions will stay in your activity.`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          update(current => ({
            ...current,
            friends: current.friends.filter(friend => friend.id !== friendId),
            groups: current.groups.map(group => ({ ...group, memberIds: group.memberIds.filter(id => id !== friendId) })),
          }));
          setModal(null);
        },
      },
    ],
  );

  const removeGroup = (groupId: string) => Alert.alert(
    'Delete group?',
    `Delete ${name}? Friends and previous sessions will remain.`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          update(current => ({ ...current, groups: current.groups.filter(group => group.id !== groupId) }));
          setModal(null);
        },
      },
    ],
  );

  return (
    <Page>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <View style={{ gap: 6 }}>
          <Label>YOUR CIRCLE</Label>
          <Title>Groups</Title>
          <Body>Good company, neatly organised.</Body>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add a friend"
          onPress={() => openFriend()}
          style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: C.violet, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="person-add-outline" size={20} color="white" />
        </Pressable>
      </View>
      <Body style={{ fontSize: 12 }}>Friends and groups are saved on this device. Online account linking is not available.</Body>

      <View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 }}>
          <Text style={{ color: C.white, fontSize: 18, fontWeight: '700' }}>Friends <Text style={{ color: C.muted, fontSize: 14 }}>· {data.friends.length}</Text></Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Invite Friend"
              onPress={inviteFriend}
              style={{ minHeight: 44, paddingHorizontal: 7, flexDirection: 'row', alignItems: 'center', gap: 4 }}
            >
              <Ionicons name="paper-plane-outline" size={15} color={C.purple} />
              <Text style={{ color: C.purple, fontWeight: '700', fontSize: 12 }}>Invite Friend</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add friend"
              onPress={() => openFriend()}
              style={{ minHeight: 44, paddingHorizontal: 7, justifyContent: 'center' }}
            >
              <Text style={{ color: C.purple, fontWeight: '700', fontSize: 12 }}>+ Add</Text>
            </Pressable>
          </View>
        </View>
        {data.friends.length ? data.friends.map(friend => (
          <Pressable key={friend.id} accessibilityRole="button" accessibilityLabel={`Edit ${friend.name}`} onPress={() => openFriend(friend)}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 9, padding: 13 }}>
              <Avatar name={friend.name} color={friend.color} />
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ color: C.white, fontWeight: '700' }}>{friend.name}</Text>
                <Text style={{ color: C.muted, fontSize: 12 }}>{friend.upiId || 'Tap to edit details'}</Text>
              </View>
              <Ionicons name="chevron-forward" color={C.muted} size={18} />
            </Card>
          </Pressable>
        )) : <Card><Body>No friends yet. Add people to start a split.</Body></Card>}
      </View>

      <View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 }}>
          <Text style={{ color: C.white, fontSize: 18, fontWeight: '700' }}>Groups <Text style={{ color: C.muted, fontSize: 14 }}>· {data.groups.length}</Text></Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Create a group" onPress={() => openGroup()} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ color: C.purple, fontWeight: '700' }}>+ New group</Text>
          </Pressable>
        </View>
        {data.groups.length ? data.groups.map(group => (
          <View key={group.id}>
            <Pressable accessibilityRole="button" accessibilityLabel={`Manage ${group.name}`} onPress={() => openGroup(group)}>
            <Card style={{ gap: 13, marginBottom: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: '#A78BFA18', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 22, color: C.purple }}>{group.emoji}</Text>
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={{ color: C.white, fontWeight: '700' }}>{group.name}</Text>
                  <Text style={{ color: C.muted, fontSize: 12 }}>{group.memberIds.length} members · tap to manage</Text>
                </View>
                <Ionicons name="chevron-forward" color={C.muted} size={18} />
              </View>
              <View style={{ flexDirection: 'row', paddingLeft: 4 }}>
                {group.memberIds.slice(0, 5).map((id, index) => {
                  const friend = data.friends.find(item => item.id === id);
                  return friend ? <View key={id} style={{ marginLeft: index ? -7 : 0, borderColor: C.surface, borderWidth: 2, borderRadius: 20 }}><Avatar name={friend.name} color={friend.color} size={31} /></View> : null;
                })}
              </View>
            </Card>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/ledger', params: { groupId: group.id } })} style={{ minHeight: 42, alignSelf: 'flex-end', justifyContent: 'center', paddingHorizontal: 10, marginBottom: 6 }}><Text style={{ color: C.purple, fontWeight: '700', fontSize: 12 }}>View ledger →</Text></Pressable>
          </View>
        )) : <Card><Body>Create a group to reuse your favourite split circles.</Body></Card>}
      </View>

      <Modal visible={!!modal} transparent animationType="slide" onRequestClose={() => setModal(null)}>
        <View style={{ flex: 1, backgroundColor: '#0009', justifyContent: 'flex-end' }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={{ backgroundColor: C.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 23, paddingBottom: 32, maxHeight: '90%', gap: 18, borderWidth: 1, borderColor: C.line }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Title style={{ fontSize: 22 }}>{modal === 'friend' ? (editId ? 'Edit friend' : 'Add a friend') : (editId ? 'Edit group' : 'Create a group')}</Title>
                <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => setModal(null)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="close" size={25} color={C.muted} />
                </Pressable>
              </View>
              <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 17 }}>
                <Field label={modal === 'friend' ? 'FRIEND NAME' : 'GROUP NAME'} value={name} onChangeText={setName} placeholder={modal === 'friend' ? 'e.g. Sam' : 'e.g. Weekend crew'} />
                {modal === 'friend' ? <Field label="UPI ID · OPTIONAL" value={upi} onChangeText={setUpi} placeholder="name@bank" /> : (
                  <View style={{ gap: 9 }}>
                    <Label>MEMBERS</Label>
                    {data.friends.map(friend => (
                      <Pressable key={friend.id} accessibilityRole="checkbox" accessibilityState={{ checked: members.includes(friend.id) }} onPress={() => setMembers(current => current.includes(friend.id) ? current.filter(id => id !== friend.id) : [...current, friend.id])} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 5 }}>
                        <Avatar name={friend.name} color={friend.color} size={36} />
                        <Text style={{ color: C.white, flex: 1 }}>{friend.name}</Text>
                        <Ionicons name={members.includes(friend.id) ? 'checkbox' : 'square-outline'} size={22} color={members.includes(friend.id) ? C.purple : C.muted} />
                      </Pressable>
                    ))}
                  </View>
                )}
                {editId && modal === 'friend' && <Pressable accessibilityRole="button" onPress={() => removeFriend(editId)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: C.red, fontWeight: '700' }}>Remove friend</Text></Pressable>}
                {editId && modal === 'group' && <Pressable accessibilityRole="button" onPress={() => removeGroup(editId)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: C.red, fontWeight: '700' }}>Delete group</Text></Pressable>}
              </ScrollView>
              {modal === 'group' && editId && <Button secondary title="Select from Phone Contacts" icon="▣" onPress={() => {
                const selectedGroupId = editId;
                setModal(null);
                router.push({ pathname: '/contacts', params: { groupId: selectedGroupId } });
              }} />}
              <Button title="Save changes" onPress={save} />
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </Page>
  );
}
