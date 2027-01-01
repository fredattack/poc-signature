import { Share } from 'react-native';
import { APP_NAME } from '@/constants/app';
import { t } from '@/i18n';

/** Send one's code to a friend, with any app of the phone. */
export const invite = async (code: string): Promise<void> => {
  try {
    await Share.share({
      message: t('fans.inviteText', { app: APP_NAME, code }),
    });
  } catch {
    // Closed without sending: nothing to say
  }
};
