import React, { useState } from 'react';
import { Alert, Linking, Platform, Pressable, Text } from 'react-native';
import * as Location from 'expo-location';
import { Screen, P, BigButton } from '../components/UI';
import { store, sendSOS } from '../api/api';
import { C } from '../theme';

async function getMapLink() {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    const p = await Location.getCurrentPositionAsync({});
    return `https://maps.google.com/?q=${p.coords.latitude},${p.coords.longitude}`;
  } catch { return null; }
}

export default function SOS() {
  const [sent, setSent] = useState(false);
  const [link, setLink] = useState(null);
  const [first, setFirst] = useState(null);

  const trigger = () => Alert.alert('Emergency?', 'Kya aap sach mein madad chahte hain?', [
    { text: 'Nahi' },
    { text: 'Haan, bhejein', style: 'destructive', onPress: async () => {
      const contacts = await store.list('family');
      if (!contacts.length) return Alert.alert('Contact nahi mila', 'Pehle Parivaar mein kam se kam ek contact jodein.');
      const l = await getMapLink();
      try { await sendSOS(contacts, l); setLink(l); setFirst(contacts[0]); setSent(true); }
      catch { Alert.alert('Dikkat', 'Sandesh nahi ja paya. Seedha 112 par call karein.'); }
    } },
  ]);

  const sms = () => {
    const body = encodeURIComponent('Mujhe madad chahiye! ' + (link ? 'Meri location: ' + link : ''));
    Linking.openURL(`sms:${first.phone}${Platform.OS === 'ios' ? '&' : '?'}body=${body}`);
  };

  return (
    <Screen>
      <Pressable onPress={trigger} accessibilityRole="button" accessibilityLabel="Emergency SOS bhejein"
        style={{ alignSelf: 'center', width: 240, height: 240, borderRadius: 120, backgroundColor: C.danger, alignItems: 'center', justifyContent: 'center', marginVertical: 24, borderWidth: 8, borderColor: '#FFCDD2' }}>
        <Text style={{ color: '#fff', fontSize: 48, fontWeight: '800' }}>SOS</Text>
      </Pressable>
      <P style={{ textAlign: 'center' }}>
        {sent ? (link ? '✅ Sandesh aur aapki location tayyar hai.' : '✅ Sandesh bheja gaya (location nahi mili).') : 'Dabane par aapke parivaar ko turant khabar jayegi.'}
      </P>
      {sent && first && <BigButton label={`💬  ${first.name} ko SMS bhejein`} onPress={sms} color={C.ok} />}
      <BigButton label="📞  Ambulance 108 ko call karein" onPress={() => Linking.openURL('tel:108')} color="#fff" textColor={C.danger} style={{ borderWidth: 2, borderColor: C.danger, marginTop: 16 }} />
      <BigButton label="📞  Police / Emergency 112" onPress={() => Linking.openURL('tel:112')} color="#fff" textColor={C.danger} style={{ borderWidth: 2, borderColor: C.danger }} />
    </Screen>
  );
}