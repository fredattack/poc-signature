// The language of the app: the one of the phone, or another one

import React from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { RoundButton } from '@/components/design/Buttons';
import { Mascot } from '@/components/design/Mascot';
import { Pressable, ScrollView, Text, View } from '@/components/design/native';
import { TopBar } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { Icon } from '@/components/ui/Icon';
import { LANGUAGE_NAMES, LANGUAGES, t } from '@/i18n';
import { useLanguageStore } from '@/store/language-store';

export default function LanguageScreen() {
  return (
    <Screen background={palette.sauge200}>
      <Languages />
    </Screen>
  );
}

const Languages = () => {
  const router = useRouter();
  const { width, bottom, isLying, pictureWidth, room } = useStage();
  const { choice, choose } = useLanguageStore();
  const back = (
    <RoundButton
      icon="chevron-left"
      label={t('common.back')}
      onPress={() => router.back()}
    />
  );
  const title = (
    <Text style={text.title} accessibilityRole="header">
      {t('settings.language')}
    </Text>
  );
  const choices = (
    <View style={styles.rows} accessibilityRole="radiogroup">
      {[null, ...LANGUAGES].map((language) => {
        const isChosen = choice === language;
        return (
          <Pressable
            key={language ?? 'phone'}
            onPress={() => choose(language)}
            style={[styles.row, isLying && styles.lowRow]}
            accessibilityRole="radio"
            accessibilityState={{ checked: isChosen }}
          >
            <Text style={styles.name}>
              {language
                ? LANGUAGE_NAMES[language]
                : t('settings.phoneLanguage')}
            </Text>
            {isChosen && (
              <Icon
                name="check"
                size={22}
                weight="bold"
                color={palette.indigo}
              />
            )}
          </Pressable>
        );
      })}
    </View>
  );
  if (isLying) {
    return (
      <SideBySide
        corner={back}
        picture={<Mascot size={Math.min(260, room - 30, pictureWidth)} />}
      >
        {title}
        {choices}
      </SideBySide>
    );
  }
  return (
    <>
      <TopBar>{back}</TopBar>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottom + 20, width },
        ]}
      >
        {title}
        {choices}
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    gap: 18,
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  lowRow: {
    minHeight: 44,
  },
  name: {
    color: palette.ink,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 17,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 56,
    paddingHorizontal: 20,
  },
  rows: {
    backgroundColor: palette.creme,
    borderRadius: 24,
    paddingVertical: 4,
  },
});
