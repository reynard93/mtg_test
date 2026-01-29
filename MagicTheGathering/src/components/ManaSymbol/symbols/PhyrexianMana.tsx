import React from 'react';
import Svg, { Circle, Path, G, Defs, LinearGradient, Stop } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface PhyrexianManaProps {
  color: string;
  size?: number;
  style?: ViewStyle;
}

const MANA_COLORS: Record<string, string> = {
  W: '#F8F6D8',
  U: '#0E68AB',
  B: '#150B00',
  R: '#D3202A',
  G: '#00733E',
};

export const PhyrexianMana: React.FC<PhyrexianManaProps> = ({ color, size = 24, style }) => {
  const bgColor = MANA_COLORS[color] || '#9E9E9E';
  const isLight = color === 'W';
  const symbolColor = '#1A1A1A';
  
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={style} testID="phyrexian-mana">
      <Defs>
        <LinearGradient id="phyrexianGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="rgba(255,255,255,0.1)" />
          <Stop offset="100%" stopColor="rgba(0,0,0,0.2)" />
        </LinearGradient>
      </Defs>
      
      {/* Outer shadow */}
      <Circle cx="50" cy="52" r="46" fill="rgba(0,0,0,0.3)" />
      
      {/* Main circle background */}
      <Circle cx="50" cy="50" r="46" fill={bgColor} />
      
      {/* Inner gradient overlay */}
      <Circle cx="50" cy="50" r="42" fill="url(#phyrexianGradient)" />
      
      {/* Black border */}
      <Circle cx="50" cy="50" r="46" fill="none" stroke="#1A1A1A" strokeWidth="4" />
      
      {/* Phyrexian Phi symbol - stylized */}
      <G fill={symbolColor}>
        {/* Central vertical line */}
        <Path
          d="M47 20 L53 20 L53 80 L47 80 Z"
        />
        
        {/* Upper curved arms */}
        <Path
          d="M50 35 
             C35 35 25 45 25 55 
             C25 48 32 42 42 42 
             L42 38 
             C30 38 20 50 20 60 
             C20 42 32 30 50 30 
             Z"
        />
        <Path
          d="M50 35 
             C65 35 75 45 75 55 
             C75 48 68 42 58 42 
             L58 38 
             C70 38 80 50 80 60 
             C80 42 68 30 50 30 
             Z"
        />
        
        {/* Lower curved elements */}
        <Path
          d="M42 58 
             C32 58 25 65 25 72 
             C28 68 35 65 42 65 
             L42 58 Z"
        />
        <Path
          d="M58 58 
             C68 58 75 65 75 72 
             C72 68 65 65 58 65 
             L58 58 Z"
        />
      </G>
      
      {/* Top highlight */}
      <Path
        d="M20 35 Q50 15 80 35"
        fill="none"
        stroke={isLight ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.15)'}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Svg>
  );
};

export default PhyrexianMana;
