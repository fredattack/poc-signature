import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton } from '@/components/design/Buttons';
import { Field } from '@/components/design/Field';
import { Pressable, Text, View } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { text } from '@/components/design/text';
import { FanPage } from '@/components/fans/FanPage';
import { REASON_KEYS } from '@/components/fans/reasons';
import { Icon } from '@/components/ui/Icon';
import { useFanAction } from '@/hooks/useFans';
import { t } from '@/i18n';
import {
  fansApi,
  REPORT_REASONS,
  type ReportReason,
  type ReportTarget,
} from '@/services/cloud/fans';
import { flash } from '@/store/flash-store';

export default function ReportScreen() {
  const { target = 'post_id', id } = useLocalSearchParams<{
    target?: ReportTarget;
    id?: string;
  }>();
  const router = useRouter();
  const { show, notice } = useNotice();
  const { act, isRunning } = useFanAction(show);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  // Only a picture shows someone
  const reasons = REPORT_REASONS.filter(
    (choice) => choice !== 'its_me' || target === 'post_id'
  );

  const send = async (chosen: ReportReason) => {
    const isSent = await act(() =>
      fansApi.report({
        [target]: id,
        reason: chosen,
        details: details.trim() || undefined,
      })
    );
    if (isSent) {
      flash(t('fans.reported'));
      router.back();
    }
  };

  return (
    <FanPage lines={[t('fans.report')]} over={notice}>
      <Text style={[text.label, styles.question]}>{t('fans.reportTitle')}</Text>
      <View style={styles.reasons} accessibilityRole="radiogroup">
        {reasons.map((choice) => (
          <Pressable
            key={choice}
            onPress={() => setReason(choice)}
            style={styles.reason}
            accessibilityRole="radio"
            accessibilityState={{ checked: choice === reason }}
          >
            <View style={[styles.dot, choice === reason && styles.dotOn]}>
              {choice === reason && (
                <Icon
                  name="check"
                  size={16}
                  weight="bold"
                  color={palette.blanc}
                />
              )}
            </View>
            <Text style={styles.reasonText}>{t(REASON_KEYS[choice])}</Text>
          </Pressable>
        ))}
      </View>
      {reason === 'its_me' && (
        <Text style={text.label}>{t('fans.itsMeText')}</Text>
      )}
      <Field
        label={t('fans.details')}
        value={details}
        onChangeText={setDetails}
        maxLength={500}
      />
      <PillButton
        title={t('fans.reportSend')}
        disabled={!reason}
        loading={isRunning}
        onPress={() => reason && void send(reason)}
      />
    </FanPage>
  );
}

const styles = StyleSheet.create({
  dot: {
    alignItems: 'center',
    borderColor: palette.ink,
    borderRadius: 999,
    borderWidth: 3,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  dotOn: {
    backgroundColor: palette.sauge600,
  },
  question: {
    textAlign: 'center',
  },
  reason: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    minHeight: 50,
    paddingHorizontal: 16,
  },
  reasonText: {
    color: palette.ink,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 21,
  },
  reasons: {
    backgroundColor: palette.creme,
    borderRadius: 24,
    paddingVertical: 6,
  },
});
