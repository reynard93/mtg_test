import React from 'react';
import Svg, { Circle, Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface RedManaProps {
  size?: number;
  style?: ViewStyle;
}

export const RedMana: React.FC<RedManaProps> = ({ size = 24, style }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={style} testID="red-mana">
      <Defs>
        <LinearGradient id="redGradient" x1="0%" y1="100%" x2="0%" y2="0%">
          <Stop offset="0%" stopColor="#8B1A1A" />
          <Stop offset="100%" stopColor="#E83030" />
        </LinearGradient>
      </Defs>
      
      {/* Outer shadow */}
      <Circle cx="50" cy="52" r="46" fill="rgba(0,0,0,0.3)" />
      
      {/* Main circle background - fiery red */}
      <Circle cx="50" cy="50" r="46" fill="#D3202A" />
      
      {/* Inner gradient for depth */}
      <Circle cx="50" cy="50" r="42" fill="url(#redGradient)" opacity="0.3" />
      
      {/* Black border */}
      <Circle cx="50" cy="50" r="46" fill="none" stroke="#1A1A1A" strokeWidth="4" />
      
      {/* Flame/Fireball symbol */}
      <Path
        d="M50 82 
           C35 82 25 70 25 58 
           C25 48 32 42 36 38 
           C36 45 40 48 44 45 
           C42 38 44 30 50 22 
           C56 30 58 38 56 45 
           C60 48 64 45 64 38 
           C68 42 75 48 75 58 
           C75 70 65 82 50 82 Z"
        fill="#1A1A1A"
      />
      
      {/* Inner flame highlight */}
      <Path
        d="M50 75 
           C42 75 36 68 36 60 
           C36 54 40 50 44 48 
           C44 52 47 54 50 52 
           C53 54 56 52 56 48 
           C60 50 64 54 64 60 
           C64 68 58 75 50 75 Z"
        fill="rgba(255,200,100,0.15)"
      />
      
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

export default RedMana;
