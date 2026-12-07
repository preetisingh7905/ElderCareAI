import React, { useCallback, useState } from 'react';
import { Alert, Linking, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Screen, H, P, Field, Card, BigButton, Loading, ErrorBox } from '../components/UI';
import { getSchemes, getSathi } from '../api/api';
import { C } from '../theme';

function useData(fn) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const load = useCallback(() => {
    setLoading(true); setErr(null);
    fn().then(setData).catch((e) => setErr(e.message)).finally(() => setLoading(false));
  }, []);
  useFocusEffect(load);
  return { data, loading, err, load };
}

export function Gov() {
  const { data, loading, err, load } = useData(getSchemes);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const list = data.filter((s) => (s.name + s.benefit).toLowerCase().includes(q.trim().toLowerCase()));
  if (loading) return <Screen><Loading /></Screen>;
  return (
    <Screen>
      {err && <ErrorBox message={err} onRetry={load} />}
      <Field label="Yojana khojein" value={q} onChangeText={setQ} placeholder="jaise pension" />
      {list.length === 0 && !err && <P>Koi yojana nahi mili.</P>}
      {list.map((s) => (
        <Card key={s.id}>
          <Text style={{ fontSize: 22, fontWeight: '700', color: C.ink }}>{s.name}</Text>
          <P>{s.benefit}</P>
          {open === s.id ? (
            <>
              <P style={{ color: C.ink, fontWeight: '600', marginTop: 8 }}>Kaun le sakta hai</P><P>{s.who}</P>
              <P style={{ color: C.ink, fontWeight: '600', marginTop: 8 }}>Kaise aavedan karein</P><P>{s.how}</P>
              <BigButton label={s.url.startsWith('tel:') ? '📞  Call karein' : '🌐  Official website kholein'}
                onPress={() => Linking.openURL(s.url).catch(() => Alert.alert('Nahi khul paya'))} color={C.ok} />
              <P style={{ fontSize: 16 }}>Pakki jaankari ke liye official site dekhein.</P>
              <BigButton label="Band karein" onPress={() => setOpen(null)} color="#fff" textColor={C.primary} style={{ borderWidth: 2, borderColor: C.primary }} />
            </>
          ) : <BigButton label="Poori jaankari" onPress={() => setOpen(s.id)} />}
        </Card>
      ))}
    </Screen>
  );
}

export function Sathi() {
  const { data, loading, err, load } = useData(getSathi);
  const [joined, setJoined] = useState([]);
  useFocusEffect(useCallback(() => {
    AsyncStorage.getItem('sathi_joined').then((v) => setJoined(JSON.parse(v || '[]'))).catch(() => {});
  }, []));
  const toggle = async (id) => {
    const n = joined.includes(id) ? joined.filter((x) => x !== id) : [...joined, id];
    setJoined(n); await AsyncStorage.setItem('sathi_joined', JSON.stringify(n));
  };
  if (loading) return <Screen><Loading /></Screen>;
  return (
    <Screen>
      {err && <ErrorBox message={err} onRetry={load} />}
      <H>Apne aas-paas ke sathi</H>
      {data.map((g) => {
        const on = joined.includes(g.id);
        return (
          <Card key={g.id}>
            <Text style={{ fontSize: 22, fontWeight: '700', color: C.ink }}>{g.name}</Text>
            <P>{g.desc}</P>
            <P style={{ color: C.ink }}>🕐 {g.when}</P>
            <BigButton label={on ? '✅ Aap judey hain (chhodein)' : 'Judein'} onPress={() => toggle(g.id)} color={on ? '#fff' : C.ok} textColor={on ? C.ok : '#fff'} style={on ? { borderWidth: 2, borderColor: C.ok } : null} />
          </Card>
        );
      })}
    </Screen>
  );
}
