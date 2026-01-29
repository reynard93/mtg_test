import React from 'react';
import Svg, { Circle, Path, G } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface WhiteManaProps {
  size?: number;
  style?: ViewStyle;
}

export const WhiteMana: React.FC<WhiteManaProps> = ({ size = 24, style }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={style} testID="white-mana">
      {/* Outer shadow for depth */}
      <Circle cx="50" cy="52" r="46" fill="rgba(0,0,0,0.3)" />
      
      {/* Main circle background - warm parchment */}
      <Circle cx="50" cy="50" r="46" fill="#F8F6D8" />
      
      {/* Inner gradient ring */}
      <Circle cx="50" cy="50" r="42" fill="none" stroke="#E8E4C0" strokeWidth="2" />
      
      {/* Black border */}
      <Circle cx="50" cy="50" r="46" fill="none" stroke="#1A1A1A" strokeWidth="4" />
      
      {/* Sun symbol - central circle */}
      <Circle cx="50" cy="50" r="12" fill="#1A1A1A" />
      
      {/* Sun rays - 8 pointed starburst */}
      <G fill="#1A1A1A">
        {/* Main cardinal rays */}
        <Path d="M50 10 L54 38 L50 42 L46 38 Z" />
        <Path d="M50 90 L54 62 L50 58 L46 62 Z" />
        <Path d="M10 50 L38 46 L42 50 L38 54 Z" />
        <Path d="M90 50 L62 46 L58 50 L62 54 Z" />
        
        {/* Diagonal rays */}
        <Path d="M21.7 21.7 L40 42 L38 46 L34 44 Z" />
        <Path d="M78.3 78.3 L60 58 L62 54 L66 56 Z" />
        <Path d="M78.3 21.7 L58 40 L54 38 L56 34 Z" />
        <Path d="M21.7 78.3 L42 60 L46 62 L44 66 Z" />
      </G>
      
      {/* Highlight on top edge */}
      <Path
        d="M20 35 Q50 15 80 35"
        fill="none"
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Svg>
  );
};

export default WhiteMana;
