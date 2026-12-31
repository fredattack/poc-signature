import { useState } from 'react';
import { Button, Input } from '@signature/ui/components';
import {
  colors,
  outline,
  radii,
  spacing,
  typography,
} from '@signature/ui/theme/web';
import { addressOf, locale, t } from '../i18n';
import { legalTitles } from '../legal';
import { joinWaitlist } from '../waitlist';

type Status = 'idle' | 'sending' | 'joined';

export default function WaitlistForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string>();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === 'sending') return;

    setStatus('sending');
    setError(undefined);
    const result = await joinWaitlist(email);
    setStatus(result === 'joined' ? 'joined' : 'idle');
    if (result !== 'joined') setError(t.waitlist[result]);
  };

  return (
    <div
      aria-live="polite"
      style={{
        backgroundColor: colors.surface.card,
        border: outline.thick,
        borderRadius: radii.generous,
        maxWidth: 460,
        padding: spacing.md,
        width: '100%',
      }}
    >
      {status === 'joined' ? (
        <p style={typography.headingL}>{t.waitlist.joined}</p>
      ) : (
        <form onSubmit={submit} noValidate style={{ textAlign: 'left' }}>
          <Input
            label={t.waitlist.email}
            type="email"
            autoComplete="email"
            placeholder={t.waitlist.placeholder}
            value={email}
            onChange={setEmail}
            error={error}
          />
          <Button
            type="submit"
            variant="action"
            fullWidth
            disabled={status === 'sending'}
          >
            {t.waitlist.submit}
          </Button>
          <p
            style={{
              ...typography.caption,
              color: colors.text.secondary,
              marginTop: spacing.sm,
              textAlign: 'center',
            }}
          >
            {t.waitlist.privacy}
            {legalTitles && (
              <>
                {' '}
                <a
                  href={addressOf(locale, 'privacy')}
                  style={{ color: 'inherit' }}
                >
                  {legalTitles.privacy}
                </a>
              </>
            )}
          </p>
        </form>
      )}
    </div>
  );
}
