import React from 'react';
import Svg, { Circle, Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface GreenManaProps {
  size?: number;
  style?: ViewStyle;
}

export const GreenMana: React.FC<GreenManaProps> = ({ size = 24, style }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={style} testID="green-mana">
      <Defs>
        <LinearGradient id="greenGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#1A9050" />
          <Stop offset="100%" stopColor="#005528" />
        </LinearGradient>
      </Defs>
      
      {/* Outer shadow */}
      <Circle cx="50" cy="52" r="46" fill="rgba(0,0,0,0.3)" />
      
      {/* Main circle background - forest green */}
      <Circle cx="50" cy="50" r="46" fill="#00733E" />
      
      {/* Inner gradient for depth */}
      <Circle cx="50" cy="50" r="42" fill="url(#greenGradient)" opacity="0.3" />
      
      {/* Black border */}
      <Circle cx="50" cy="50" r="46" fill="none" stroke="#1A1A1A" strokeWidth="4" />
      
      {/* Tree symbol - stylized evergreen/oak */}
      <Path
        d="M50 18 
           L62 38 
           L56 38 
           L68 52 
           L60 52 
           L72 68 
           L54 68 
           L54 82 
           L46 82 
           L46 68 
           L28 68 
           L40 52 
           L32 52 
           L44 38 
           L38 38 
           Z"
        fill="#1A1A1A"
      />
      
      {/* Tree trunk detail */}
      <Path
        d="M46 68 L46 82 L54 82 L54 68"
        fill="#1A1A1A"
        stroke="#1A1A1A"
        strokeWidth="1"
      />
      
      {/* Subtle leaf texture highlights */}
      <Path
        d="M50 24 L54 32"
        fill="none"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Path
        d="M44 42 L48 48"
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      
      {/* Top highlight */}
      <Path
        d="M20 35 Q50 15 80 35"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Svg>
  );
};

export default GreenMana;
