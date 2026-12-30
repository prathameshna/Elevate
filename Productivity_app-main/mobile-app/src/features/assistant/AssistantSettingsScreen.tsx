import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, ChevronRight, Palette } from 'lucide-react-native';
import { useAssistantConfiguration } from './AssistantConfigurationContext';
import { assistantPalette, radii, spacing } from '@/theme/tokens';
import type { AssistantConfiguration } from './types';

type SettingsPalette = { background: string; card: string; soft: string; border: string; ink: string; muted: string };

export default function AssistantSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const dark = useColorScheme() === 'dark';
  const palette = dark ? assistantPalette.dark : assistantPalette.light;
  const { configuration, loaded, saveConfiguration, storageError } = useAssistantConfiguration();
  const [name, setName] = useState(configuration.name);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => { if (loaded) setName(configuration.name); }, [configuration.name, loaded]);

  const save = async (next: AssistantConfiguration) => {
    setSaving(true); setMessage(null);
    const ok = await saveConfiguration(next);
    setSaving(false);
    setMessage(ok ? 'Saved' : 'Could not save. Try again.');
  };
  const toggle = (key: 'reducedMotion' | 'haptics') => void save({ ...configuration, [key]: !configuration[key] });

  if (!loaded) return <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} />;

  return <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['top']}>
    <StatusBar style={dark ? 'light' : 'dark'} />
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} style={styles.back} accessibilityRole="button" accessibilityLabel="Back"><ArrowLeft size={21} color={palette.ink} /></Pressable>
      <Text style={[styles.title, { color: palette.ink }]}>AI Assistant</Text><View style={styles.back} />
    </View>
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 28 }]} showsVerticalScrollIndicator={false}>
      <Text style={[styles.description, { color: palette.muted }]}>Make your assistant feel like yours.</Text>

      <Text style={[styles.sectionLabel, { color: palette.muted }]}>COMPANION</Text>
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={[styles.fieldLabel, { color: palette.ink }]}>Assistant name</Text>
        <TextInput value={name} onChangeText={setName} onEndEditing={() => { const next = name.trim() || 'Aura'; if (next !== configuration.name) void save({ ...configuration, name: next }); }} maxLength={24} returnKeyType="done" placeholder="Aura" placeholderTextColor={palette.muted} style={[styles.input, { color: palette.ink, backgroundColor: palette.soft, borderColor: palette.border }]} accessibilityLabel="Assistant name" />
        <Pressable onPress={() => router.push('/assistant-customization')} style={styles.customizeRow} accessibilityRole="button">
          <View style={[styles.iconBox, { backgroundColor: palette.soft }]}><Palette size={18} color={palette.ink} /></View>
          <View style={styles.rowCopy}><Text style={[styles.rowTitle, { color: palette.ink }]}>Appearance &amp; Customization</Text><Text style={[styles.rowHint, { color: palette.muted }]}>Character, face, colors and extras</Text></View>
          <ChevronRight size={18} color={palette.muted} />
        </Pressable>
      </View>

      <Text style={[styles.sectionLabel, { color: palette.muted }]}>MOTION &amp; FEEDBACK</Text>
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={[styles.fieldLabel, { color: palette.ink }]}>Animation intensity</Text>
        <View style={styles.intensityRow}>{(['Subtle', 'Balanced', 'Expressive'] as const).map((value) => <Pressable key={value} onPress={() => void save({ ...configuration, animationIntensity: value })} style={[styles.intensityOption, { backgroundColor: configuration.animationIntensity === value ? palette.ink : palette.soft }]} accessibilityRole="button" accessibilityState={{ selected: configuration.animationIntensity === value }}><Text style={[styles.intensityText, { color: configuration.animationIntensity === value ? palette.background : palette.ink }]}>{value}</Text></Pressable>)}</View>
        <View style={[styles.divider, { backgroundColor: palette.border }]} />
        <PreferenceRow title="Reduce avatar motion" detail="Also follows your device setting" value={configuration.reducedMotion} palette={palette} onPress={() => toggle('reducedMotion')} />
        <View style={[styles.divider, { backgroundColor: palette.border }]} />
        <PreferenceRow title="Haptic feedback" detail="Soft touch response" value={configuration.haptics} palette={palette} onPress={() => toggle('haptics')} />
      </View>

      <Text style={[styles.sectionLabel, { color: palette.muted }]}>VOICE</Text>
      <View style={[styles.voiceCard, { backgroundColor: palette.soft, borderColor: palette.border }]}>
        <Text style={[styles.voiceTitle, { color: palette.ink }]}>Voice preferences unavailable</Text>
        <Text style={[styles.voiceBody, { color: palette.muted }]}>Microphone, speech recognition, AI responses and playback are not connected in this app build.</Text>
      </View>
      {(message || storageError) && <Text accessibilityRole="alert" style={styles.status}>{message || storageError}</Text>}
      {saving && <Text style={[styles.status, { color: palette.muted }]}>Saving…</Text>}
    </ScrollView>
  </SafeAreaView>;
}

function PreferenceRow({ title, detail, value, palette, onPress }: { title: string; detail: string; value: boolean; palette: SettingsPalette; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.preferenceRow} accessibilityRole="switch" accessibilityState={{ checked: value }}>
    <View style={styles.rowCopy}><Text style={[styles.rowTitle, { color: palette.ink }]}>{title}</Text><Text style={[styles.rowHint, { color: palette.muted }]}>{detail}</Text></View>
    <View style={[styles.switchTrack, { backgroundColor: value ? palette.ink : palette.soft, borderColor: palette.border }]}><View style={[styles.switchThumb, value && styles.switchThumbOn, { backgroundColor: palette.background }]} /></View>
  </Pressable>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { height: 52, paddingHorizontal: spacing.page, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  content: { paddingHorizontal: spacing.page, paddingTop: 8, gap: 10 },
  description: { fontFamily: 'Inter_400Regular', fontSize: 13, marginBottom: 8 },
  sectionLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 10, letterSpacing: 0.8, marginTop: 8, marginLeft: 3 },
  card: { borderWidth: 1, borderRadius: radii.card, padding: 14 },
  fieldLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 13, marginBottom: 8 },
  input: { height: 44, borderRadius: 11, borderWidth: 1, paddingHorizontal: 12, fontFamily: 'Inter_500Medium', fontSize: 14 },
  customizeRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 8 },
  iconBox: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  rowCopy: { flex: 1 },
  rowTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  rowHint: { fontFamily: 'Inter_400Regular', fontSize: 10, marginTop: 4 },
  intensityRow: { flexDirection: 'row', gap: 6 },
  intensityOption: { flex: 1, minHeight: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  intensityText: { fontFamily: 'Inter_500Medium', fontSize: 10 },
  divider: { height: 1, marginVertical: 8 },
  preferenceRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  switchTrack: { width: 40, height: 24, borderRadius: 12, borderWidth: 1, padding: 2, justifyContent: 'center' },
  switchThumb: { width: 18, height: 18, borderRadius: 9 },
  switchThumbOn: { alignSelf: 'flex-end' },
  voiceCard: { borderWidth: 1, borderRadius: 14, padding: 13 },
  voiceTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  voiceBody: { fontFamily: 'Inter_400Regular', fontSize: 11, lineHeight: 16, marginTop: 4 },
  status: { color: '#A14135', fontFamily: 'Inter_500Medium', fontSize: 11, marginHorizontal: 3 },
});
