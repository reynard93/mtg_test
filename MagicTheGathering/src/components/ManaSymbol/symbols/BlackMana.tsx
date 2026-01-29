import React from 'react';
import Svg, { Circle, Path, G } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface BlackManaProps {
  size?: number;
  style?: ViewStyle;
}

export const BlackMana: React.FC<BlackManaProps> = ({ size = 24, style }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={style} testID="black-mana">
      {/* Outer shadow */}
      <Circle cx="50" cy="52" r="46" fill="rgba(0,0,0,0.4)" />
      
      {/* Main circle background - deep void black */}
      <Circle cx="50" cy="50" r="46" fill="#150B00" />
      
      {/* Subtle inner darkness gradient */}
      <Circle cx="50" cy="50" r="40" fill="#0A0500" opacity="0.5" />
      
      {/* Dark border with slight purple tint */}
      <Circle cx="50" cy="50" r="46" fill="none" stroke="#2A1A2A" strokeWidth="4" />
      
      {/* Skull symbol */}
      <G fill="#BAB1A8">
        {/* Skull cranium */}
        <Path
          d="M50 20 
             C32 20 22 32 22 48 
             C22 58 26 65 32 70 
             L32 78 L40 78 L42 72 
             L50 75 
             L58 72 L60 78 L68 78 L68 70 
             C74 65 78 58 78 48 
             C78 32 68 20 50 20 Z"
        />
        
        {/* Left eye socket */}
        <Circle cx="38" cy="48" r="8" fill="#150B00" />
        
        {/* Right eye socket */}
        <Circle cx="62" cy="48" r="8" fill="#150B00" />
        
        {/* Nose cavity - inverted triangle */}
        <Path
          d="M50 54 L45 62 L55 62 Z"
          fill="#150B00"
        />
        
        {/* Teeth row */}
        <Path
          d="M36 70 L36 78 L40 78 L40 72 L44 78 L48 72 L52 78 L56 72 L60 78 L64 78 L64 70"
          fill="none"
          stroke="#150B00"
          strokeWidth="2"
        />
      </G>
      
      {/* Subtle highlight on skull */}
      <Path
        d="M35 35 Q50 28 65 35"
        fill="none"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      
      {/* Top edge highlight */}
      <Path
        d="M20 35 Q50 15 80 35"
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Svg>
  );
};

export default BlackMana;
