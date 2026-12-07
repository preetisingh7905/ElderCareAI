import React from 'react';
import { ScrollView, View, Text, TextInput, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { C, F } from '../theme';
import { tx, useLang } from '../i18n';

// Bhasha badalne par yeh components apne aap dobara draw hote hain aur text translate hota hai.
const T = (c) => React.Children.map(c, (x) => (typeof x === 'string' ? tx(x) : x));

export const Screen = ({ children }) => (
  <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
    {children}
  </ScrollView>
);

export const H = ({ children, style }) => { useLang(); return <Text style={[{ fontSize: F.h, fontWeight: '700', color: C.ink, marginBottom: 12 }, style]}>{T(children)}</Text>; };
export const P = ({ children, style }) => { useLang(); return <Text style={[{ fontSize: F.body, color: C.mute, lineHeight: 28 }, style]}>{T(children)}</Text>; };

export const BigButton = ({ label, onPress, color = C.primary, textColor = '#fff', style }) => {
  useLang();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={tx(label)} onPress={onPress}
      style={({ pressed }) => [s.btn, { backgroundColor: color, opacity: pressed ? 0.85 : 1 }, style]}>
      <Text style={{ fontSize: F.body + 2, fontWeight: '700', color: textColor, textAlign: 'center' }}>{tx(label)}</Text>
    </Pressable>
  );
};

export const Field = ({ label, placeholder, ...props }) => {
  useLang();
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: F.label, fontWeight: '600', color: C.ink, marginBottom: 6 }}>{tx(label)}</Text>
      <TextInput {...props} placeholder={tx(placeholder)} placeholderTextColor="#8A94A3" style={s.input} accessibilityLabel={tx(label)} />
    </View>
  );
};

export const Card = ({ children, style }) => <View style={[s.card, style]}>{children}</View>;

export const Loading = ({ text = 'Ek minute...' }) => (
  <View style={{ alignItems: 'center', padding: 32 }}>
    <ActivityIndicator size="large" color={C.primary} />
    <P style={{ marginTop: 12 }}>{text}</P>
  </View>
);

export const ErrorBox = ({ message, onRetry }) => (
  <Card style={{ borderColor: C.danger, borderWidth: 2 }}>
    <P style={{ color: C.danger, fontWeight: '700' }}>Kuch gadbad ho gayi</P>
    <P>{message}</P>
    {onRetry && <BigButton label="Dobara koshish karein" onPress={onRetry} />}
  </Card>
);

const s = StyleSheet.create({
  btn: { minHeight: 64, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, marginVertical: 8 },
  input: { minHeight: 60, borderWidth: 2, borderColor: C.line, borderRadius: 12, backgroundColor: '#fff', fontSize: F.body, paddingHorizontal: 14, color: C.ink },
  card: { backgroundColor: C.card, borderRadius: 14, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: C.line },
});
