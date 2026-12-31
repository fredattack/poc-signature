// The signed selfie, just after the signature

import React, { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '@/components/design/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { palette } from '@signature/ui/theme';
import { PillButton, RoundButton } from '@/components/design/Buttons';
import { useNotice } from '@/components/design/Notice';
import { Polaroid, Segments } from '@/components/design/Pieces';
import { Screen, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { Autograph } from '@/components/signature/Autograph';
import { variantOptions } from '@/constants/variants';
import { useImageExport } from '@/hooks/useImageExport';
import { useTrialEnd } from '@/hooks/useTrialEnd';
import { t } from '@/i18n';
import { useBackButton } from '@/lib/navigation';
import {
  type ExportVariant,
  renderSignature,
} from '@/services/export/signature-image';
import { useSignaturesStore } from '@/store/signatures-store';
import { type Drawing, useTrialStore } from '@/store/trial-store';

export default function SouvenirScreen() {
  const { mode, signatureId } = useLocalSearchParams<{
    mode?: string;
    signatureId?: string;
  }>();
  const isTrial = mode === 'trial';
  const trial = useTrialStore((state) => state.drawing);
  const saved = useSignaturesStore((state) =>
    state.signatures.find(({ id }) => id === signatureId)
  );
  const drawing = isTrial ? trial : saved;
  return (
    <Screen background="yellow" center={0.5}>
      {drawing && <Souvenir drawing={drawing} isTrial={isTrial} />}
    </Screen>
  );
}

const Souvenir = ({
  drawing,
  isTrial,
}: {
  drawing: Drawing;
  isTrial: boolean;
}) => {
  const router = useRouter();
  const { top, bottom } = useStage();
  const endTrial = useTrialEnd();
  const { show, notice } = useNotice();
  const { task, share, photosDialog } = useImageExport(show);
  const [variant, setVariant] = useState<ExportVariant>('signed');

  const keep = useCallback(() => {
    if (isTrial) {
      endTrial();
    } else {
      router.replace({
        pathname: '/who',
        params: { signatureId: drawing.id },
      });
    }
  }, [drawing.id, endTrial, isTrial, router]);
  useBackButton(keep);

  return (
    <View
      style={[styles.page, { paddingBottom: bottom, paddingTop: top + 14 }]}
    >
      <View style={styles.texts}>
        <Text
          style={[text.title, styles.centered]}
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {t(isTrial ? 'souvenir.trialTitle' : 'souvenir.title')}
        </Text>
        <Text style={[text.body, styles.centered, { color: palette.ink }]}>
          {t(
            isTrial
              ? 'souvenir.trialText'
              : drawing.photoPath
                ? 'souvenir.text'
                : 'souvenir.textBlank'
          )}
        </Text>
      </View>
      <View style={styles.middle}>
        <Polaroid imageWidth={252}>
          <Autograph drawing={drawing} variant={variant} width={252} />
        </Polaroid>
      </View>
      {drawing.photoPath && (
        <Segments
          options={variantOptions()}
          value={variant}
          onChange={setVariant}
        />
      )}
      <View style={styles.buttons}>
        <PillButton
          title={t('souvenir.keep')}
          onPress={keep}
          variant="green"
          style={styles.keep}
        />
        {isTrial && (
          <RoundButton
            icon="export"
            label={t('gallery.share')}
            background={palette.blanc}
            disabled={task !== null}
            onPress={() => void share(() => renderSignature(drawing, variant))}
            style={styles.share}
          />
        )}
      </View>
      {notice}
      {photosDialog}
    </View>
  );
};

const styles = StyleSheet.create({
  buttons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  centered: {
    textAlign: 'center',
  },
  keep: {
    flex: 1,
  },
  middle: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  page: {
    flex: 1,
    paddingHorizontal: 24,
  },
  share: {
    borderRadius: 14,
    height: 56,
    width: 56,
  },
  texts: {
    gap: 6,
  },
});
