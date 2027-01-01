import React, { useState } from 'react';
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { fonts, palette } from '@signature/ui/theme';
import { Logo } from '@/components/design/Logo';
import { Text, useUnit, View } from '@/components/design/native';
import { t } from '@/i18n';

/** Height of the stub, above the dotted line. */
const CUT = 94;
const RADIUS = 24;
const NOTCH = 13;
/** Half of the outline, which must stay inside. */
const EDGE = 2;

const outlineOf = (width: number, height: number): string => {
  const right = width - EDGE;
  const bottom = height - EDGE;
  const corner = RADIUS + EDGE;
  return [
    `M${corner} ${EDGE}H${width - corner}Q${right} ${EDGE} ${right} ${corner}`,
    `V${CUT - NOTCH}A${NOTCH} ${NOTCH} 0 0 0 ${right} ${CUT + NOTCH}`,
    `V${height - corner}Q${right} ${bottom} ${width - corner} ${bottom}`,
    `H${corner}Q${EDGE} ${bottom} ${EDGE} ${height - corner}`,
    `V${CUT + NOTCH}A${NOTCH} ${NOTCH} 0 0 0 ${EDGE} ${CUT - NOTCH}`,
    `V${corner}Q${EDGE} ${EDGE} ${corner} ${EDGE}Z`,
  ].join('');
};

/** One month of signIdol+, as a ticket for a show. */
export const Ticket = ({
  width,
  children,
  style,
}: {
  width: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) => {
  const unit = useUnit();
  const [height, setHeight] = useState(0);
  return (
    <View
      style={[{ width }, style]}
      onLayout={({ nativeEvent }) =>
        setHeight(nativeEvent.layout.height / unit)
      }
    >
      {height > 0 && (
        <Svg
          style={StyleSheet.absoluteFill}
          width={width * unit}
          height={height * unit}
          viewBox={`0 0 ${width} ${height}`}
        >
          <Path
            d={outlineOf(width, height)}
            fill={palette.blanc}
            stroke={palette.ink}
            strokeWidth={EDGE * 2}
          />
          <Path
            d={`M${NOTCH + 10} ${CUT}H${width - NOTCH - 10}`}
            stroke={palette.ink}
            strokeWidth={3}
            strokeDasharray="3 9"
            strokeLinecap="round"
          />
        </Svg>
      )}
      <View style={styles.stub}>
        <Logo height={44} hasPlus />
        <Text style={styles.month}>
          {t('code.month1')}
          {'\n'}
          {t('code.month2')}
        </Text>
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  body: {
    paddingBottom: 18,
    paddingHorizontal: 22,
    paddingTop: 16,
  },
  month: {
    color: palette.ink,
    flexShrink: 1,
    fontFamily: fonts.displayBlack,
    fontSize: 19,
    letterSpacing: -0.4,
    lineHeight: 21,
    textAlign: 'right',
  },
  stub: {
    alignItems: 'center',
    flexDirection: 'row',
    height: CUT,
    justifyContent: 'space-between',
    paddingLeft: 14,
    paddingRight: 22,
  },
});
