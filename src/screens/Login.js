import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { Screen, H, P, Field, BigButton } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { C } from '../theme';

export default function Login({ navigation }) {
  const { login } = useAuth();
  const [phone, setPhone] = useState('');
  const [pw, setPw] = useState('');
  const go = async () => {
    if (!phone || !pw) return Alert.alert('Zaroori', 'Phone number aur password bharein.');
    try { await login(phone.trim(), pw); } catch (e) { Alert.alert('Login nahi hua', e.message); }
  };
  return (
    <Screen>
      <View style={{ height: 50 }} />
      <H style={{ fontSize: 36, color: C.primary }}>ElderCare AI</H>
      <P style={{ marginBottom: 28 }}>Aapka apna saathi. Dawai, doctor aur parivaar, sab ek jagah.</P>
      <Field label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} placeholder="10 anko ka number" />
      <Field label="Password" value={pw} onChangeText={setPw} secureTextEntry placeholder="Password" />
      <BigButton label="Andar jayein" onPress={go} />
      <BigButton label="Naya account banayein" onPress={() => navigation.navigate('Signup')} color="#fff" textColor={C.primary} style={{ borderWidth: 2, borderColor: C.primary }} />
    </Screen>
  );
}
