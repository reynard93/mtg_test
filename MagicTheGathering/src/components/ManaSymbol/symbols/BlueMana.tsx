import React from 'react';
import Svg, { Circle, Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface BlueManaProps {
  size?: number;
  style?: ViewStyle;
}

export const BlueMana: React.FC<BlueManaProps> = ({ size = 24, style }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={style} testID="blue-mana">
      <Defs>
        <LinearGradient id="blueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#1E90D0" />
          <Stop offset="100%" stopColor="#0A4A7A" />
        </LinearGradient>
        <LinearGradient id="dropletGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#1A1A1A" />
          <Stop offset="100%" stopColor="#2A2A2A" />
        </LinearGradient>
      </Defs>
      
      {/* Outer shadow */}
      <Circle cx="50" cy="52" r="46" fill="rgba(0,0,0,0.3)" />
      
      {/* Main circle background - deep ocean blue */}
      <Circle cx="50" cy="50" r="46" fill="#0E68AB" />
      
      {/* Inner subtle gradient overlay */}
      <Circle cx="50" cy="50" r="42" fill="url(#blueGradient)" opacity="0.3" />
      
      {/* Black border */}
      <Circle cx="50" cy="50" r="46" fill="none" stroke="#1A1A1A" strokeWidth="4" />
      
      {/* Water droplet symbol */}
      <Path
        d="M50 18 
           C50 18 72 45 72 60 
           C72 72 62 82 50 82 
           C38 82 28 72 28 60 
           C28 45 50 18 50 18 Z"
        fill="#1A1A1A"
      />
      
      {/* Droplet highlight - inner reflection */}
      <Path
        d="M42 55 
           C42 55 38 62 42 68 
           C44 71 48 72 50 70"
        fill="none"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      
      {/* Top highlight on circle */}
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

export default BlueMana;
