import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, StyleSheet, Text, View, useColorScheme, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Check, CircleOff, Dices, Eye, Glasses, Palette, RotateCcw, Shapes, Smile, Sparkles, UsersRound } from 'lucide-react-native';
import { AssistantAvatar, AvatarSilhouette } from './AssistantAvatar';
import { useAssistantConfiguration } from './AssistantConfigurationContext';
import { ACCESSORIES, CHARACTER_PRESETS, COLORS, COLOR_HEX, EYE_STYLES, GLASSES, MOUTH_STYLES, SHAPES } from './presets';
import type { AssistantConfiguration, AssistantExpression } from './types';
import { assistantPalette, spacing } from '@/theme/tokens';

const CATEGORIES = [
  { label: 'Characters', Icon: UsersRound }, { label: 'Shape', Icon: Shapes }, { label: 'Eyes', Icon: Eye },
  { label: 'Mouth', Icon: Smile }, { label: 'Glasses', Icon: Glasses }, { label: 'Colors', Icon: Palette }, { label: 'Extras', Icon: Sparkles },
] as const;
type Category = (typeof CATEGORIES)[number]['label'];
type Palette = { background: string; card: string; soft: string; border: string; ink: string; muted: string };

export default function AssistantCustomizationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const dark = useColorScheme() === 'dark';
  const palette = dark ? assistantPalette.dark : assistantPalette.light;
  const { configuration, loaded, saveConfiguration, storageError } = useAssistantConfiguration();
  const [draft, setDraft] = useState<AssistantConfiguration>(configuration);
  const [savedDraft, setSavedDraft] = useState(configuration);
  const [category, setCategory] = useState<Category>('Characters');
  const [expression, setExpression] = useState<AssistantExpression>('Idle');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const previewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(savedDraft), [draft, savedDraft]);
  const tileWidth = Math.floor((width - spacing.page * 2 - 8 * 3) / 4);

  useEffect(() => {
    if (loaded) { setDraft(configuration); setSavedDraft(configuration); }
  }, [configuration, loaded]);
  useEffect(() => () => { if (previewTimer.current) clearTimeout(previewTimer.current); }, []);

  const update = <K extends keyof AssistantConfiguration>(key: K, value: AssistantConfiguration[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const back = () => {
    if (!dirty) { router.back(); return; }
    Alert.alert('Discard changes?', 'Your appearance edits have not been applied.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => router.back() },
    ]);
  };
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!dirty) return false;
      back();
      return true;
    });
    return () => subscription.remove();
  }, [dirty, back]);
  const apply = async () => {
    setSaving(true); setSaveError(null);
    const success = await saveConfiguration(draft);
    setSaving(false);
    if (success) { setSavedDraft(draft); router.back(); }
    else setSaveError('Could not save. Try again.');
  };
  const reset = () => Alert.alert('Reset appearance?', 'Your saved companion appearance will return to Aura.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Reset', style: 'destructive', onPress: () => {
      const next = { ...draft, ...CHARACTER_PRESETS.Aura, character: 'Aura' as const, name: draft.name };
      setSaving(true);
      void saveConfiguration(next).then((success) => {
        setSaving(false);
        if (success) { setDraft(next); setSavedDraft(next); setCategory('Characters'); }
        else setSaveError('Could not reset. Try again.');
      });
    } },
  ]);
  const randomize = () => {
    const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];
    setDraft((current) => ({ ...current, shape: pick(SHAPES), eyes: pick(EYE_STYLES), mouth: pick(MOUTH_STYLES), glasses: pick(GLASSES), color: pick(COLORS), accessory: pick(ACCESSORIES) }));
  };
  const chooseCharacter = (name: keyof typeof CHARACTER_PRESETS) => setDraft((current) => ({ ...current, character: name, ...CHARACTER_PRESETS[name] }));
  const previewTap = () => {
    if (previewTimer.current) clearTimeout(previewTimer.current);
    setExpression((current) => current === 'Happy' ? 'Calm' : 'Happy');
    previewTimer.current = setTimeout(() => setExpression('Idle'), 800);
  };

  if (!loaded) return <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} />;

  return <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['top']}>
    <StatusBar style={dark ? 'light' : 'dark'} />
    <View style={styles.header}>
      <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Back" style={styles.headerButton}><ArrowLeft size={21} color={palette.ink} /></Pressable>
      <Text style={[styles.headerTitle, { color: palette.ink }]}>AI Assistant</Text>
      <Pressable onPress={reset} accessibilityRole="button" accessibilityLabel="Reset saved appearance" style={styles.headerButton}><RotateCcw size={18} color={palette.ink} /></Pressable>
    </View>

    <View style={styles.previewStage}>
      <AssistantAvatar configuration={draft} size={190} expression={expression} animated dark={dark} onPress={previewTap} accessibilityLabel={`${draft.name}, tap to preview expression`} />
      <Text style={[styles.previewName, { color: palette.ink }]} numberOfLines={1}>{draft.name || draft.character}</Text>
    </View>

    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow} style={[styles.categoryScroller, { borderBottomColor: palette.border }]}>
      {CATEGORIES.map(({ label, Icon }) => {
        const selected = category === label;
        return <Pressable key={label} onPress={() => setCategory(label)} style={styles.categoryButton} accessibilityRole="tab" accessibilityState={{ selected }} accessibilityLabel={label}>
          <View style={[styles.categoryIcon, selected && { backgroundColor: palette.soft }]}><Icon size={17} color={selected ? palette.ink : palette.muted} strokeWidth={1.8} /></View>
          <Text style={[styles.categoryLabel, { color: selected ? palette.ink : palette.muted }]}>{label}</Text>
          {selected && <View style={[styles.categoryIndicator, { backgroundColor: palette.ink }]} />}
        </Pressable>;
      })}
    </ScrollView>

    <View style={styles.optionsHeader}>
      <Text style={[styles.optionsTitle, { color: palette.ink }]}>{category}</Text>
      <Pressable onPress={randomize} style={styles.randomizeButton} accessibilityRole="button" accessibilityLabel="Randomize appearance"><Dices size={17} color={palette.ink} /></Pressable>
    </View>

    <ScrollView style={styles.optionsScroller} contentContainerStyle={[styles.optionsGrid, { paddingBottom: 16 }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      {category === 'Characters' && Object.keys(CHARACTER_PRESETS).map((name) => {
        const character = name as keyof typeof CHARACTER_PRESETS;
        const preview = { ...draft, character, ...CHARACTER_PRESETS[character] };
        return <Tile key={character} label={character} selected={draft.character === character} palette={palette} width={tileWidth} onPress={() => chooseCharacter(character)}>
          <AssistantAvatar configuration={preview} size={60} animated={false} dark={dark} />
        </Tile>;
      })}
      {category === 'Shape' && SHAPES.map((shape) => {
        const preview = { ...draft, shape };
        return <Tile key={shape} label={shape} selected={draft.shape === shape} palette={palette} width={tileWidth} onPress={() => update('shape', shape)}><AvatarSilhouette configuration={preview} size={52} dark={dark} /></Tile>;
      })}
      {category === 'Eyes' && EYE_STYLES.map((eyes) => {
        const preview = { ...draft, eyes };
        return <Tile key={eyes} label={eyes} selected={draft.eyes === eyes} palette={palette} width={tileWidth} onPress={() => update('eyes', eyes)}><AssistantAvatar configuration={preview} size={58} animated={false} dark={dark} /></Tile>;
      })}
      {category === 'Mouth' && MOUTH_STYLES.map((mouth) => {
        const preview = { ...draft, mouth };
        return <Tile key={mouth} label={mouth === 'Hidden' ? 'No mouth' : mouth} selected={draft.mouth === mouth} palette={palette} width={tileWidth} onPress={() => update('mouth', mouth)}><AssistantAvatar configuration={preview} size={58} animated={false} dark={dark} /></Tile>;
      })}
      {category === 'Glasses' && GLASSES.map((glasses) => {
        const preview = { ...draft, glasses };
        return <Tile key={glasses} label={glasses} selected={draft.glasses === glasses} palette={palette} width={tileWidth} onPress={() => update('glasses', glasses)}>
          {glasses === 'None' ? <CircleOff size={28} color={palette.muted} strokeWidth={1.5} /> : <AssistantAvatar configuration={preview} size={58} animated={false} dark={dark} />}
        </Tile>;
      })}
      {category === 'Colors' && COLORS.map((color) => <Tile key={color} label={color} selected={draft.color === color} palette={palette} width={tileWidth} onPress={() => update('color', color)}>
        <View style={[styles.colorDot, { backgroundColor: COLOR_HEX[color], borderColor: draft.color === color ? palette.ink : palette.border }]}>{draft.color === color && <Check size={16} color={luminance(COLOR_HEX[color]) < 145 ? '#F5F3EE' : assistantPalette.ink} strokeWidth={2.4} />}</View>
      </Tile>)}
      {category === 'Extras' && ACCESSORIES.map((accessory) => {
        const preview = { ...draft, accessory };
        return <Tile key={accessory} label={accessory} selected={draft.accessory === accessory} palette={palette} width={tileWidth} onPress={() => update('accessory', accessory)}>
          {accessory === 'None' ? <CircleOff size={28} color={palette.muted} strokeWidth={1.5} /> : <AssistantAvatar configuration={preview} size={58} animated={false} dark={dark} />}
        </Tile>;
      })}
    </ScrollView>

    {(saveError || storageError) && <Text accessibilityRole="alert" style={styles.errorText}>{saveError || storageError}</Text>}
    <View style={[styles.footer, { backgroundColor: palette.background, borderTopColor: palette.border, paddingBottom: Math.max(insets.bottom, 8) }]}>
      <Pressable onPress={back} style={[styles.cancelButton, { borderColor: palette.border }]} accessibilityRole="button"><Text style={[styles.footerText, { color: palette.ink }]}>Cancel</Text></Pressable>
      <Pressable onPress={apply} disabled={saving} style={[styles.doneButton, { backgroundColor: palette.ink, opacity: saving ? 0.6 : 1 }]} accessibilityRole="button"><Text style={[styles.footerText, { color: palette.background }]}>{saving ? 'Saving…' : 'Done'}</Text></Pressable>
    </View>
  </SafeAreaView>;
}

function Tile({ label, selected, palette, width, onPress, children }: { label: string; selected: boolean; palette: Palette; width: number; onPress: () => void; children: React.ReactNode }) {
  return <Pressable onPress={onPress} style={[styles.tile, { width, backgroundColor: palette.soft, borderColor: selected ? '#819C89' : palette.border }]} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }}>
    <View style={styles.tilePreview}>{children}</View>
    <Text style={[styles.tileLabel, { color: palette.ink }]} numberOfLines={1}>{label}</Text>
    {selected && <View style={[styles.selectedMark, { backgroundColor: palette.ink }]}><Check size={9} color={palette.background} strokeWidth={3} /></View>}
  </Pressable>;
}

