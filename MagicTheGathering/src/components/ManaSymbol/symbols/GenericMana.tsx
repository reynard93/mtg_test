import React from 'react';
import Svg, { Circle, Text as SvgText, Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface GenericManaProps {
  amount: number | string;
  size?: number;
  style?: ViewStyle;
}

export const GenericMana: React.FC<GenericManaProps> = ({ amount, size = 24, style }) => {
  const displayValue = String(amount);
  const isLargeNumber = displayValue.length > 1;
  const fontSize = isLargeNumber ? 32 : 42;
  
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={style} testID="generic-mana">
      <Defs>
        <LinearGradient id="genericGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#A8A8A8" />
          <Stop offset="100%" stopColor="#787878" />
        </LinearGradient>
      </Defs>
      
      {/* Outer shadow */}
      <Circle cx="50" cy="52" r="46" fill="rgba(0,0,0,0.25)" />
      
      {/* Main circle background - neutral gray */}
      <Circle cx="50" cy="50" r="46" fill="#9E9E9E" />
      
      {/* Inner gradient for depth */}
      <Circle cx="50" cy="50" r="42" fill="url(#genericGradient)" opacity="0.5" />
      
      {/* Black border */}
      <Circle cx="50" cy="50" r="46" fill="none" stroke="#1A1A1A" strokeWidth="4" />
      
      {/* Number/X text */}
      <SvgText
        x="50"
        y="50"
        textAnchor="middle"
        alignmentBaseline="central"
        fontSize={fontSize}
        fontWeight="bold"
        fill="#1A1A1A"
        dy="4"
      >
        {displayValue}
      </SvgText>
      
      {/* Top highlight */}
      <Path
        d="M20 35 Q50 15 80 35"
        fill="none"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Svg>
  );
};

export default GenericMana;
