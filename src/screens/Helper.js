import React, { useCallback, useState } from 'react';
import { Alert, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Screen, H, P, Field, Card, BigButton, Loading, ErrorBox } from '../components/UI';
import { store, getHelpers } from '../api/api';
import { parseDateTime } from '../notify';
import { C } from '../theme';

const STATUS = { Pending: C.accent, Confirmed: C.ok, Cancelled: C.danger };

export default function Helper() {
  const [helpers, setHelpers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [sel, setSel] = useState(null);
  const [f, setF] = useState({ hospital: '', date: '', time: '', note: '' });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const load = useCallback(() => {
    setLoading(true); setErr(null);
    Promise.all([getHelpers(), store.list('bookings')])
      .then(([h, b]) => { setHelpers(h); setBookings(b); })
      .catch((e) => setErr(e.message)).finally(() => setLoading(false));
  }, []);
  useFocusEffect(load);

  const book = async () => {
    if (busy) return;
    const when = parseDateTime(f.date, f.time);
    if (!f.hospital.trim()) return Alert.alert('Check karein', 'Hospital ka naam likhein.');
    if (!when) return Alert.alert('Check karein', 'Tareekh 05-12-2026 aur samay 10:30 jaise likhein.');
    if (when <= new Date()) return Alert.alert('Check karein', 'Tareekh aur samay aage ka hona chahiye.');
    setBusy(true);
    try {
      setBookings(await store.add('bookings', {
        helperId: sel.id, helper: sel.name, rate: sel.rate, hospital: f.hospital.trim(),
        date: f.date, time: f.time, note: f.note, status: 'Pending',
      }));
      setSel(null); setF({ hospital: '', date: '', time: '', note: '' });
      Alert.alert('Booking bhej di gayi', 'Sahayak ke confirm karne par status "Confirmed" ho jayega.');
    } catch (e) { Alert.alert('Booking nahi hui', e.message); }
    setBusy(false);
  };

  const cancel = (b) => Alert.alert('Booking radd karein?', `${b.helper} • ${b.date}`, [
    { text: 'Nahi' },
    { text: 'Haan, radd karein', style: 'destructive', onPress: async () => {
      try { setBookings(await store.update('bookings', b.id, { status: 'Cancelled' })); }
      catch (e) { Alert.alert('Radd nahi hui', e.message); }
    } },
  ]);

  if (loading) return <Screen><Loading /></Screen>;
  if (sel) return (
    <Screen>
      <H>{sel.name} ko book karein</H>
      <P style={{ marginBottom: 16 }}>{sel.rate} • {sel.area}</P>
      <Field label="Hospital ka naam" value={f.hospital} onChangeText={(v) => setF({ ...f, hospital: v })} />
      <Field label="Tareekh (jaise 05-12-2026)" value={f.date} onChangeText={(v) => setF({ ...f, date: v })} />
      <Field label="Samay (24 ghante, jaise 10:30)" value={f.time} onChangeText={(v) => setF({ ...f, time: v })} />
      <Field label="Koi zaroori baat (zaroori nahi)" value={f.note} onChangeText={(v) => setF({ ...f, note: v })} />
      <BigButton label={busy ? 'Bhej rahe hain...' : 'Booking bhejein'} onPress={book} color={C.ok} />
      <BigButton label="Wapas" onPress={() => setSel(null)} color="#fff" textColor={C.primary} style={{ borderWidth: 2, borderColor: C.primary }} />
    </Screen>
  );

  return (
    <Screen>
      {err && <ErrorBox message={err} onRetry={load} />}
      <H>Sahayak chunein</H>
      {helpers.map((h) => (
        <Card key={h.id}>
          <Text style={{ fontSize: 24, fontWeight: '700', color: C.ink }}>{h.name}</Text>
          <P>Anubhav: {h.exp} • {h.area}</P>
          <P style={{ color: C.ink, fontWeight: '600' }}>{h.rate}</P>
          <P>{h.verified ? '✅ Verification poora' : '⏳ Verification baaki'}</P>
          <BigButton label="Book karein" onPress={() => setSel(h)} color={C.primary} />
        </Card>
      ))}
      <H style={{ marginTop: 20 }}>Meri bookings</H>
      {bookings.length === 0 && <P>Abhi koi booking nahi hai.</P>}
      {[...bookings].reverse().map((b) => (
        <Card key={b.id}>
          <Text style={{ fontSize: 22, fontWeight: '700', color: C.ink }}>{b.helper}</Text>
          <P>{b.hospital}</P>
          <P>{b.date} • {b.time}</P>
          <P style={{ color: STATUS[b.status] || C.mute, fontWeight: '700' }}>Status: {b.status}</P>
          {b.status !== 'Cancelled' && <BigButton label="Booking radd karein" onPress={() => cancel(b)} color={C.danger} />}
        </Card>
      ))}
    </Screen>
  );
}
