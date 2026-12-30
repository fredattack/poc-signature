import { useState } from 'react';
import { Button, Input } from '@signature/ui/components';
import {
  colors,
  outline,
  radii,
  spacing,
  typography,
} from '@signature/ui/theme/web';
import { joinWaitlist } from '../waitlist';

type Status = 'idle' | 'sending' | 'joined';

const messages = {
  invalid: 'Vérifie ton adresse e-mail.',
  busy: 'Trop de demandes. Réessaie dans une minute.',
  failed: "Ça n'a pas marché. Réessaie dans un instant.",
};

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
    if (result !== 'joined') setError(messages[result]);
  };

  return (
    <div aria-live="polite">
      {status === 'joined' ? (
        <p style={typography.headingL}>
          C'est noté ! On t'écrit dès que l'app est prête.
        </p>
      ) : (
        <form
          onSubmit={submit}
          noValidate
          style={{
            backgroundColor: colors.surface.card,
            border: outline.thick,
            borderRadius: radii.generous,
            margin: '0 auto',
            maxWidth: 460,
            padding: spacing.md,
            textAlign: 'left',
          }}
        >
          <Input
            label="Ton e-mail"
            type="email"
            autoComplete="email"
            placeholder="toi@exemple.com"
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
            Préviens-moi
          </Button>
          <p
            style={{
              ...typography.caption,
              color: colors.text.secondary,
              marginTop: spacing.sm,
              textAlign: 'center',
            }}
          >
            On garde ton e-mail uniquement pour t'annoncer la sortie.
          </p>
        </form>
      )}
    </div>
  );
}
