import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName = 'sun' | 'moon' | 'journal' | 'growth' | 'profile' | 'sparkle' | 'arrow' | 'play' | 'pause' | 'edit' | 'check' | 'calendar' | 'headphones';

export function Icon({ name, color = '#7963A7', size = 24 }: { name: IconName; color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {name === 'sun' && <><Circle cx="12" cy="12" r="4" /><Path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>}
      {name === 'moon' && <Path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z" />}
      {name === 'journal' && <><Rect x="5" y="3" width="15" height="18" rx="3" /><Path d="M8 3v18M12 8h4m-4 4h4M3 7h3m-3 5h3m-3 5h3" /></>}
      {name === 'growth' && <><Path d="M12 21V10m0 6C5 17 3 12 4 8c5-1 8 2 8 8Zm0-5c0-5 3-8 8-8 1 5-2 8-8 8Z" /></>}
      {name === 'profile' && <><Circle cx="12" cy="8" r="4" /><Path d="M4 21v-2a8 8 0 0 1 16 0v2" /></>}
      {name === 'sparkle' && <><Path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" /><Path d="M20 2v4m-2-2h4" /></>}
      {name === 'arrow' && <Path d="M5 12h14m-5-5 5 5-5 5" />}
      {name === 'play' && <Path d="m9 5 11 7-11 7V5Z" fill={color} stroke="none" />}
      {name === 'pause' && <><Rect x="6" y="5" width="4" height="14" rx="1" fill={color} stroke="none" /><Rect x="14" y="5" width="4" height="14" rx="1" fill={color} stroke="none" /></>}
      {name === 'edit' && <><Path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-4L4 15v5Z" /></>}
      {name === 'check' && <Path d="m5 12 4 4L19 6" />}
      {name === 'calendar' && <><Rect x="3" y="5" width="18" height="16" rx="3" /><Path d="M7 3v4m10-4v4M3 11h18m-13 4h1m6 0h1" /></>}
      {name === 'headphones' && <><Path d="M4 14v-3a8 8 0 0 1 16 0v3" /><Rect x="3" y="12" width="4" height="8" rx="2" /><Rect x="17" y="12" width="4" height="8" rx="2" /></>}
    </Svg>
  );
}
