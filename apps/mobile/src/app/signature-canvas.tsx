// Signature capture screen - the canvas stays put, only the form scrolls

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  type ViewInstance,
} from 'react-native';
import Animated, { SlideInUp } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SignatureCanvas } from '@/components/signature/SignatureCanvas';
import { ColorPickerDropdown } from '@/components/signature/ColorPickerDropdown';
import { BackgroundColorPicker } from '@/components/signature/BackgroundColorPicker';
import { Header } from '@/components/shared/Header';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import { useSignature } from '@/hooks/useSignature';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useHaptics } from '@/hooks/useHaptics';
import { useOrientation } from '@/hooks/useOrientation';
import { ANALYTICS_EVENTS } from '@/constants/analytics-events';
import { fonts, useThemeTokens } from '@signature/ui/theme';

// Custom canvas height for single-page layout (no scroll)
const COMPACT_CANVAS_HEIGHT = 280;

export default function SignatureCanvasScreen() {
  const router = useRouter();
  const canvasRef = useRef<ViewInstance | null>(null);
  const [clearSignal, setClearSignal] = useState(0);
  const [showLandscapeControls, setShowLandscapeControls] = useState(false);
  const { track } = useAnalytics();
  const haptics = useHaptics();
  const orientation = useOrientation();
  const theme = useThemeTokens();
  const { colors, tokens } = theme;
  const styles = useMemo(() => createStyles(theme), [theme]);

  const isLandscape = orientation === 'landscape';

  // Calculate canvas dimensions based on orientation
  const canvasDimensions = useMemo(() => {
    if (isLandscape) {
      const { width, height } = Dimensions.get('window');
      const horizontalMargin = tokens.spacing.md * 2; // Margins on both sides
      return {
        width: width - horizontalMargin, // Full width minus margins
        height: height - 100, // Space for floating controls at bottom
      };
    }
    return {
      width: undefined, // Let SignatureCanvas use its default
      height: COMPACT_CANVAS_HEIGHT,
    };
  }, [isLandscape, tokens.spacing.md]);

  const {
    paths,
    currentColor,
    backgroundColor,
    celebrityName,
    captureLocation,
    isSaving,
    error,
    isValid,
    validationError,
    addPath,
    clearCanvas,
    setColor,
    setBackgroundColor,
    setCelebrityName,
    setCanvasRef,
    toggleLocationCapture,
    saveSignature,
  } = useSignature({ enableLocation: true });

  useEffect(() => {
    setCanvasRef(canvasRef);
  }, [setCanvasRef]);

  useEffect(() => {
    track(ANALYTICS_EVENTS.SIGNATURE_STARTED);
  }, [track]);

  const handleClear = () => {
    haptics.triggerMedium();
    clearCanvas();
    setClearSignal((value) => value + 1);
  };

  const handleSave = async () => {
    const signature = await saveSignature();

    if (signature) {
      haptics.triggerSuccess();
      Alert.alert('Success', 'Signature saved successfully!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } else if (error) {
      haptics.triggerError();
      Alert.alert('Error', error);
    }
  };

  const handleBack = () => {
    if (paths.length > 0) {
      Alert.alert(
        'Discard Signature?',
        'You have an unsaved signature. Are you sure you want to go back?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => router.back(),
          },
        ]
      );
    } else {
      router.back();
    }
  };

  const handleInfo = () => {
    Alert.alert(
      'Signature Capture',
      'Draw the celebrity signature on the canvas using your finger. Choose a color, add the celebrity name, and optionally save location data.',
      [{ text: 'Got it' }]
    );
  };

  // Render landscape mode
  if (isLandscape) {
    return (
      <SafeAreaView
        style={[
          styles.landscapeContainer,
          { backgroundColor: colors.surface.background },
        ]}
        edges={['top', 'left', 'right', 'bottom']}
      >
        {/* Full-screen canvas */}
        <View style={styles.landscapeCanvasWrapper}>
          <SignatureCanvas
            color={currentColor}
            backgroundColor={backgroundColor}
            paths={paths}
            onStrokeComplete={addPath}
            captureRef={canvasRef}
            clearSignal={clearSignal}
            width={canvasDimensions.width}
            height={canvasDimensions.height}
            onBeginStroke={() => {
              haptics.triggerLight();
            }}
          />
        </View>

        {/* Toggle button for controls (bottom left) */}
        <TouchableOpacity
          style={[
            styles.landscapeToggleButton,
            {
              backgroundColor: colors.brand.primary,
              ...tokens.elevation.level3,
            },
          ]}
          onPress={() => {
            setShowLandscapeControls(!showLandscapeControls);
            haptics.triggerLight();
          }}
          accessibilityRole="button"
          accessibilityLabel="Toggle controls"
        >
          <Text
            style={[styles.landscapeToggleIcon, { color: colors.surface.card }]}
          >
            {showLandscapeControls ? '✕' : '🎨'}
          </Text>
        </TouchableOpacity>

        {/* Floating controls at bottom - shown on toggle */}
        {showLandscapeControls && (
          <Animated.View
            entering={SlideInUp.duration(300).springify()}
            exiting={SlideInUp.duration(200)}
            style={[
              styles.landscapeControls,
              {
                backgroundColor: colors.surface.card,
                ...tokens.elevation.level3,
              },
            ]}
          >
            <ColorPickerDropdown value={currentColor} onChange={setColor} />
            <BackgroundColorPicker
              value={backgroundColor}
              onChange={setBackgroundColor}
            />

            <TouchableOpacity
              onPress={handleClear}
              disabled={paths.length === 0}
              style={[
                styles.landscapeControlButton,
                paths.length === 0 && styles.controlButtonDisabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Clear canvas"
            >
              <Text
                style={[
                  styles.landscapeControlText,
                  {
                    color:
                      paths.length === 0
                        ? colors.text.tertiary
                        : colors.text.primary,
                  },
                ]}
              >
                ✕ Clear
              </Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </SafeAreaView>
    );
  }

  // Render portrait mode (original layout)
  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.surface.background }]}
      edges={['left', 'right', 'bottom']}
    >
      {/* Header */}
      <Header
        title="Capture Signature"
        leftAction={
          <View style={styles.backButtonContainer}>
            <Icon name="chevron-left" size="sm" color={colors.brand.primary} />
            <Text
              style={[styles.backButtonText, { color: colors.brand.primary }]}
            >
              Back
            </Text>
          </View>
        }
        onLeftPress={handleBack}
        rightAction={
          <TouchableOpacity onPress={handleInfo} style={styles.infoButton}>
            <Text style={[styles.infoIcon, { color: colors.text.secondary }]}>
              ⓘ
            </Text>
          </TouchableOpacity>
        }
      />

      {/* Main Content */}
      <View style={styles.content}>
        {/* Canvas Hint */}
        <Text style={[styles.canvasHint, { color: colors.text.secondary }]}>
          ✍️ Draw the signature
        </Text>

        {/* Signature Canvas with Inline Controls */}
        <View
          style={[
            styles.canvasWrapper,
            {
              borderColor: colors.brand.primary,
              backgroundColor: colors.surface.card,
              ...tokens.elevation.level2,
            },
          ]}
        >
          <SignatureCanvas
            color={currentColor}
            backgroundColor={backgroundColor}
            paths={paths}
            onStrokeComplete={addPath}
            captureRef={canvasRef}
            clearSignal={clearSignal}
            height={canvasDimensions.height}
            onBeginStroke={() => {
              haptics.triggerLight();
            }}
          />

          {/* Canvas Controls - Integrated */}
          <View
            style={[
              styles.canvasControls,
              { backgroundColor: colors.surface.backgroundTint },
            ]}
          >
            <View style={styles.pickerRow}>
              <ColorPickerDropdown value={currentColor} onChange={setColor} />
              <BackgroundColorPicker
                value={backgroundColor}
                onChange={setBackgroundColor}
              />
            </View>

            <View style={styles.controlButtons}>
              <TouchableOpacity
                onPress={() => {
                  // TODO: Implement undo functionality
                  Alert.alert('Undo', 'Undo feature coming soon!');
                }}
                style={styles.controlButton}
                accessibilityRole="button"
                accessibilityLabel="Undo last stroke"
              >
                <Text
                  style={[styles.controlText, { color: colors.text.primary }]}
                >
                  ↶ Undo
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleClear}
                disabled={paths.length === 0}
                style={[
                  styles.controlButton,
                  paths.length === 0 && styles.controlButtonDisabled,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Clear canvas"
              >
                <Text
                  style={[
                    styles.controlText,
                    {
                      color:
                        paths.length === 0
                          ? colors.text.tertiary
                          : colors.text.primary,
                    },
                  ]}
                >
                  ✕ Clear
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Form Fields - Compact */}
        <ScrollView
          style={styles.form}
          contentContainerStyle={styles.formSection}
          keyboardShouldPersistTaps="handled"
        >
          <Input
            label="Celebrity Name *"
            placeholder="Type or select..."
            value={celebrityName}
            onChangeText={(text) => {
              setCelebrityName(text);
            }}
            error={
              validationError && !celebrityName ? validationError : undefined
            }
            autoCapitalize="words"
            autoCorrect={false}
          />

          {/* Location Toggle - Compact Row */}
          <View style={styles.locationRow}>
            <View style={styles.locationLabelContainer}>
              <View style={styles.locationLabelWithIcon}>
                <Icon name="map-pin" size="xs" color={colors.text.primary} />
                <Text
                  style={[styles.locationLabel, { color: colors.text.primary }]}
                >
                  Location
                </Text>
              </View>
              <Text
                style={[styles.locationHint, { color: colors.text.secondary }]}
              >
                {captureLocation ? 'Will save' : 'Optional'}
              </Text>
            </View>
            <Switch
              value={captureLocation}
              onValueChange={toggleLocationCapture}
              trackColor={{
                false: colors.overlay.light,
                true: colors.brand.primary,
              }}
              thumbColor={colors.surface.card}
              ios_backgroundColor={colors.overlay.light}
            />
          </View>
        </ScrollView>

        {/* Validation Error Message */}
        {error && (
          <Text
            style={[styles.errorMessage, { color: colors.feedback.critical }]}
          >
            {error}
          </Text>
        )}
      </View>

      {/* Action Buttons - Fixed Footer */}
      <View
        style={[
          styles.buttonContainer,
          { borderTopColor: colors.overlay.light },
        ]}
      >
        <Button
          title={isSaving ? 'Saving...' : '💾 Save Signature'}
          onPress={() => void handleSave()}
          variant="primary"
          disabled={!isValid || isSaving}
          loading={isSaving}
          style={styles.saveButton}
        />
      </View>
    </SafeAreaView>
  );
}

