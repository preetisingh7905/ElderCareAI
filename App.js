import React from 'react';
import { Pressable, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { LangProvider, useLang, tx } from './src/i18n';
import { setupNotifications } from './src/notify';
import { C } from './src/theme';
import Login from './src/screens/Login';
import Signup from './src/screens/Signup';
import Home from './src/screens/Home';
import Voice from './src/screens/Voice';
import SOS from './src/screens/SOS';
import CheckIn from './src/screens/CheckIn';
import Profile from './src/screens/Profile';
import Helper from './src/screens/Helper';
import { Medicine, Appointments, Family } from './src/screens/Lists';
import { Gov, Sathi } from './src/screens/Info';

const Stack = createNativeStackNavigator();

function Routes() {
  const { user, loading } = useAuth();
  const { t, toggle } = useLang();
  if (loading) return null;
  const header = {
    headerStyle: { backgroundColor: C.primary },
    headerTintColor: '#fff',
    headerTitleStyle: { fontSize: 22, fontWeight: '700' },
    headerRight: () => (
      <Pressable onPress={toggle} accessibilityRole="button" style={{ paddingHorizontal: 8, paddingVertical: 6 }}>
        <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>{t('lang')}</Text>
      </Pressable>
    ),
  };
  return (
    <Stack.Navigator screenOptions={header}>
      {!user ? (
        <>
          <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
          <Stack.Screen name="Signup" component={Signup} options={{ title: tx('Naya Account') }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Home" component={Home} options={{ title: 'ElderCare AI' }} />
          <Stack.Screen name="Voice" component={Voice} options={{ title: tx('Bol kar batayein') }} />
          <Stack.Screen name="Medicine" component={Medicine} options={{ title: tx('Dawai Reminder') }} />
          <Stack.Screen name="Appointments" component={Appointments} options={{ title: t('doc') }} />
          <Stack.Screen name="SOS" component={SOS} options={{ title: tx('Emergency'), headerStyle: { backgroundColor: C.danger } }} />
          <Stack.Screen name="Family" component={Family} options={{ title: tx('Parivaar Contacts') }} />
          <Stack.Screen name="CheckIn" component={CheckIn} options={{ title: t('ok') }} />
          <Stack.Screen name="Helper" component={Helper} options={{ title: tx('Hospital Sahayak') }} />
          <Stack.Screen name="Gov" component={Gov} options={{ title: tx('Sarkari Yojana') }} />
          <Stack.Screen name="Sathi" component={Sathi} options={{ title: t('sathi') }} />
          <Stack.Screen name="Profile" component={Profile} options={{ title: tx('Meri Profile') }} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  React.useEffect(() => { setupNotifications(); }, []);
  return (
    <AuthProvider>
      <LangProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <Routes />
        </NavigationContainer>
      </LangProvider>
    </AuthProvider>
  );
}
