import type { AssistantCharacter, AssistantColor, AssistantConfiguration } from './types';
import { assistantPalette } from '@/theme/tokens';

export const CHARACTER_PRESETS: Record<AssistantCharacter, Pick<AssistantConfiguration, 'shape' | 'eyes' | 'mouth' | 'color' | 'accessory' | 'glasses'>> = {
  Aura: { shape: 'Pebble', eyes: 'Classic round', mouth: 'Subtle smile', color: 'Ivory', accessory: 'None', glasses: 'None' },
  Orbit: { shape: 'Sphere', eyes: 'Minimal dot', mouth: 'Neutral', color: 'Ocean', accessory: 'Orbit ring', glasses: 'None' },
  Pebble: { shape: 'Organic blob', eyes: 'Relaxed', mouth: 'Small smile', color: 'Stone', accessory: 'None', glasses: 'None' },
  Cloud: { shape: 'Cloud', eyes: 'Happy curved', mouth: 'Subtle smile', color: 'Porcelain', accessory: 'Spark', glasses: 'None' },
  Bloom: { shape: 'Soft triangle', eyes: 'Expressive', mouth: 'Small smile', color: 'Peach', accessory: 'None', glasses: 'None' },
  Cube: { shape: 'Rounded square', eyes: 'Classic round', mouth: 'Neutral', color: 'Graphite', accessory: 'None', glasses: 'Thin frame' },
  Nova: { shape: 'Capsule', eyes: 'Digital', mouth: 'Minimal dot', color: 'Sage', accessory: 'Halo', glasses: 'None' },
  Pixel: { shape: 'Rounded square', eyes: 'Digital', mouth: 'Expressive', color: 'Sand', accessory: 'Headphones', glasses: 'None' },
};

export const DEFAULT_ASSISTANT: AssistantConfiguration = {
  version: 1,
  name: 'Aura',
  character: 'Aura',
  ...CHARACTER_PRESETS.Aura,
  glasses: 'None',
  animationIntensity: 'Balanced',
  haptics: true,
  reducedMotion: false,
};

export const COLOR_HEX: Record<AssistantColor, string> = assistantPalette.body;

export const COLOR_DARK: Record<AssistantColor, string> = assistantPalette.bodyDark;

export const SHAPES = ['Sphere', 'Pebble', 'Rounded square', 'Cloud', 'Capsule', 'Soft triangle', 'Organic blob', 'Droplet'] as const;
export const EYE_STYLES = ['Classic round', 'Oval', 'Minimal dot', 'Relaxed', 'Expressive', 'Sleepy', 'Digital', 'Happy curved'] as const;
export const MOUTH_STYLES = ['Subtle smile', 'Neutral', 'Small smile', 'Expressive', 'Minimal dot', 'Hidden'] as const;
export const GLASSES = ['None', 'Round', 'Thin frame', 'Rounded rectangle', 'Transparent frame', 'Sunglasses'] as const;
export const COLORS = Object.keys(COLOR_HEX) as AssistantColor[];
export const ACCESSORIES = ['None', 'Headphones', 'Halo', 'Orbit ring', 'Cap', 'Spark', 'Bow', 'Headband'] as const;
