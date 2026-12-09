import Svg, { Circle, Path } from 'react-native-svg';

import { moods } from '@/data/journal';
import type { MoodId } from '@/types/models';

/** Original vector faces, shared by the picker, month view, and saved reviews. */
export function MoodIcon({ mood, size = 36 }: { mood: MoodId; size?: number }) {
  const palette = moods.find(item => item.id === mood)!;
  const mouth = {
    low: 'M12 24 Q18 18 24 24',
    tender: 'M13 23 Q16 21 18 23 Q20 25 23 23',
    okay: 'M13 23 H23',
    good: 'M12 21 Q18 28 24 21',
    radiant: 'M11 21 Q18 31 25 21 Z',
  }[mood];
  return <Svg width={size} height={size} viewBox="0 0 36 36" accessible={false}>
    <Circle cx="18" cy="18" r="16" fill={palette.fill} stroke={palette.ink} strokeWidth="1.2" />
    {mood === 'radiant' ? <Path d="M9 15 Q12 11 15 15 M21 15 Q24 11 27 15" fill="none" stroke={palette.ink} strokeWidth="1.8" strokeLinecap="round" /> : <><Circle cx="12" cy="15" r="1.4" fill={palette.ink} /><Circle cx="24" cy="15" r="1.4" fill={palette.ink} /></>}
    {mood === 'tender' ? <Path d="M9 10 L14 11 M22 11 L27 10" stroke={palette.ink} strokeWidth="1.2" strokeLinecap="round" /> : null}
    <Circle cx="9" cy="21" r="2.3" fill={palette.ink} opacity="0.1" />
    <Circle cx="27" cy="21" r="2.3" fill={palette.ink} opacity="0.1" />
    <Path d={mouth} stroke={palette.ink} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill={mood === 'radiant' ? palette.ink : 'none'} />
  </Svg>;
}
