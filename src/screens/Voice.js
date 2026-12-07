import React, { useCallback, useState } from 'react';
import { Alert, Pressable, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAudioRecorder, RecordingPresets, AudioModule, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Screen, H, P, Field, Card, BigButton } from '../components/UI';
import { store } from '../api/api';
import { C } from '../theme';

// Temporary voice command: keyboard ka mic Hindi bolkar text likh deta hai, hum keyword se screen kholte hain.
// TODO(Member 3): asli speech-to-text judne par wahi text yahan `run()` mein bhej dena.
const ROUTES = [
  ['SOS', ['madad', 'bachao', 'sos', 'emergency', 'help', 'मदद', 'बचाओ', 'इमरजेंसी']],
  ['Medicine', ['dawai', 'dawa', 'goli', 'medicine', 'दवाई', 'दवा', 'गोली']],
  ['Appointments', ['doctor', 'daktar', 'appointment', 'डॉक्टर', 'अपॉइंटमेंट']],
  ['Family', ['parivaar', 'pariwar', 'family', 'beta', 'bete', 'परिवार', 'बेटा', 'बेटे']],
  ['CheckIn', ['theek', 'thik', 'check', 'ठीक', 'चेक']],
  ['Helper', ['sahayak', 'hospital', 'helper', 'अस्पताल', 'सहायक']],
  ['Gov', ['yojana', 'pension', 'sarkari', 'योजना', 'पेंशन', 'सरकारी']],
];

function DiaryItem({ d }) {
  const player = useAudioPlayer(d.uri);
  const status = useAudioPlayerStatus(player);
  const toggle = async () => {
    if (status.playing) return player.pause();
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    await player.seekTo(0);
    player.play();
  };
  return (
    <Card>
      <P>🎙️ Recording • {d.t}</P>
      <BigButton label={status.playing ? '⏸️  Roken' : '▶️  Sunein'} onPress={toggle} color={C.ok} />
    </Card>
  );
}

export default function Voice({ navigation }) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [recording, setRecording] = useState(false);
  const [diary, setDiary] = useState([]);
  const [cmd, setCmd] = useState('');
  const [msg, setMsg] = useState('');
  useFocusEffect(useCallback(() => { store.list('diary').then(setDiary); }, []));

  const run = () => {
    const q = cmd.toLowerCase();
    const hit = ROUTES.find(([, words]) => words.some((w) => q.includes(w)));
    if (!hit) return setMsg('Samajh nahi aaya. Aise bolein: dawai, doctor, madad, parivaar, sahayak, yojana');
    setMsg(''); setCmd(''); navigation.navigate(hit[0]);
  };

  const toggle = async () => {
    try {
      if (!recording) {
        const perm = await AudioModule.requestRecordingPermissionsAsync();
        if (!perm.granted) return Alert.alert('Permission chahiye', 'Mic ki permission allow karein.');
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await recorder.prepareToRecordAsync();
        recorder.record();
        setRecording(true);
      } else {
        await recorder.stop();
        setRecording(false);
        setDiary(await store.add('diary', { uri: recorder.uri, t: new Date().toLocaleString('en-IN') }));
      }
    } catch (e) { setRecording(false); Alert.alert('Dikkat', String(e.message || e)); }
  };

  return (
    <Screen>
      <H>Apni baat likhein ya bolein</H>
      <Field label="Aap kya karna chahte hain?" value={cmd} onChangeText={setCmd} placeholder="jaise: meri dawai dikhao" onSubmitEditing={run} />
      <P style={{ fontSize: 16, marginBottom: 4 }}>Keyboard ke mic 🎤 se bolkar bhi likh sakte hain.</P>
      <BigButton label="Chalayein" onPress={run} />
      {!!msg && <P style={{ color: C.danger }}>{msg}</P>}

      <H style={{ marginTop: 28 }}>Meri Seva Diary</H>
      <Pressable onPress={toggle} accessibilityRole="button" accessibilityLabel="Recording"
        style={{ alignSelf: 'center', width: 130, height: 130, borderRadius: 65, backgroundColor: recording ? C.danger : C.primary, alignItems: 'center', justifyContent: 'center', marginVertical: 12 }}>
        <Text style={{ fontSize: 48 }}>{recording ? '⏹️' : '🎙️'}</Text>
      </Pressable>
      <P style={{ textAlign: 'center' }}>{recording ? 'Recording chal rahi hai...' : 'Recording shuru karein'}</P>
      {diary.length === 0 && <P>Abhi koi recording nahi hai.</P>}
      {[...diary].reverse().map((d) => <DiaryItem key={d.id} d={d} />)}
      <P style={{ fontSize: 16, marginTop: 8 }}>Text mein badalna abhi prototype hai.</P>
    </Screen>
  );
}