function luminance(hex: string) {
  const values = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { height: 48, paddingHorizontal: spacing.page, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  previewStage: { height: 220, alignItems: 'center', justifyContent: 'center', paddingTop: 4 },
  previewName: { position: 'absolute', bottom: 5, fontFamily: 'Inter_600SemiBold', fontSize: 16, maxWidth: '80%' },
  categoryScroller: { maxHeight: 63, borderBottomWidth: 1 },
  categoryRow: { minWidth: '100%', paddingHorizontal: 13, alignItems: 'center', justifyContent: 'space-between' },
  categoryButton: { minWidth: 47, height: 58, alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 2 },
  categoryIcon: { width: 29, height: 29, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  categoryLabel: { fontFamily: 'Inter_500Medium', fontSize: 9 },
  categoryIndicator: { position: 'absolute', bottom: 0, height: 2, left: 8, right: 8, borderRadius: 1 },
  optionsHeader: { height: 44, paddingHorizontal: spacing.page, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  optionsTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  randomizeButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  optionsScroller: { flex: 1 },
  optionsGrid: { paddingHorizontal: spacing.page, flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignContent: 'flex-start' },
  tile: { height: 76, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  tilePreview: { height: 54, alignItems: 'center', justifyContent: 'center' },
  tileLabel: { maxWidth: '100%', fontFamily: 'Inter_500Medium', fontSize: 9, marginTop: 1, paddingHorizontal: 3 },
  selectedMark: { position: 'absolute', top: 3, right: 3, width: 14, height: 14, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  colorDot: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { minHeight: 60, borderTopWidth: 1, paddingHorizontal: spacing.page, paddingTop: 8, flexDirection: 'row', gap: 8 },
  cancelButton: { flex: 1, height: 42, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  doneButton: { flex: 1.6, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  footerText: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  errorText: { color: '#A14135', fontFamily: 'Inter_500Medium', fontSize: 11, paddingHorizontal: spacing.page, paddingVertical: 4 },
});
