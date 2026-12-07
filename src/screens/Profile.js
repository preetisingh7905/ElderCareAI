import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Screen, H, P, Field, Card, BigButton } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { C } from '../theme';

export default function Profile() {
  const { user, update, logout } = useAuth();
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(user.name);
  const [age, setAge] = useState(String(user.age || ''));
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!name.trim()) return Alert.alert('Check karein', 'Naam likhein.');
    setBusy(true);
    try { await update({ name: name.trim(), age }); setEdit(false); Alert.alert('Save ho gaya', 'Aapki profile badal gayi.'); }
    catch (e) { Alert.alert('Save nahi hua', e.message); }
    setBusy(false);
  };
  const cancel = () => { setName(user.name); setAge(String(user.age || '')); setEdit(false); };

  return (
    <Screen>
      <Card>
        <H>Meri jaankari</H>
        {edit ? (
          <>
            <Field label="Poora naam" value={name} onChangeText={setName} />
            <Field label="Phone number (badal nahi sakte)" value={user.phone} editable={false} />
            <Field label="Umar" value={age} onChangeText={setAge} keyboardType="number-pad" maxLength={3} />
            <BigButton label={busy ? 'Save ho raha hai...' : 'Badlav save karein'} onPress={save} color={C.ok} />
            <BigButton label="Wapas" onPress={cancel} color="#fff" textColor={C.primary} style={{ borderWidth: 2, borderColor: C.primary }} />
          </>
        ) : (
          <>
            <P style={{ color: C.ink, fontSize: 24, fontWeight: '700' }}>{user.name}</P>
            <P>Phone number: {user.phone}</P>
            <P>Umar: {user.age || '-'}</P>
            <BigButton label="Badlav karein" onPress={() => setEdit(true)} />
          </>
        )}
      </Card>
      <BigButton label="Logout" onPress={logout} color={C.danger} />
    </Screen>
  );
}
