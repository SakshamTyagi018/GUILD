import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page } from '../../src/components/Page';
import { Body, Card, Label, Title } from '../../src/components/ui';
import { useGuild } from '../../src/lib/storage';
import { contributionSummary } from '../../src/lib/flexpay';
import { inr } from '../../src/lib/split';
import { C } from '../../src/theme';
export default function Activity(){const {data}=useGuild();const rows=[...data.sessions].sort((a,b)=>b.createdAt.localeCompare(a.createdAt));return <Page><View style={{gap:6}}><Label>YOUR MONEY, IN SYNC</Label><Title>Activity</Title><Body>Every split, request and update in one place.</Body></View>{rows.length?rows.map(s=><Pressable key={s.id} onPress={()=>router.push(`/session/${s.id}`)}><Card style={{flexDirection:'row',alignItems:'center',gap:13}}><View style={{width:42,height:42,borderRadius:14,backgroundColor:'#A78BFA18',alignItems:'center',justifyContent:'center'}}><Ionicons name="receipt-outline" size={20} color={C.purple}/></View><View style={{flex:1,gap:4}}><Text style={{color:C.white,fontWeight:'700'}}>{s.merchant}</Text><Text style={{color:C.muted,fontSize:12}}>{s.ref} · {inr(s.lines.reduce((sum,line)=>sum+contributionSummary(line).verifiedPaise,0)/100)} verified · {s.lines.filter(line=>contributionSummary(line).status==='fullySettled').length}/{s.lines.length} settled</Text></View><Text style={{color:C.white,fontWeight:'700'}}>{inr(s.total)}</Text></Card></Pressable>):<Card style={{alignItems:'center',padding:28,gap:10}}><Text style={{fontSize:32}}>◷</Text><Text style={{color:C.white,fontWeight:'700'}}>It’s all quiet for now</Text><Body style={{textAlign:'center'}}>Your group activity will show up here after your first split.</Body></Card>}</Page>}
