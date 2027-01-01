import { useEffect, useRef, useState, type FormEvent } from 'react';
import { buttonStyle, Button, Input } from '@signature/ui/components';
import {
  colors,
  outline,
  palette,
  radii,
  typography,
} from '@signature/ui/theme/web';
import mascot from '@signature/ui/assets/mascotte-joie.svg';
import {
  listInvitations,
  markInvitation,
  type Invitation,
  type InvitationError,
} from '../invitations';
import { backdrops, outlined } from '../styles';

/** Only for the team, so only in French. */
const errors: Record<InvitationError, string> = {
  wrong: 'Ce n’est pas ça.',
  busy: 'Trop d’essais. Réessaie dans une minute.',
  failed: 'Ça n’a pas marché. Réessaie dans un instant.',
};

const day = (date: string) =>
  new Date(date).toLocaleDateString('fr-BE', { day: 'numeric', month: 'long' });

interface InvitationsProps {
  onClose: () => void;
}

export default function Invitations({ onClose }: InvitationsProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [password, setPassword] = useState('');
  const [codes, setCodes] = useState<Invitation[]>();
  const [error, setError] = useState<InvitationError>();
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const open = async (event: FormEvent) => {
    event.preventDefault();
    if (isBusy) return;

    setIsBusy(true);
    setError(undefined);
    const result = await listInvitations(password);
    setIsBusy(false);
    if (typeof result === 'string') setError(result);
    else setCodes(result);
  };

  return (
    <dialog
      ref={dialog}
      lang="fr"
      aria-label="Codes d’invitation"
      className="lp-invitations"
      onClose={onClose}
    >
      {codes ? (
        <List
          password={password}
          codes={codes}
          onChange={(changed) =>
            setCodes((all) =>
              all?.map((code) => (code.id === changed.id ? changed : code))
            )
          }
          onClose={() => dialog.current?.close()}
        />
      ) : (
        <div
          className="lp-invitations-door sa-on-dark"
          style={{ background: backdrops.night }}
        >
          <img src={mascot} alt="" width={150} height={150} />
          <h2 style={{ ...outlined, fontSize: 52, transform: 'rotate(-3deg)' }}>
            Coulisses
          </h2>
          <form
            onSubmit={open}
            style={{
              backgroundColor: colors.surface.card,
              border: outline.thick,
              borderRadius: radii.generous,
              color: colors.text.primary,
            }}
          >
            <Input
              label="Mot de passe"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={setPassword}
              error={error && errors[error]}
            />
            <Button type="submit" variant="action" fullWidth disabled={isBusy}>
              Ouvrir
            </Button>
          </form>
          <button
            type="button"
            className="lp-invitations-link"
            onClick={() => dialog.current?.close()}
          >
            Retour au site
          </button>
        </div>
      )}
    </dialog>
  );
}

interface ListProps {
  password: string;
  codes: Invitation[];
  onChange: (code: Invitation) => void;
  onClose: () => void;
}

function List({ password, codes, onChange, onClose }: ListProps) {
  const [showsUsed, setShowsUsed] = useState(false);
  const [copied, setCopied] = useState<number>();
  const [pending, setPending] = useState<number>();
  const [lastMarked, setLastMarked] = useState<number>();
  const [error, setError] = useState<InvitationError>();

  const used = codes.filter((code) => code.used_at);
  const free = codes.filter((code) => !code.used_at);

  const mark = async (id: number, isUsed: boolean) => {
    if (pending !== undefined) return;

    setPending(id);
    setError(undefined);
    const result = await markInvitation(password, id, isUsed);
    setPending(undefined);
    if (typeof result === 'string') {
      setError(result);
      return;
    }
    onChange(result);
    setLastMarked(isUsed ? id : undefined);
  };

  const copy = async ({ id, code }: Invitation) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(id);
    } catch {
      setCopied(undefined);
    }
  };

  const tabs = [
    { label: `À donner (${free.length})`, isUsed: false },
    { label: `Utilisés (${used.length})`, isUsed: true },
  ];

  return (
    <>
      <header
        className="lp-invitations-head sa-on-dark"
        style={{ background: backdrops.night, borderBottom: outline.thick }}
      >
        <div>
          <h2 style={typography.displayM}>{codes.length} invitations</h2>
          <button
            type="button"
            className="lp-invitations-tab"
            onClick={onClose}
          >
            Fermer
          </button>
        </div>
        <p>Chaque code offre 1 mois de signIdol+.</p>
        <div className="lp-invitations-tabs">
          {tabs.map(({ label, isUsed }) => (
            <button
              key={label}
              type="button"
              className="lp-invitations-tab"
              aria-pressed={showsUsed === isUsed}
              onClick={() => {
                setShowsUsed(isUsed);
                setLastMarked(undefined);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </header>
      <ul className="lp-invitations-list">
        {(showsUsed ? used : free).map((invitation) => (
          <li
            key={invitation.id}
            style={{ border: outline.thin, borderRadius: radii.regular }}
          >
            <p>
              <span>{codes.indexOf(invitation) + 1}</span>
              <strong>{invitation.code}</strong>
            </p>
            {invitation.used_at ? (
              <div>
                <span>Marqué le {day(invitation.used_at)}</span>
                <button
                  type="button"
                  className="lp-invitations-link"
                  onClick={() => mark(invitation.id, false)}
                >
                  Remettre
                </button>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  className="sa-press"
                  style={buttonStyle({ variant: 'action' })}
                  onClick={() => copy(invitation)}
                >
                  {copied === invitation.id ? 'Copié !' : 'Copier'}
                </button>
                <button
                  type="button"
                  className="sa-press"
                  style={buttonStyle({ variant: 'secondary' })}
                  disabled={pending === invitation.id}
                  onClick={() => mark(invitation.id, true)}
                >
                  Marquer utilisé
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="lp-invitations-toast" role="status">
        {error ? (
          <p style={{ backgroundColor: palette.ink }}>{errors[error]}</p>
        ) : (
          lastMarked !== undefined && (
            <p style={{ backgroundColor: palette.ink }}>
              Marqué utilisé
              <button
                type="button"
                className="lp-invitations-link"
                onClick={() => mark(lastMarked, false)}
              >
                Annuler
              </button>
            </p>
          )
        )}
      </div>
    </>
  );
}
