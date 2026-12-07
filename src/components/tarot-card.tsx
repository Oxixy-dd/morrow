import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { serif } from '@/constants/theme';
import type { DailyTarot } from '@/types/models';

export function TarotCard({ revealed = true, kind = 'star', small = false, card }: { revealed?: boolean; kind?: 'star' | 'moon' | 'sun'; small?: boolean; card?: DailyTarot }) {
  const gold = '#E3C995';
  const title = card?.cardName ?? `The ${kind}`;
  const artwork = card?.cardName === 'The Moon' ? 'moon' : card?.cardName === 'The Sun' ? 'sun' : kind;
  return (
    <View accessibilityLabel={revealed ? `Tarot card: ${title}${card ? `, ${card.orientation}` : ''}` : 'Your unrevealed daily tarot card'} style={[s.card, small && s.small, revealed && card?.orientation === 'reversed' && { transform: [{ rotate: '180deg' }] }]}>
      <Svg width="100%" height="100%" viewBox="0 0 180 270" fill="none">
        <Rect width="180" height="270" rx="15" fill={revealed ? '#4A3B68' : '#75618F'} />
        <Rect x="9" y="9" width="162" height="252" rx="10" stroke={gold} strokeWidth="0.8" />
        <Rect x="15" y="15" width="150" height="240" rx="7" stroke={gold} strokeOpacity="0.4" strokeWidth="0.5" />
        <Path d="M30 211V99a60 60 0 0 1 120 0v112Z" stroke={gold} strokeOpacity="0.7" />
        {[ [38, 39], [141, 47], [48, 111], [137, 131], [29, 157], [151, 177], [91, 27] ].map(([x,y],i) => <Path key={i} d={`M${x} ${y-3}v6m-3-3h6`} stroke={gold} strokeWidth="0.8" />)}
        {revealed ? <>
          {!card?.suit && artwork === 'star' && <><Path d="m90 59 7 22 23 1-18 14 6 22-18-13-18 13 6-22-18-14 23-1 7-22Z" fill={gold} /><Path d="M90 119v21m-22-26-11 15m55-15 11 15" stroke={gold} strokeOpacity="0.6" /></>}
          {!card?.suit && artwork === 'moon' && <Path d="M106 63a29 29 0 1 0 15 48 30 30 0 0 1-15-48Z" fill={gold} />}
          {!card?.suit && artwork === 'sun' && <G stroke={gold}><Circle cx="90" cy="92" r="21" fill={gold} />{Array.from({length:12},(_,i)=><Path key={i} d="M90 60v-8" transform={`rotate(${i*30} 90 92)`} />)}</G>}
          {card?.suit === 'Cups' && <Path d="M67 70h46v15a23 23 0 0 1-46 0V70Zm23 38v18m-14 0h28" stroke={gold} strokeWidth="2" />}
          {card?.suit === 'Wands' && <Path d="m80 127 20-65m-13 43-14-13m19-5 15-6m-10-9-8-11" stroke={gold} strokeWidth="3" />}
          {card?.suit === 'Swords' && <Path d="M90 59 83 102h14L90 59Zm-16 47h32m-16 0v20m-6 0h12" stroke={gold} strokeWidth="2" />}
          {card?.suit === 'Pentacles' && <><Circle cx="90" cy="91" r="29" stroke={gold} strokeWidth="2" /><Path d="m90 68 14 42-36-26h44l-36 26 14-42Z" stroke={gold} /></>}
          <Circle cx="68" cy="174" r="25" fill="#B7A7CD" fillOpacity="0.35" />
          <Path d="M30 194q34-52 65-6t55-18v41H30Z" fill="#A6B7CF" fillOpacity="0.6" />
          <Path d="M30 208q36-27 69-9t51-3v15H30Z" fill="#E6D8CF" fillOpacity="0.5" />
          <Path d="m92 153-6 59m5-46-11-9m10 23 12-11m-14 24-12-8" stroke={gold} strokeWidth="1.1" />
        </> : <>
          <Ellipse cx="90" cy="137" rx="46" ry="57" stroke={gold} strokeOpacity="0.55" />
          <Ellipse cx="90" cy="137" rx="32" ry="44" stroke={gold} strokeOpacity="0.35" />
          <Path d="M103 105a32 32 0 1 0 10 53 32 32 0 0 1-10-53Z" fill={gold} />
          <Path d="m123 113 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill={gold} />
          <Path d="M56 223h68m-45 6h22" stroke={gold} strokeWidth="0.6" />
        </>}
      </Svg>
      <Text numberOfLines={2} style={[s.caption, small && s.smallCaption]}>{revealed ? title.toUpperCase() : 'M O R R O W'}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: { width: 174, height: 261, borderRadius: 15, overflow: 'hidden', boxShadow: '0px 14px 28px rgba(52, 42, 80, 0.18)' },
  small: { width: 88, height: 132, borderRadius: 9 },
  caption: { position: 'absolute', bottom: 22, width: '100%', textAlign: 'center', fontFamily: serif, color: '#E3C995', letterSpacing: 2, fontSize: 10 },
  smallCaption: { fontSize: 6, bottom: 11, letterSpacing: 1 },
});
