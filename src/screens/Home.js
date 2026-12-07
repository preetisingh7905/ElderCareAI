import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Screen, H, BigButton } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../i18n';
import { C } from '../theme';

const TILES = [
  ['🎙️', 'voice', 'Voice', C.primary],
  ['💊', 'med', 'Medicine', '#00796B'],
  ['📅', 'doc', 'Appointments', '#5E35B1'],
  ['👨‍👩‍👧', 'fam', 'Family', '#EF6C00'],
  ['🙂', 'ok', 'CheckIn', C.ok],
  ['🏥', 'helper', 'Helper', '#0277BD'],
  ['📜', 'gov', 'Gov', '#6D4C41'],
  ['🤝', 'sathi', 'Sathi', '#AD1457'],
];

export default function Home({ navigation }) {
  const { user } = useAuth();
  const { t } = useLang();
  return (
    <Screen>
      <H style={{ fontSize: 30 }}>{t('hello')}, {user?.name?.split(' ')[0]} 🙏</H>
      <BigButton label={t('sos')} color={C.danger} onPress={() => navigation.navigate('SOS')} style={{ minHeight: 84 }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 8 }}>
        {TILES.map(([icon, key, route, color]) => (
          <Pressable key={route} accessibilityRole="button" accessibilityLabel={t(key)} onPress={() => navigation.navigate(route)}
            style={({ pressed }) => ({ width: '48%', minHeight: 140, borderRadius: 16, backgroundColor: color, padding: 14, marginBottom: 14, justifyContent: 'space-between', opacity: pressed ? 0.85 : 1 })}>
            <Text style={{ fontSize: 40 }}>{icon}</Text>
            <Text style={{ color: '#fff', fontSize: 21, fontWeight: '700' }}>{t(key)}</Text>
          </Pressable>
        ))}
      </View>
      <BigButton label={t('profile')} onPress={() => navigation.navigate('Profile')} color="#fff" textColor={C.primary} style={{ borderWidth: 2, borderColor: C.primary }} />
    </Screen>
  );
}