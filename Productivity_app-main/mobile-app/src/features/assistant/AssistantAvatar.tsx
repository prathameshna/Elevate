import React, { useEffect, useId, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { COLOR_DARK, COLOR_HEX } from './presets';
import { assistantPalette } from '@/theme/tokens';
import type { AssistantConfiguration, AssistantExpression } from './types';

type Props = {
  configuration: AssistantConfiguration;
  size?: number;
  expression?: AssistantExpression;
  animated?: boolean;
  dark?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  accessibilityLabel?: string;
};

const SvgAnimatedView = Animated.View;
const INK = assistantPalette.ink;

export function AssistantAvatar({
  configuration, size = 180, expression = 'Idle', animated = true, dark = false,
  onPress, onLongPress, accessibilityLabel = `${configuration.name}, ${configuration.character} assistant`,
}: Props) {
  const breath = useRef(new Animated.Value(0)).current;
  const rippleProgress = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const [blink, setBlink] = useState(false);
  const [touching, setTouching] = useState(false);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const gradientId = `avatarBody${uid}`;
  const haloId = `avatarHalo${uid}`;
  const color = dark ? COLOR_DARK[configuration.color] : COLOR_HEX[configuration.color];
  const featureColor = luminance(color) < 145 ? '#F5F3EE' : INK;
  const isActive = ['Listening', 'Thinking', 'Speaking', 'Excited', 'Waking up'].includes(expression);
  const motion = animated && !configuration.reducedMotion && !systemReducedMotion;
  const rippleActive = isActive || touching;

  useEffect(() => {
    if (!animated) return;
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => { if (active) setSystemReducedMotion(enabled); });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystemReducedMotion);
    return () => { active = false; subscription.remove(); };
  }, [animated]);

  useEffect(() => {
    breath.stopAnimation();
    breath.setValue(0);
    if (!motion) return;
    const intensity = configuration.animationIntensity === 'Subtle' ? 1 : configuration.animationIntensity === 'Expressive' ? 1.7 : 1.25;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(breath, { toValue: 1, duration: 1900 / intensity, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(breath, { toValue: 0, duration: 2100 / intensity, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [breath, configuration.animationIntensity, motion, expression]);

  useEffect(() => {
    let blinkOff: ReturnType<typeof setTimeout>;
    let nextBlink: ReturnType<typeof setTimeout>;
    if (!motion) return;
    const blink = () => {
      setBlink(true);
      blinkOff = setTimeout(() => setBlink(false), 120);
      nextBlink = setTimeout(blink, 3100 + Math.random() * 2600);
    };
    nextBlink = setTimeout(blink, 1800 + Math.random() * 2200);
    return () => { clearTimeout(blinkOff); clearTimeout(nextBlink); setBlink(false); };
  }, [motion]);

  useEffect(() => {
    rippleProgress.stopAnimation();
    rippleProgress.setValue(0);
    if (!motion || !rippleActive) return;
    const loop = Animated.loop(Animated.timing(rippleProgress, { toValue: 1, duration: 1500, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [motion, rippleActive, rippleProgress]);

  const lift = breath.interpolate({ inputRange: [0, 1], outputRange: [0, -3] });
  const scaleY = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] });
  const rippleScale = rippleProgress.interpolate({ inputRange: [0, 1], outputRange: [0.78, 1.22] });
  const rippleOpacity = rippleProgress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.34, 0.2, 0] });
  const mouthVisible = configuration.mouth !== 'Hidden' || expression === 'Speaking';
  const shapeProps = { configuration, color, gradientId };
  const content = (
    <Animated.View style={{ transform: [{ scale: pressScale }] }}>
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', overflow: 'visible' }}>
      {rippleActive && (motion || touching) && <Animated.View pointerEvents="none" style={[styles.ripple, { width: size * 0.94, height: size * 0.94, borderColor: expression === 'Speaking' ? assistantPalette.speakingRipple : assistantPalette.ripple, opacity: motion ? rippleOpacity : 0.3, transform: [{ scale: motion ? rippleScale : 0.84 }] }]} />}
      {configuration.accessory === 'Orbit ring' && <Svg width={size} height={size} viewBox="0 0 220 220" style={StyleSheet.absoluteFill}>
        <Defs><LinearGradient id={haloId} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#A8BDCF" /><Stop offset="1" stopColor="#D9C4A8" /></LinearGradient></Defs>
        <Ellipse cx="110" cy="112" rx="91" ry="53" fill="none" stroke={`url(#${haloId})`} strokeWidth="4" opacity="0.72" transform="rotate(-24 110 112)" />
      </Svg>}
      <SvgAnimatedView style={{ transform: [{ translateY: lift }, { scaleY }] }}>
        <Svg width={size} height={size} viewBox="0 0 220 220">
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0.9" y2="1">
              <Stop offset="0" stopColor={lighten(color)} />
              <Stop offset="0.48" stopColor={color} />
              <Stop offset="1" stopColor={darken(color)} />
            </LinearGradient>
          </Defs>
          {configuration.accessory === 'Halo' && <Ellipse cx="110" cy="35" rx="42" ry="12" fill="none" stroke="#CBB48D" strokeWidth="4" opacity="0.8" />}
          {configuration.accessory === 'Headband' && <Path d="M54 90 C55 34 165 34 166 90" fill="none" stroke="#8B9690" strokeWidth="9" strokeLinecap="round" />}
          {configuration.accessory === 'Cap' && <G><Path d="M58 76 C66 35 151 32 164 77 C133 67 93 69 58 76Z" fill="#87918D" /><Path d="M51 77 C86 68 145 68 174 82 C143 91 87 90 51 77Z" fill="#6F7D76" /></G>}
          <Body {...shapeProps} />
          {configuration.character === 'Pixel' && <G fill={`url(#${gradientId})`} stroke={dark ? '#A8B5B0' : '#B4B6B0'} strokeWidth="2"><Rect x="29" y="93" width="13" height="34" rx="6" /><Rect x="178" y="93" width="13" height="34" rx="6" /><Path d="M110 42V28" stroke={`url(#${gradientId})`} strokeWidth="6" strokeLinecap="round" /><Circle cx="110" cy="23" r="7" fill="#D9C4A8" /></G>}
          {configuration.accessory === 'Headphones' && <G fill="none" stroke="#7E8984" strokeWidth="9" strokeLinecap="round"><Path d="M45 104V93 C45 52 74 34 110 34 C146 34 175 52 175 93V104" /><Rect x="38" y="91" width="15" height="35" rx="7" fill="#AAB5B0" stroke="none" /><Rect x="167" y="91" width="15" height="35" rx="7" fill="#AAB5B0" stroke="none" /></G>}
          <FaceEyes style={configuration.eyes} expression={expression} color={featureColor} blink={blink} />
          {configuration.glasses !== 'None' && <Glasses style={configuration.glasses} featureColor={featureColor} />}
          {mouthVisible && <Mouth style={configuration.mouth} expression={expression} color={featureColor} />}
          {configuration.accessory === 'Bow' && <G><Path d="M145 55 C124 41 126 67 143 73 C147 69 149 62 145 55Z" fill="#C79282" /><Path d="M149 55 C170 41 168 67 151 73 C147 69 145 62 149 55Z" fill="#D7A294" /><Circle cx="147" cy="64" r="4" fill="#8E6C63" /></G>}
          {configuration.accessory === 'Spark' && <G fill="#D0B78F"><Path d="M167 48 L171 59 L182 63 L171 67 L167 78 L163 67 L152 63 L163 59Z" /><Circle cx="54" cy="65" r="3" /></G>}
        </Svg>
      </SvgAnimatedView>
    </View>
    </Animated.View>
  );

  if (onPress || onLongPress) {
    return <Pressable onPress={onPress} onLongPress={() => {
      if (configuration.haptics) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined);
      onLongPress?.();
    }} onPressIn={() => {
      setTouching(true);
      Animated.spring(pressScale, { toValue: 0.95, speed: 35, bounciness: 8, useNativeDriver: true }).start();
      if (configuration.haptics) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined);
    }} onPressOut={() => {
      setTouching(false);
      Animated.spring(pressScale, { toValue: 1, speed: 30, bounciness: 9, useNativeDriver: true }).start();
    }} delayLongPress={600} accessibilityRole="button" accessibilityLabel={accessibilityLabel}>{content}</Pressable>;
  }
  return content;
}

