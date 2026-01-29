import React from 'react';
import Svg, { Circle, Path, Defs, LinearGradient, Stop, G, ClipPath, Rect } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface HybridManaProps {
  color1: string;
  color2: string;
  size?: number;
  style?: ViewStyle;
}

const MANA_COLORS: Record<string, string> = {
  W: '#F8F6D8',
  U: '#0E68AB',
  B: '#150B00',
  R: '#D3202A',
  G: '#00733E',
  '2': '#9E9E9E',
};

const MANA_SYMBOLS: Record<string, React.ReactNode> = {
  W: (
    <G fill="#1A1A1A" transform="translate(-25, 0) scale(0.5)">
      <Circle cx="50" cy="50" r="8" />
      <Path d="M50 20 L52 42 L50 45 L48 42 Z" />
      <Path d="M50 80 L52 58 L50 55 L48 58 Z" />
      <Path d="M20 50 L42 48 L45 50 L42 52 Z" />
      <Path d="M80 50 L58 48 L55 50 L58 52 Z" />
    </G>
  ),
  U: (
    <Path
      d="M50 28 C50 28 65 48 65 58 C65 66 58 72 50 72 C42 72 35 66 35 58 C35 48 50 28 50 28 Z"
      fill="#1A1A1A"
      transform="translate(-25, 0) scale(0.5)"
    />
  ),
  B: (
    <G fill="#1A1A1A" transform="translate(-25, 0) scale(0.5)">
      <Path d="M50 28 C38 28 30 36 30 46 C30 52 33 57 38 60 L38 65 L43 65 L44 62 L50 64 L56 62 L57 65 L62 65 L62 60 C67 57 70 52 70 46 C70 36 62 28 50 28 Z" />
      <Circle cx="42" cy="46" r="5" fill="#F8F6D8" />
      <Circle cx="58" cy="46" r="5" fill="#F8F6D8" />
    </G>
  ),
  R: (
    <Path
      d="M50 72 C40 72 32 64 32 54 C32 48 36 44 39 41 C39 46 42 48 45 46 C44 42 45 36 50 30 C55 36 56 42 55 46 C58 48 61 46 61 41 C64 44 68 48 68 54 C68 64 60 72 50 72 Z"
      fill="#1A1A1A"
      transform="translate(-25, 0) scale(0.5)"
    />
  ),
  G: (
    <Path
      d="M50 28 L58 40 L54 40 L62 50 L57 50 L66 62 L52 62 L52 72 L48 72 L48 62 L34 62 L43 50 L38 50 L46 40 L42 40 Z"
      fill="#1A1A1A"
      transform="translate(-25, 0) scale(0.5)"
    />
  ),
  '2': null, // Generic 2 doesn't have a symbol, just the number
};

export const HybridMana: React.FC<HybridManaProps> = ({ color1, color2, size = 24, style }) => {
  const bgColor1 = MANA_COLORS[color1] || '#9E9E9E';
  const bgColor2 = MANA_COLORS[color2] || '#9E9E9E';
  
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={style} testID="hybrid-mana">
      <Defs>
        <ClipPath id="leftHalf">
          <Rect x="0" y="0" width="50" height="100" />
        </ClipPath>
        <ClipPath id="rightHalf">
          <Rect x="50" y="0" width="50" height="100" />
        </ClipPath>
        <ClipPath id="circleClip">
          <Circle cx="50" cy="50" r="46" />
        </ClipPath>
        <LinearGradient id="hybridDivider" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="rgba(0,0,0,0.3)" />
          <Stop offset="50%" stopColor="rgba(0,0,0,0.1)" />
          <Stop offset="100%" stopColor="rgba(0,0,0,0.3)" />
        </LinearGradient>
      </Defs>
      
      {/* Outer shadow */}
      <Circle cx="50" cy="52" r="46" fill="rgba(0,0,0,0.3)" />
      
      {/* Left half - color1 */}
      <G clipPath="url(#circleClip)">
        <G clipPath="url(#leftHalf)">
          <Circle cx="50" cy="50" r="46" fill={bgColor1} />
        </G>
        
        {/* Right half - color2 */}
        <G clipPath="url(#rightHalf)">
          <Circle cx="50" cy="50" r="46" fill={bgColor2} />
        </G>
        
        {/* Diagonal divider line */}
        <Path
          d="M30 10 L70 90"
          stroke="rgba(0,0,0,0.2)"
          strokeWidth="3"
        />
      </G>
      
      {/* Black border */}
      <Circle cx="50" cy="50" r="46" fill="none" stroke="#1A1A1A" strokeWidth="4" />
      
      {/* Symbol for color1 (top-left area) */}
      <G transform="translate(10, 5) scale(0.6)">
        {MANA_SYMBOLS[color1]}
      </G>
      
      {/* Symbol for color2 (bottom-right area) */}
      <G transform="translate(40, 35) scale(0.6)">
        {MANA_SYMBOLS[color2]}
      </G>
      
      {/* Top highlight */}
      <Path
        d="M20 35 Q50 15 80 35"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Svg>
  );
};

export default HybridMana;
