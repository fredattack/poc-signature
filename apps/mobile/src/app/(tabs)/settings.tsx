import React from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { contour, fonts, radii, useThemeTokens } from '@signature/ui/theme';
import { Toggle } from '@/components/ui';

export default function SettingsScreen() {
  const { colors, mode, setThemeMode } = useThemeTokens();

  const isDarkMode = mode === 'dark';

  const handleThemeToggle = (enabled: boolean) => {
    console.log('🔄 Toggle pressed! enabled:', enabled);
    console.log('📊 Current mode:', mode);
    const newMode = enabled ? 'dark' : 'light';
    console.log('✨ Setting theme to:', newMode);
    void setThemeMode(newMode);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.surface.background }]}
    >
      {/* Header */}
      <View
        style={[styles.header, { borderBottomColor: colors.overlay.light }]}
      >
        <Text style={[styles.headerTitle, { color: colors.text.primary }]}>
          Settings
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.secondary }]}>
            APPEARANCE
          </Text>

          {/* Dark Mode Toggle */}
          <View
            style={[
              styles.settingRow,
              {
                backgroundColor: colors.surface.card,
                borderColor: colors.border.contour,
              },
            ]}
          >
            <View style={styles.settingInfo}>
              <Text
                style={[styles.settingLabel, { color: colors.text.primary }]}
              >
                Dark Mode
              </Text>
              <Text
                style={[
                  styles.settingDescription,
                  { color: colors.text.secondary },
                ]}
              >
                {isDarkMode ? 'Dark theme enabled' : 'Light theme enabled'}
              </Text>
            </View>
            <Toggle value={isDarkMode} onToggle={handleThemeToggle} />
          </View>
        </View>

        {/* App Info Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.secondary }]}>
            ABOUT
          </Text>

          <View
            style={[
              styles.settingRow,
              {
                backgroundColor: colors.surface.card,
                borderColor: colors.border.contour,
              },
            ]}
          >
            <View style={styles.settingInfo}>
              <Text
                style={[styles.settingLabel, { color: colors.text.primary }]}
              >
                Version
              </Text>
              <Text
                style={[
                  styles.settingDescription,
                  { color: colors.text.secondary },
                ]}
              >
                1.0.0
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.settingRow,
              {
                backgroundColor: colors.surface.card,
                borderColor: colors.border.contour,
              },
            ]}
          >
            <View style={styles.settingInfo}>
              <Text
                style={[styles.settingLabel, { color: colors.text.primary }]}
              >
                Current Theme
              </Text>
              <Text
                style={[
                  styles.settingDescription,
                  { color: colors.text.secondary },
                ]}
              >
                {mode === 'dark' ? 'Dark' : 'Light'}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.settingRow,
              {
                backgroundColor: colors.surface.card,
                borderColor: colors.border.contour,
              },
            ]}
          >
            <View style={styles.settingInfo}>
              <Text
                style={[styles.settingLabel, { color: colors.text.primary }]}
              >
                Platform
              </Text>
              <Text
                style={[
                  styles.settingDescription,
                  { color: colors.text.secondary },
                ]}
              >
                {Platform.OS === 'ios' ? 'iOS' : 'Android'}
              </Text>
            </View>
          </View>
        </View>

        {/* Debug Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.secondary }]}>
            DEBUG
          </Text>

          <View
            style={[
              styles.debugBox,
              {
                backgroundColor: colors.surface.card,
                borderColor: colors.border.contour,
              },
            ]}
          >
            <Text style={[styles.debugText, { color: colors.text.tertiary }]}>
              Mode: {mode}
            </Text>
            <Text style={[styles.debugText, { color: colors.text.tertiary }]}>
              Background: {colors.surface.background}
            </Text>
            <Text style={[styles.debugText, { color: colors.text.tertiary }]}>
              Primary Color: {colors.brand.primary}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  checkmark: {
    fontFamily: fonts.semibold,
    fontSize: 20,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingVertical: 16,
  },
  debugBox: {
    borderRadius: radii.regular,
    borderWidth: contour.thin,
    marginHorizontal: 16,
    padding: 16,
  },
  debugText: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 13,
    marginBottom: 4,
  },
  header: {
    borderBottomWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  headerTitle: {
    fontFamily: fonts.semibold,
    fontSize: 22,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    letterSpacing: 0.5,
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  settingDescription: {
    fontFamily: fonts.regular,
    fontSize: 13,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    marginBottom: 4,
  },
  settingRow: {
    alignItems: 'center',
    borderRadius: radii.regular,
    borderWidth: contour.thin,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
    marginHorizontal: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
});
