import React from 'react';
import { Modal, StyleSheet } from 'react-native';
import { Pressable, Text, useUnit, View } from './native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette } from '@signature/ui/theme';
import { PillButton, TextLink } from './Buttons';
import { Mascot } from './Mascot';
import { useStage } from './Screen';
import { text } from './text';

interface DialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  /** The safe answer, in green. */
  keep: string;
  onKeep: () => void;
  /** The other answer, as a link. */
  leave: string;
  onLeave: () => void;
  isLeavingHarmless?: boolean;
  onClose: () => void;
}

/** Question at the bottom of the screen, asked by the mascot. */
export const Dialog = ({
  isOpen,
  title,
  message,
  keep,
  onKeep,
  leave,
  onLeave,
  isLeavingHarmless = false,
  onClose,
}: DialogProps) => {
  const insets = useSafeAreaInsets();
  const unit = useUnit();
  const { isLying } = useStage();
  return (
    <Modal
      visible={isOpen}
      transparent
      supportedOrientations={['portrait', 'landscape']}
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable style={styles.veil} onPress={onClose} accessible={false} />
      <View
        style={[
          styles.card,
          unit > 1 && styles.cardOnTablet,
          isLying && styles.cardLying,
          { marginBottom: Math.max(insets.bottom / unit, 16) },
        ]}
        accessibilityViewIsModal
        accessibilityRole="alert"
      >
        {!isLying && (
          <View style={styles.mascot} pointerEvents="none">
            <Mascot size={164} />
          </View>
        )}
        <Text style={[text.title, styles.title]}>{title}</Text>
        <Text style={[text.body, styles.message]}>{message}</Text>
        <PillButton title={keep} onPress={onKeep} variant="green" />
        <TextLink
          title={leave}
          onPress={onLeave}
          color={isLeavingHarmless ? palette.sauge800 : palette.brique}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderRadius: 28,
    borderWidth: 4,
    gap: 14,
    marginHorizontal: 16,
    marginTop: 'auto',
    padding: 20,
    paddingBottom: 12,
    paddingTop: 72,
  },
  cardLying: {
    alignSelf: 'center',
    paddingTop: 20,
    width: 460,
  },
  cardOnTablet: {
    alignSelf: 'center',
    width: 400,
  },
  mascot: {
    alignSelf: 'center',
    position: 'absolute',
    top: -96,
  },
  message: {
    marginBottom: 6,
    textAlign: 'center',
  },
  title: {
    fontSize: 30,
    letterSpacing: -1.3,
    lineHeight: 32,
    textAlign: 'center',
  },
  veil: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(44, 44, 44, 0.6)',
  },
});
