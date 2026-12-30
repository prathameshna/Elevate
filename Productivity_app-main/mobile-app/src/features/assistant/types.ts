export type AssistantCharacter = 'Aura' | 'Orbit' | 'Pebble' | 'Cloud' | 'Bloom' | 'Cube' | 'Nova' | 'Pixel';
export type AvatarShape = 'Sphere' | 'Pebble' | 'Rounded square' | 'Cloud' | 'Capsule' | 'Soft triangle' | 'Organic blob' | 'Droplet';
export type EyeStyle = 'Classic round' | 'Oval' | 'Minimal dot' | 'Relaxed' | 'Expressive' | 'Sleepy' | 'Digital' | 'Happy curved';
export type MouthStyle = 'Subtle smile' | 'Neutral' | 'Small smile' | 'Expressive' | 'Minimal dot' | 'Hidden';
export type GlassesStyle = 'None' | 'Round' | 'Thin frame' | 'Rounded rectangle' | 'Transparent frame' | 'Sunglasses';
export type AssistantColor = 'Porcelain' | 'Ivory' | 'Stone' | 'Sage' | 'Ocean' | 'Sand' | 'Graphite' | 'Peach';
export type AssistantAccessory = 'None' | 'Headphones' | 'Halo' | 'Orbit ring' | 'Cap' | 'Spark' | 'Bow' | 'Headband';
export type AssistantExpression = 'Idle' | 'Pressed' | 'Listening' | 'Thinking' | 'Speaking' | 'Happy' | 'Excited' | 'Focused' | 'Calm' | 'Confused' | 'Error' | 'Sleeping' | 'Waking up';

export type AssistantConfiguration = {
  version: 1;
  name: string;
  character: AssistantCharacter;
  shape: AvatarShape;
  eyes: EyeStyle;
  mouth: MouthStyle;
  glasses: GlassesStyle;
  color: AssistantColor;
  accessory: AssistantAccessory;
  animationIntensity: 'Subtle' | 'Balanced' | 'Expressive';
  haptics: boolean;
  reducedMotion: boolean;
};
