import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

export type IconName =
  | 'arrow-left'
  | 'arrow-up-right'
  | 'arrow-right'
  | 'play'
  | 'pause'
  | 'reset'
  | 'step'
  | 'check'
  | 'close'
  | 'spark'
  | 'flame'
  | 'clock'
  | 'layers';

type Props = { name: IconName; size?: number; color?: string };

/** Hand-drawn 24px stroke icon set, so the app needs no icon font. */
export function Icon({ name, size = 20, color = '#0C0B14' }: Props) {
  const stroke = {
    stroke: color,
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'arrow-left' && <Path d="M19 12H5M11 6l-6 6 6 6" {...stroke} />}
      {name === 'arrow-right' && <Path d="M5 12h14M13 6l6 6-6 6" {...stroke} />}
      {name === 'arrow-up-right' && <Path d="M7 17L17 7M8 7h9v9" {...stroke} />}
      {name === 'play' && <Path d="M8 5.5v13l10.5-6.5L8 5.5z" fill={color} />}
      {name === 'pause' && (
        <Path d="M8 5v14M16 5v14" {...stroke} strokeWidth={3} />
      )}
      {name === 'reset' && (
        <Path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" {...stroke} />
      )}
      {name === 'step' && <Path d="M6 6l6 6-6 6M14 6v12" {...stroke} />}
      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7.5" {...stroke} />}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...stroke} />}
      {name === 'spark' && (
        <Path
          d="M12 3c.6 4.6 3.4 7.4 9 9-5.6 1.6-8.4 4.4-9 9-.6-4.6-3.4-7.4-9-9 5.6-1.6 8.4-4.4 9-9z"
          fill={color}
        />
      )}
      {name === 'flame' && (
        <Path
          d="M12 21c4 0 7-2.7 7-6.6 0-3.9-3-6.4-4.6-9.4-.6 2.6-2 4-3.6 4.4.4-2.6-.3-4.8-2.3-6.4C8.3 6.7 5 9.6 5 14.4 5 18.3 8 21 12 21z"
          fill={color}
        />
      )}
      {name === 'clock' && (
        <>
          <Circle cx={12} cy={12} r={8.5} {...stroke} />
          <Path d="M12 7.5V12l3 2" {...stroke} />
        </>
      )}
      {name === 'layers' && (
        <Path
          d="M12 4l8.5 4.5L12 13 3.5 8.5 12 4zM3.5 13L12 17.5 20.5 13"
          {...stroke}
        />
      )}
    </Svg>
  );
}
