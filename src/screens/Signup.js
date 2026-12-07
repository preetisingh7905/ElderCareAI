import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Screen, Field, BigButton } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signup } = useAuth();
  const [f, setF] = useState({ name: '', phone: '', age: '', password: '' });
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const go = async () => {
    if (!f.name || f.phone.length !== 10 || f.password.length < 4) return Alert.alert('Check karein', 'Naam, 10 anko ka phone aur kam se kam 4 akshar ka password bharein.');
    try { await signup(f); } catch (e) { Alert.alert('Account nahi bana', e.message); }
  };
  return (
    <Screen>
      <Field label="Poora naam" value={f.name} onChangeText={set('name')} />
      <Field label="Phone number" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" maxLength={10} />
      <Field label="Umar" value={f.age} onChangeText={set('age')} keyboardType="number-pad" maxLength={3} />
      <Field label="Password" value={f.password} onChangeText={set('password')} secureTextEntry />
      <BigButton label="Account banayein" onPress={go} />
    </Screen>
  );
}
