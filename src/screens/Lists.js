import React, { useCallback, useState } from 'react';
import { Alert, View, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Screen, P, Field, Card, BigButton, Loading, ErrorBox } from '../components/UI';
import { store } from '../api/api';
import { parseTime, parseDateTime, scheduleDaily, scheduleOnce, cancelReminder } from '../notify';
import { C } from '../theme';

// Ek hi component se Dawai, Appointment aur Family teeno screens banti hain.
function makeList({ key, fields, title, sub, empty, addLabel, validate, onAdd }) {
  return function ListScreen() {
    const [items, setItems] = useState([]);
    const [form, setForm] = useState({});
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState(null);

    const load = useCallback(() => {
      setLoading(true); setErr(null);
      store.list(key).then(setItems).catch((e) => setErr(e.message)).finally(() => setLoading(false));
    }, []);
    useFocusEffect(load);

    const save = async () => {
      if (busy) return;
      if (fields.some((f) => !form[f.k])) return Alert.alert('Check karein', 'Sab jaankari bharein.');
      const v = validate && validate(form);
      if (v) return Alert.alert('Check karein', v);
      setBusy(true);
      try {
        const extra = onAdd ? await onAdd(form) : {};
        setItems(await store.add(key, { ...form, ...extra }));
        setForm({}); setOpen(false);
      } catch (e) { Alert.alert('Save nahi hua', e.message); }
      setBusy(false);
    };
    const del = (it) => Alert.alert('Hatayein?', 'Kya aap ise hatana chahte hain?', [
      { text: 'Nahi' },
      { text: 'Haan, hatayein', style: 'destructive', onPress: async () => {
        try { await cancelReminder(it.nid); setItems(await store.remove(key, it.id)); }
        catch (e) { Alert.alert('Nahi hata', e.message); }
      } },
    ]);

    if (loading) return <Screen><Loading /></Screen>;
    return (
      <Screen>
        {err && <ErrorBox message={err} onRetry={load} />}
        {open ? (
          <Card>
            {fields.map((f) => (
              <Field key={f.k} label={f.label} keyboardType={f.kb} value={form[f.k] || ''} onChangeText={(v) => setForm({ ...form, [f.k]: v })} />
            ))}
            <BigButton label={busy ? 'Save ho raha hai...' : 'Save karein'} onPress={save} color={C.ok} />
            <BigButton label="Wapas" onPress={() => setOpen(false)} color="#fff" textColor={C.primary} style={{ borderWidth: 2, borderColor: C.primary }} />
          </Card>
        ) : (
          <BigButton label={'+  ' + addLabel} onPress={() => setOpen(true)} />
        )}
        {!err && items.length === 0 && !open && <P style={{ textAlign: 'center', marginTop: 24 }}>{empty}</P>}
        {items.map((it) => (
          <Card key={it.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 24, fontWeight: '700', color: C.ink }}>{it[title]}</Text>
              <P>{sub(it)}</P>
            </View>
            <BigButton label="Hatayein" onPress={() => del(it)} color={C.danger} style={{ minHeight: 48, marginVertical: 0 }} />
          </Card>
        ))}
      </Screen>
    );
  };
}

export const Medicine = makeList({
  key: 'medicines', title: 'name', addLabel: 'Nayi dawai jodein', empty: 'Abhi koi dawai nahi judi hai.',
  fields: [
    { k: 'name', label: 'Dawai ka naam' },
    { k: 'dose', label: 'Kitni matra (jaise 1 goli)' },
    { k: 'time', label: 'Roz ka samay (24 ghante, jaise 08:00 ya 20:30)' },
  ],
  validate: (f) => (parseTime(f.time) ? null : 'Samay is tarah likhein: 08:00 ya 20:30'),
  onAdd: async (f) => ({ nid: await scheduleDaily('💊 Dawai ka samay', `${f.name} - ${f.dose}`, parseTime(f.time)) }),
  sub: (i) => `${i.dose} • roz ${i.time} baje`,
});

export const Appointments = makeList({
  key: 'appointments', title: 'doctor', addLabel: 'Naya appointment jodein', empty: 'Koi appointment nahi hai.',
  fields: [
    { k: 'doctor', label: 'Doctor / Hospital ka naam' },
    { k: 'date', label: 'Tareekh (jaise 05-12-2026)' },
    { k: 'time', label: 'Samay (24 ghante, jaise 10:30)' },
  ],
  validate: (f) => (parseDateTime(f.date, f.time) ? null : 'Tareekh 05-12-2026 aur samay 10:30 jaise likhein.'),
  onAdd: async (f) => {
    const when = parseDateTime(f.date, f.time);
    return { nid: await scheduleOnce('📅 Doctor ke paas jana hai', `${f.doctor}, ${f.time} baje`, new Date(when.getTime() - 3600000)) };
  },
  sub: (i) => `${i.date} • ${i.time} (1 ghante pehle yaad dilayenge)`,
});

export const Family = makeList({
  key: 'family', title: 'name', addLabel: 'Parivaar ka sadasya jodein', empty: 'Emergency ke liye kam se kam ek contact jodein.',
  fields: [{ k: 'name', label: 'Naam' }, { k: 'phone', label: 'Phone number', kb: 'phone-pad' }, { k: 'rel', label: 'Rishta (jaise beta)' }],
  validate: (f) => (/^\d{10}$/.test(f.phone.trim()) ? null : 'Phone number 10 anko ka hona chahiye.'),
  sub: (i) => `${i.rel} • ${i.phone}`,
});
