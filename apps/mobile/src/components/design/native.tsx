// The React Native components, for screens drawn in the units of the design.
// On a phone they change nothing. On a tablet everything grows by the same
// factor: enlarging the finished screen instead would blur the texts.

import React, { createContext, useContext } from 'react';
import * as Native from 'react-native';

const UnitContext = createContext(1);

/** Points on screen for one unit of the design. */
export const useUnit = () => useContext(UnitContext);
export const Unit = UnitContext.Provider;

const SIZE_KEY =
  /^(width|height|(min|max)(Width|Height)|top|right|bottom|left|margin.*|padding.*|border.*(Width|Radius)|gap|(row|column)Gap|fontSize|lineHeight|letterSpacing)$/;

type Style = Record<string, unknown>;

const enlargeValue = (key: string, value: unknown, unit: number): unknown => {
  if (typeof value === 'number') {
    return SIZE_KEY.test(key) ? value * unit : value;
  }
  if (key === 'boxShadow' && typeof value === 'string') {
    return value.replace(
      /(-?[\d.]+)px/g,
      (_, size: string) => `${Number(size) * unit}px`
    );
  }
  if (key === 'transform' && Array.isArray(value)) {
    return value.map((step: Style) =>
      Object.fromEntries(
        Object.entries(step).map(([name, amount]) => [
          name,
          name.startsWith('translate') && typeof amount === 'number'
            ? amount * unit
            : amount,
        ])
      )
    );
  }
  return value;
};

/** The same style, `unit` times larger. */
export const enlarge = <T,>(style: T, unit: number): T => {
  if (unit === 1 || !style) {
    return style;
  }
  const flat = Native.StyleSheet.flatten(
    style as Native.StyleProp<Native.ViewStyle>
  ) as Style;
  return Object.fromEntries(
    Object.entries(flat).map(([key, value]) => [
      key,
      enlargeValue(key, value, unit),
    ])
  ) as T;
};

type Props<C extends React.ElementType> = React.ComponentProps<C>;

/**
 * How a page makes room for the keyboard. On iOS its list does it alone, with
 * `automaticallyAdjustKeyboardInsets`, and brings the field being typed in
 * above the keyboard. Lifting the page as well would leave a double gap.
 */
export const KEYBOARD_LIFT =
  Native.Platform.OS === 'ios' ? undefined : 'padding';

export const View = ({ style, ...props }: Props<typeof Native.View>) => (
  <Native.View {...props} style={enlarge(style, useUnit())} />
);

export const Text = ({ style, ...props }: Props<typeof Native.Text>) => (
  <Native.Text {...props} style={enlarge(style, useUnit())} />
);

export const Image = ({ style, ...props }: Props<typeof Native.Image>) => (
  <Native.Image {...props} style={enlarge(style, useUnit())} />
);

export const TextInput = ({
  style,
  ...props
}: Props<typeof Native.TextInput>) => (
  <Native.TextInput {...props} style={enlarge(style, useUnit())} />
);

export const KeyboardAvoidingView = ({
  style,
  ...props
}: Props<typeof Native.KeyboardAvoidingView>) => (
  <Native.KeyboardAvoidingView {...props} style={enlarge(style, useUnit())} />
);

export const ScrollView = ({
  style,
  contentContainerStyle,
  ...props
}: Props<typeof Native.ScrollView>) => {
  const unit = useUnit();
  return (
    <Native.ScrollView
      {...props}
      style={enlarge(style, unit)}
      contentContainerStyle={enlarge(contentContainerStyle, unit)}
    />
  );
};

export const Pressable = ({
  style,
  ...props
}: Props<typeof Native.Pressable>) => {
  const unit = useUnit();
  return (
    <Native.Pressable
      {...props}
      style={
        typeof style === 'function'
          ? (state) => enlarge(style(state), unit)
          : enlarge(style, unit)
      }
    />
  );
};