const createStyles = ({ tokens }: ReturnType<typeof useThemeTokens>) =>
  StyleSheet.create({
    backButtonContainer: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: 4,
    },
    backButtonText: {
      fontFamily: fonts.semibold,
      fontSize: tokens.typography.body.fontSize,
    },
    buttonContainer: {
      borderTopWidth: 1,
      paddingBottom: tokens.spacing.md,
      paddingHorizontal: tokens.spacing.md,
      paddingTop: tokens.spacing.md,
    },
    canvasControls: {
      flexDirection: 'column',
      gap: tokens.spacing.sm,
      paddingHorizontal: tokens.spacing.sm,
      paddingVertical: tokens.spacing.sm,
    },
    canvasHint: {
      fontFamily: tokens.typography.caption.fontFamily,
      fontSize: tokens.typography.caption.fontSize,
      marginBottom: tokens.spacing.xs,
    },
    canvasWrapper: {
      borderRadius: tokens.radii.generous,
      borderWidth: 1.5,
      marginBottom: tokens.spacing.md,
      overflow: 'hidden',
    },
    container: {
      flex: 1,
    },
    content: {
      flex: 1,
      paddingBottom: tokens.spacing.sm,
      paddingHorizontal: tokens.spacing.md,
      paddingTop: tokens.spacing.sm,
    },
    controlButton: {
      paddingHorizontal: tokens.spacing.sm,
      paddingVertical: tokens.spacing.xs,
    },
    controlButtonDisabled: {
      opacity: 0.4,
    },
    controlButtons: {
      flexDirection: 'row',
      gap: tokens.spacing.sm,
    },
    controlText: {
      fontFamily: fonts.semibold,
      fontSize: tokens.typography.caption.fontSize,
    },
    errorMessage: {
      fontFamily: fonts.regular,
      fontSize: tokens.typography.caption.fontSize,
      marginTop: tokens.spacing.sm,
      textAlign: 'center',
    },
    form: {
      flex: 1,
    },
    formSection: {
      gap: tokens.spacing.md,
    },
    infoButton: {
      padding: tokens.spacing.xs,
    },
    infoIcon: {
      fontFamily: fonts.regular,
      fontSize: 20,
    },
    // Landscape mode styles
    landscapeCanvasWrapper: {
      alignItems: 'center',
      flex: 1,
      justifyContent: 'center',
    },
    landscapeContainer: {
      flex: 1,
    },
    landscapeControlButton: {
      paddingHorizontal: tokens.spacing.md,
      paddingVertical: tokens.spacing.sm,
    },
    landscapeControlText: {
      fontFamily: fonts.semibold,
      fontSize: tokens.typography.body.fontSize,
    },
    landscapeControls: {
      alignItems: 'center',
      borderRadius: tokens.radii.mild,
      bottom: tokens.spacing.xxl + tokens.spacing.md,
      flexDirection: 'row',
      gap: tokens.spacing.sm,
      left: tokens.spacing.md,
      paddingHorizontal: tokens.spacing.md,
      paddingVertical: tokens.spacing.sm,
      position: 'absolute',
      right: tokens.spacing.md,
    },
    landscapeToggleButton: {
      alignItems: 'center',
      borderRadius: 28,
      bottom: tokens.spacing.md,
      height: 56,
      justifyContent: 'center',
      left: tokens.spacing.md,
      position: 'absolute',
      width: 56,
    },
    landscapeToggleIcon: {
      fontFamily: fonts.regular,
      fontSize: 24,
      textAlign: 'center',
    },
    locationHint: {
      fontFamily: tokens.typography.caption.fontFamily,
      fontSize: tokens.typography.caption.fontSize,
    },
    locationLabel: {
      fontFamily: fonts.semibold,
      fontSize: tokens.typography.body.fontSize,
      marginLeft: tokens.spacing.xs,
    },
    locationLabelContainer: {
      flex: 1,
    },
    locationLabelWithIcon: {
      alignItems: 'center',
      flexDirection: 'row',
    },
    locationRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: tokens.spacing.sm,
      justifyContent: 'space-between',
    },
    pickerRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: tokens.spacing.xs,
      justifyContent: 'space-between',
      width: '100%',
    },
    saveButton: {
      minHeight: 56,
      width: '100%',
    },
  });
