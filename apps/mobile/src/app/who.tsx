// Who signed, and where: right after the signature, or later to correct it

import React, { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  View,
} from '@/components/design/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { PlaceType, Signature } from '@signature/shared/types';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, RoundButton, TextLink } from '@/components/design/Buttons';
import { Field } from '@/components/design/Field';
import { Mascot } from '@/components/design/Mascot';
import { useNotice } from '@/components/design/Notice';
import { Polaroid, polaroidRoom, TopBar } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { Autograph } from '@/components/signature/Autograph';
import { Icon } from '@/components/ui/Icon';
import { useLocation } from '@/hooks/useLocation';
import { formatDay, t } from '@/i18n';
import { useBackButton } from '@/lib/navigation';
import { pictureSize } from '@/lib/strokes';
import { useSignaturesStore } from '@/store/signatures-store';

const PLACES: PlaceType[] = ['concert', 'stadium', 'convention', 'other'];

export default function WhoScreen() {
  const { signatureId, mode } = useLocalSearchParams<{
    signatureId: string;
    mode?: string;
  }>();
  const signature = useSignaturesStore((state) =>
    state.signatures.find(({ id }) => id === signatureId)
  );
  return (
    <Screen background={palette.eau}>
      {signature && <Who signature={signature} isEdit={mode === 'edit'} />}
    </Screen>
  );
}

const Who = ({
  signature,
  isEdit,
}: {
  signature: Signature;
  isEdit: boolean;
}) => {
  const router = useRouter();
  const { bottom, isLying, pictureWidth, room } = useStage();
  const size = pictureSize(
    signature,
    isLying ? pictureWidth - 24 : 96,
    isLying ? polaroidRoom(room) : undefined
  );
  const { show, notice } = useNotice();
  const { requestLocation, isLoading } = useLocation();
  const updateSignature = useSignaturesStore((state) => state.updateSignature);
  const [name, setName] = useState(signature.celebrityName);
  const [placeType, setPlaceType] = useState<PlaceType | undefined>(
    signature.placeType ?? (isEdit ? undefined : 'concert')
  );
  const [location, setLocation] = useState(signature.location);

  const leave = useCallback(() => {
    if (isEdit) {
      router.back();
    } else {
      router.replace({
        pathname: '/share',
        params: { signatureId: signature.id },
      });
    }
  }, [isEdit, router, signature.id]);
  useBackButton(leave);

  const save = async () => {
    try {
      await updateSignature(signature.id, {
        celebrityName: name.trim(),
        placeType,
        location,
      });
      leave();
    } catch {
      show(t('who.failed'));
    }
  };

  const locate = async () => {
    if (location) {
      setLocation(undefined);
      return;
    }
    const found = await requestLocation();
    if (found) {
      setLocation(found);
    } else {
      show(t('who.placeFailed'));
    }
  };

  const done = (
    <PillButton
      title={t(isEdit ? 'who.save' : 'who.done')}
      onPress={() => void save()}
      style={!isLying && [styles.done, { marginBottom: bottom }]}
    />
  );

  const exit = isEdit ? (
    <RoundButton icon="chevron-left" label={t('common.back')} onPress={leave} />
  ) : isLying ? (
    // The picture leaves no room for the words
    <RoundButton icon="x" label={t('common.later')} onPress={leave} />
  ) : (
    <TextLink title={t('common.later')} onPress={leave} />
  );
  const picture = (
    <Polaroid
      imageWidth={size.width}
      imageHeight={size.height}
      frame={isLying ? 12 : 8}
      tilt={isLying ? -4 : -6}
    >
      <Autograph drawing={signature} size={size} />
    </Polaroid>
  );
  const title = (
    <Text style={text.title} accessibilityRole="header">
      {t('who.title')}
    </Text>
  );
  const field = (
    <Field
      label={t('who.name')}
      placeholder={t('who.placeholder')}
      value={name}
      onChangeText={setName}
      autoCapitalize="words"
      autoCorrect={false}
      maxLength={100}
      returnKeyType="done"
      isBig
    />
  );
  const places = (
    <View
      style={[styles.places, isLying && styles.placesLying]}
      accessibilityRole="radiogroup"
      accessibilityLabel={t('who.where')}
    >
      {PLACES.map((place) => {
        const isSelected = place === placeType;
        return (
          <Pressable
            key={place}
            onPress={() => setPlaceType(place)}
            style={[
              styles.place,
              isLying && styles.placeLying,
              isSelected && styles.placeSelected,
            ]}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
          >
            <Mascot size={isLying ? 42 : 58} scene={place} />
            <Text
              style={[styles.placeText, isLying && styles.placeTextLying]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {t(`places.${place}`)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
  const details = (
    <View style={styles.details}>
      <View style={styles.date}>
        <Icon name="calendar" size={22} weight="bold" color={palette.ink} />
        <Text style={styles.dateText}>{formatDay(signature.capturedAt)}</Text>
      </View>
      <PillButton
        title={location?.city ?? t('who.place')}
        onPress={() => void locate()}
        variant="small"
        icon={location ? 'x' : 'map-pin'}
        loading={isLoading}
        style={styles.locate}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      {isLying ? (
        <SideBySide corner={exit} picture={picture} sheet={palette.creme}>
          {title}
          {field}
          {places}
          {details}
          {done}
        </SideBySide>
      ) : (
        <>
          <TopBar>
            {!isEdit && <View />}
            {exit}
          </TopBar>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.head}>
              {picture}
              <View style={styles.headTexts}>
                {title}
                <Text style={[text.body, styles.sub]}>{t('who.text')}</Text>
              </View>
            </View>
            {field}
            <View style={styles.where}>
              <Text style={text.label}>{t('who.where')}</Text>
              {places}
            </View>
            {details}
          </ScrollView>
          {done}
        </>
      )}
      {notice}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  content: {
    gap: 22,
    paddingBottom: 20,
    paddingHorizontal: 24,
    // The corner of the tilted photo goes above it
    paddingTop: 10,
  },
  date: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 48,
  },
  dateText: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 16,
  },
  details: {
    flexDirection: 'row',
    gap: 10,
  },
  done: {
    marginHorizontal: 24,
  },
  head: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 20,
  },
  headTexts: {
    flex: 1,
    gap: 8,
  },
  locate: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  place: {
    alignItems: 'center',
    backgroundColor: palette.sauge100,
    borderColor: palette.sauge100,
    borderRadius: 20,
    borderWidth: 4,
    flexDirection: 'row',
    flexGrow: 1,
    gap: 4,
    height: 92,
    paddingLeft: 4,
    paddingRight: 6,
    width: '47%',
  },
  placeLying: {
    flexBasis: 0,
    flexDirection: 'column',
    gap: 0,
    height: 72,
    justifyContent: 'center',
    paddingLeft: 2,
    paddingRight: 2,
    width: 'auto',
  },
  placeSelected: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
  },
  placeText: {
    color: palette.ink,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 15,
  },
  placeTextLying: {
    flex: 0,
    fontSize: 12,
  },
  places: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  placesLying: {
    flexWrap: 'nowrap',
    gap: 6,
  },
  sub: {
    color: palette.ink,
    fontSize: 16,
    lineHeight: 22,
  },
  where: {
    gap: 8,
  },
});
