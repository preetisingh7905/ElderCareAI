import React, { useCallback, useState } from 'react';
import { Alert, Linking, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Screen, H, P, Card, BigButton, ErrorBox } from '../components/UI';
import { store } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { tx } from '../i18n';
import { C } from '../theme';

export default function CheckIn() {
  const { user } = useAuth();
  const [hist, setHist] = useState([]);
  const [err, setErr] = useState(null);
  const load = useCallback(() => { setErr(null); store.list('checkins').then(setHist).catch((e) => setErr(e.message)); }, []);
  useFocusEffect(load);

  // Parivaar ke saare contacts ke liye SMS taiyaar karta hai. Bhejne ke liye user "Send" dabata hai.
  const smsFamily = async (status) => {
    const contacts = await store.list('family');
    if (!contacts.length) return Alert.alert('Contact nahi mila', 'Pehle Parivaar mein kam se kam ek contact jodein.');
    const nums = contacts.map((c) => c.phone).join(',');
    const body = encodeURIComponent(`${user.name}: ${tx(status)} (ElderCare AI)`);
    Linking.openURL(`sms:${nums}${Platform.OS === 'ios' ? '&' : '?'}body=${body}`);
  };

  const send = async (status) => {
    try {
      setHist(await store.add('checkins', { status, t: new Date().toLocaleString('en-IN') }));
      Alert.alert('Darj ho gaya', 'Kya parivaar ko SMS bhejna hai?', [
        { text: 'Abhi nahi' },
        { text: 'Haan, SMS bhejein', onPress: () => smsFamily(status) },
      ]);
    } catch (e) { Alert.alert('Nahi gaya', e.message); }
  };

  return (
    <Screen>
      <H>Aaj aap kaisa mehsoos kar rahe hain?</H>
      <BigButton label="🙂  Main theek hoon" color={C.ok} onPress={() => send('Theek hoon')} />
      <BigButton label="😐  Thoda kamzor hoon" color={C.accent} textColor={C.ink} onPress={() => send('Thoda kamzor')} />
      <BigButton label="😟  Tabiyat kharab hai" color={C.danger} onPress={() => send('Tabiyat kharab')} />
      {err && <ErrorBox message={err} onRetry={load} />}
      <H style={{ marginTop: 20 }}>Pichhle check-in</H>
      {hist.length === 0 && <P>Abhi koi check-in nahi hai.</P>}
      {[...hist].reverse().slice(0, 7).map((h) => <Card key={h.id}><P style={{ color: C.ink }}>{h.status}</P><P>{h.t}</P></Card>)}
    </Screen>
  );
}
