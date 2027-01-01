import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { palette } from '@signature/ui/theme';
import { TextLink } from '@/components/design/Buttons';
import { Dialog } from '@/components/design/Dialog';
import { View } from '@/components/design/native';
import { t } from '@/i18n';
import { type Fan, fansApi, type ReportTarget } from '@/services/cloud/fans';
import { flash } from '@/store/flash-store';
import { useFanAction } from '@/hooks/useFans';

interface SafetyLinksProps {
  target: ReportTarget;
  id: string;
  /** Who can be blocked from here. */
  fan?: Fan;
  show: (text: string) => void;
  /** After a block, this page shows nothing any more. */
  onBlocked?: () => void;
}

/** On each selfie and each profile: report, and block. */
export const SafetyLinks = ({
  target,
  id,
  fan,
  show,
  onBlocked,
}: SafetyLinksProps) => {
  const router = useRouter();
  const { act } = useFanAction(show);
  const [isAsking, setIsAsking] = useState(false);

  const block = async (name: string, fanId: string) => {
    setIsAsking(false);
    if (await act(() => fansApi.block(fanId))) {
      flash(t('fans.blocked', { name }));
      onBlocked?.();
    }
  };

  return (
    <View style={styles.links}>
      <TextLink
        title={t('fans.report')}
        color={palette.sauge800}
        onPress={() =>
          router.push({ pathname: '/fans/report', params: { target, id } })
        }
      />
      {fan && (
        <>
          <TextLink
            title={t('fans.block', { name: fan.username })}
            color={palette.brique}
            onPress={() => setIsAsking(true)}
          />
          <Dialog
            isOpen={isAsking}
            title={t('fans.blockTitle', { name: fan.username })}
            message={t('fans.blockText')}
            keep={t('fans.cancel')}
            onKeep={() => setIsAsking(false)}
            leave={t('fans.block', { name: fan.username })}
            onLeave={() => void block(fan.username, fan.id)}
            onClose={() => setIsAsking(false)}
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
});
