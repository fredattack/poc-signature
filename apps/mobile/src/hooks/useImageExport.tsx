import React, { useState } from 'react';
import { Linking } from 'react-native';
import { Dialog } from '@/components/design/Dialog';
import { t } from '@/i18n';
import { saveToPhotos, shareImage } from '@/services/sharing/share-service';

type Task = 'share' | 'save';

/**
 * Send an image out of the app. Render `photosDialog` in the screen: it tells
 * what to do when Photos is closed to the app.
 */
export const useImageExport = (onMessage: (text: string) => void) => {
  const [task, setTask] = useState<Task | null>(null);
  const [isDenied, setIsDenied] = useState(false);

  const run = async (name: Task, action: () => Promise<void>) => {
    setTask(name);
    try {
      await action();
    } catch (error) {
      console.error(`Image ${name} error:`, error);
      onMessage(t('share.failed'));
    } finally {
      setTask(null);
    }
  };

  const close = () => setIsDenied(false);

  return {
    task,
    share: (makeImage: () => Promise<string>) =>
      run('share', async () => shareImage(await makeImage())),
    save: (makeImage: () => Promise<string>, onSaved?: () => void) =>
      run('save', async () => {
        if (!(await saveToPhotos(await makeImage()))) {
          setIsDenied(true);
        } else if (onSaved) {
          onSaved();
        } else {
          onMessage(t('share.saved'));
        }
      }),
    photosDialog: (
      <Dialog
        isOpen={isDenied}
        title={t('photos.deniedTitle')}
        message={t('photos.deniedText')}
        keep={t('common.openSettings')}
        onKeep={() => {
          close();
          void Linking.openSettings();
        }}
        leave={t('common.later')}
        onLeave={close}
        isLeavingHarmless
        onClose={close}
      />
    ),
  };
};
