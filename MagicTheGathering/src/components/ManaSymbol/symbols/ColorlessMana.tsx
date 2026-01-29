import React from 'react';
import Svg, { Circle, Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface ColorlessManaProps {
  size?: number;
  style?: ViewStyle;
}

export const ColorlessMana: React.FC<ColorlessManaProps> = ({ size = 24, style }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={style} testID="colorless-mana">
      <Defs>
        <LinearGradient id="colorlessGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#D8D0CC" />
          <Stop offset="50%" stopColor="#CBC2BF" />
          <Stop offset="100%" stopColor="#A8A0A0" />
        </LinearGradient>
        <LinearGradient id="diamondShine" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
          <Stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </LinearGradient>
      </Defs>
      
      {/* Outer shadow */}
      <Circle cx="50" cy="52" r="46" fill="rgba(0,0,0,0.25)" />
      
      {/* Main circle background - stone gray */}
      <Circle cx="50" cy="50" r="46" fill="#CBC2BF" />
      
      {/* Inner gradient for depth */}
      <Circle cx="50" cy="50" r="42" fill="url(#colorlessGradient)" />
      
      {/* Black border */}
      <Circle cx="50" cy="50" r="46" fill="none" stroke="#1A1A1A" strokeWidth="4" />
      
      {/* Diamond/Hedron symbol - geometric faceted shape */}
      <Path
        d="M50 18 
           L72 42 
           L72 58 
           L50 82 
           L28 58 
           L28 42 
           Z"
        fill="#1A1A1A"
      />
      
      {/* Diamond facet lines - inner geometry */}
      <Path
        d="M50 18 L50 82"
        fill="none"
        stroke="rgba(200,195,190,0.3)"
        strokeWidth="2"
      />
      <Path
        d="M28 42 L72 58"
        fill="none"
        stroke="rgba(200,195,190,0.25)"
        strokeWidth="2"
      />
      <Path
        d="M28 58 L72 42"
        fill="none"
        stroke="rgba(200,195,190,0.25)"
        strokeWidth="2"
      />
      
      {/* Center facet highlight */}
      <Path
        d="M50 35 L60 50 L50 65 L40 50 Z"
        fill="rgba(200,195,190,0.15)"
      />
      
      {/* Top highlight */}
      <Path
        d="M20 35 Q50 15 80 35"
        fill="none"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Svg>
  );
};

export default ColorlessMana;