export function AvatarSilhouette({ configuration, size = 56, dark = false }: { configuration: AssistantConfiguration; size?: number; dark?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const gradientId = `avatarSilhouette${uid}`;
  const color = dark ? COLOR_DARK[configuration.color] : COLOR_HEX[configuration.color];
  return <Svg width={size} height={size} viewBox="0 0 220 220">
    <Defs><LinearGradient id={gradientId} x1="0" y1="0" x2="0.9" y2="1"><Stop offset="0" stopColor={lighten(color)} /><Stop offset="0.52" stopColor={color} /><Stop offset="1" stopColor={darken(color)} /></LinearGradient></Defs>
    <Body configuration={configuration} color={color} gradientId={gradientId} />
  </Svg>;
}

function Body({ configuration, color, gradientId }: { configuration: AssistantConfiguration; color: string; gradientId: string }) {
  const fill = `url(#${gradientId})`;
  const stroke = '#FFFFFF';
  const shape = configuration.character === 'Bloom' ? 'Bloom' : configuration.shape;
  if (shape === 'Sphere') return <G><Circle cx="110" cy="110" r="75" fill={fill} stroke={stroke} strokeOpacity="0.55" strokeWidth="2" /><Ellipse cx="83" cy="67" rx="24" ry="12" fill="#FFFFFF" opacity="0.18" transform="rotate(-35 83 67)" /></G>;
  if (shape === 'Rounded square') return <G><Rect x="39" y="39" width="142" height="142" rx={configuration.character === 'Pixel' ? 37 : 46} fill={fill} stroke={stroke} strokeOpacity="0.5" strokeWidth="2" /><Path d="M62 69 C73 52 91 46 108 48" fill="none" stroke="#FFFFFF" opacity="0.2" strokeWidth="8" strokeLinecap="round" /></G>;
  if (shape === 'Cloud') return <Path d="M59 158 C37 155 29 139 32 122 C34 106 47 96 63 95 C63 68 82 51 105 54 C122 32 158 41 164 68 C187 73 198 96 188 116 C202 143 181 160 160 160Z" fill={fill} stroke={stroke} strokeOpacity="0.5" strokeWidth="2" />;
  if (shape === 'Capsule') return <G><Rect x="48" y="30" width="124" height="160" rx="62" fill={fill} stroke={stroke} strokeOpacity="0.5" strokeWidth="2" /><Path d="M71 62 C81 45 96 39 110 40" fill="none" stroke="#FFFFFF" opacity="0.19" strokeWidth="8" strokeLinecap="round" /></G>;
  if (shape === 'Soft triangle' || shape === 'Bloom') return <Path d="M109 34 C120 56 134 68 161 67 C153 89 160 105 185 119 C161 131 150 145 151 173 C128 162 111 167 92 188 C85 163 70 150 43 146 C59 126 60 108 45 85 C71 85 88 72 97 47Z" fill={fill} stroke={stroke} strokeOpacity="0.5" strokeWidth="2" />;
  if (shape === 'Droplet') return <Path d="M110 30 C89 58 48 91 48 127 C48 164 75 187 110 187 C145 187 172 164 172 127 C172 91 131 58 110 30Z" fill={fill} stroke={stroke} strokeOpacity="0.5" strokeWidth="2" />;
  if (shape === 'Organic blob') return <Path d="M110 36 C135 37 146 51 159 62 C176 77 187 89 184 111 C181 137 168 150 151 166 C132 184 113 188 91 181 C67 174 52 163 42 143 C29 119 37 93 49 74 C63 52 84 35 110 36Z" fill={fill} stroke={stroke} strokeOpacity="0.5" strokeWidth="2" />;
  return <Path d="M107 34 C141 36 171 57 178 85 C184 110 179 146 159 165 C142 181 113 184 88 176 C61 168 41 147 37 119 C33 91 45 66 68 49 C79 40 92 35 107 34Z" fill={fill} stroke={stroke} strokeOpacity="0.5" strokeWidth="2" />;
}

function FaceEyes({ style, expression, color, blink }: { style: AssistantConfiguration['eyes']; expression: AssistantExpression; color: string; blink: boolean }) {
  const relaxed = expression === 'Calm' || expression === 'Sleeping';
  const alert = expression === 'Listening' || expression === 'Focused' || expression === 'Waking up';
  const cy = relaxed ? 105 : alert ? 98 : 101;
  const eye = (cx: number) => {
    if (blink) return <Path d={`M${cx - 10} ${cy} Q${cx} ${cy + 5} ${cx + 10} ${cy}`} fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" />;
    if (style === 'Happy curved' || expression === 'Happy' || expression === 'Excited') return <Path d={`M${cx - 9} 101 Q${cx} 91 ${cx + 9} 101`} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" />;
    if (style === 'Sleepy' || relaxed) return <Path d={`M${cx - 9} ${cy} Q${cx} ${cy + 5} ${cx + 9} ${cy}`} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" />;
    if (style === 'Digital') return <Rect x={cx - 9} y={cy - 9} width="18" height="18" rx="6" fill={color} />;
    const rx = style === 'Oval' ? 7 : style === 'Expressive' && alert ? 9 : style === 'Minimal dot' ? 4 : 6.5;
    const ry = style === 'Oval' ? 10 : style === 'Minimal dot' ? 4 : 7;
    return <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={color} />;
  };
  return <G>
    <G><G transform={`translate(0 ${cy}) scale(1)`}>
      <G transform={`translate(0 ${-cy})`}>
        <G opacity={1}>{eye(84)}{eye(136)}</G>
      </G>
    </G></G>
    {style === 'Expressive' && <G fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round"><Path d="M74 83 L88 80" /><Path d="M132 80 L146 83" /></G>}
    {style === 'Relaxed' && <G fill="none" stroke={color} strokeWidth="2"><Path d="M75 114 Q84 119 93 114" /><Path d="M127 114 Q136 119 145 114" /></G>}
    {style === 'Classic round' && <G fill="#FFFFFF" opacity="0.7"><Circle cx="82" cy="98" r="2" /><Circle cx="134" cy="98" r="2" /></G>}
  </G>;
}

function Mouth({ style, expression, color }: { style: AssistantConfiguration['mouth']; expression: AssistantExpression; color: string }) {
  const talking = expression === 'Speaking';
  if (talking || style === 'Expressive') return <G><Ellipse cx="110" cy="137" rx={talking ? 8 : 10} ry={talking ? 10 : 7} fill={color} opacity="0.9" /><Path d="M104 140 Q110 144 116 140" stroke="#D99182" strokeWidth="2" fill="none" /></G>;
  if (style === 'Neutral') return <Path d="M102 137 L118 137" stroke={color} strokeWidth="3" strokeLinecap="round" />;
  if (style === 'Minimal dot') return <Circle cx="110" cy="137" r="3.5" fill={color} />;
  const width = style === 'Small smile' ? 18 : 25;
  return <Path d={`M${110 - width / 2} 133 Q110 146 ${110 + width / 2} 133`} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />;
}

function Glasses({ style, featureColor }: { style: AssistantConfiguration['glasses']; featureColor: string }) {
  const color = style === 'Sunglasses' ? '#4A5558' : featureColor;
  const fill = style === 'Transparent frame' ? '#FFFFFF' : style === 'Sunglasses' ? '#4A5558' : 'none';
  const opacity = style === 'Transparent frame' ? 0.2 : style === 'Sunglasses' ? 0.82 : 1;
  return <G fill={fill} fillOpacity={opacity} stroke={color} strokeWidth={style === 'Thin frame' ? 2 : 2.7}>
    {style === 'Rounded rectangle' ? <><Rect x="65" y="87" width="41" height="28" rx="10" /><Rect x="114" y="87" width="41" height="28" rx="10" /></> : <><Circle cx="84" cy="101" r="18" /><Circle cx="136" cy="101" r="18" /></>}
    <Path d="M102 99 Q110 94 118 99" fill="none" />
  </G>;
}

function lighten(hex: string) { return blend(hex, '#FFFFFF', 0.24); }
function darken(hex: string) { return blend(hex, '#303633', 0.16); }
function blend(a: string, b: string, ratio: number) {
  const parse = (value: string) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
  const first = parse(a); const second = parse(b);
  return `#${first.map((v, i) => Math.round(v + (second[i] - v) * ratio).toString(16).padStart(2, '0')).join('')}`;
}
function luminance(hex: string) {
  const values = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
}

const styles = StyleSheet.create({
  ripple: { position: 'absolute', borderRadius: 999, borderWidth: 1.5, opacity: 0.38 },
});
