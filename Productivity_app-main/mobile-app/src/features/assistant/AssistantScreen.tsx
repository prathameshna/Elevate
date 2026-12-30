import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, AudioLines } from 'lucide-react-native';
import { AssistantAvatar } from './AssistantAvatar';
import { assistantPalette } from '@/theme/tokens';
import { useAssistantConfiguration } from './AssistantConfigurationContext';

export default function AssistantScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();
  const dark = useColorScheme() === 'dark';
  const { configuration } = useAssistantConfiguration();
  const palette = dark ? darkPalette : lightPalette;

  return <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['top']}>
    <StatusBar style={dark ? 'light' : 'dark'} />
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} style={styles.headerButton} accessibilityRole="button" accessibilityLabel="Back"><ArrowLeft size={21} color={palette.ink} /></Pressable>
      <Text style={[styles.headerTitle, { color: palette.ink }]}>AI Assistant</Text>
      <View style={styles.headerButton} />
    </View>
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 28 }]} showsVerticalScrollIndicator={false}>
      <View style={styles.avatarStage}>
        <View style={[styles.orbit, { borderColor: palette.border }]} />
        <AssistantAvatar configuration={configuration} size={252} expression="Idle" animated={isFocused} dark={dark} />
      </View>
      <Text style={[styles.ready, { color: palette.ink }]}>Ready when you are.</Text>
      <Text style={[styles.subline, { color: palette.muted }]}>{configuration.name} is here to help you make space for what matters.</Text>

      <View style={[styles.capabilityCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <View style={[styles.iconCircle, { backgroundColor: palette.soft }]}><AudioLines size={20} color={palette.ink} /></View>
        <View style={styles.capabilityCopy}>
          <Text style={[styles.capabilityTitle, { color: palette.ink }]}>Voice isn’t connected yet</Text>
          <Text style={[styles.capabilityBody, { color: palette.muted }]}>This app build doesn’t include microphone, speech, or AI response services. Your assistant appearance is ready to personalize.</Text>
        </View>
      </View>

    </ScrollView>
  </SafeAreaView>;
}

const lightPalette = assistantPalette.light;
const darkPalette = assistantPalette.dark;
const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { height: 54, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { position: 'absolute', left: 54, right: 54, textAlign: 'center', fontFamily: 'Inter_600SemiBold', fontSize: 17 },
  content: { flexGrow: 1, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center' },
  avatarStage: { width: 284, height: 286, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  orbit: { position: 'absolute', width: 254, height: 254, borderRadius: 127, borderWidth: 1, opacity: 0.62 },
  ready: { fontFamily: 'Inter_600SemiBold', fontSize: 25, letterSpacing: -0.5, textAlign: 'center', marginTop: 2 },
  subline: { maxWidth: 290, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 8, marginBottom: 27 },
  capabilityCard: { width: '100%', flexDirection: 'row', alignItems: 'flex-start', gap: 12, borderWidth: 1, borderRadius: 17, padding: 15, marginBottom: 14 },
  iconCircle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  capabilityCopy: { flex: 1 },
  capabilityTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14, marginBottom: 5 },
  capabilityBody: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 18 },
});
