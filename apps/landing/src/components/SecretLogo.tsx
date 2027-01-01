import { lazy, Suspense, useEffect, useState } from 'react';
import logo from '@signature/ui/assets/logo-sur-couleur.svg';
import mascot from '@signature/ui/assets/mascotte.svg';
import { APP_NAME } from '../brand';
import { hasInvitations } from '../invitations';

const Invitations = lazy(() => import('./Invitations'));

const TAPS = 5;
const FORGET_MS = 3000;

const image = (
  <img
    src={logo}
    alt={APP_NAME}
    width={1683}
    height={460}
    style={{ height: 'auto', width: 220 }}
  />
);

/** Five taps on the logo open the invitation codes; the mascot peeks out meanwhile. */
export default function SecretLogo() {
  const [taps, setTaps] = useState(0);
  const isOpen = taps >= TAPS;

  useEffect(() => {
    if (taps === 0 || isOpen) return;
    const timer = setTimeout(() => setTaps(0), FORGET_MS);
    return () => clearTimeout(timer);
  }, [taps, isOpen]);

  if (!hasInvitations) return image;

  const hidden = `${100 - Math.min(taps, TAPS) * 20}%`;

  return (
    <>
      <img
        src={mascot}
        alt=""
        className="lp-peek"
        style={{
          clipPath: `inset(0 0 ${hidden} 0)`,
          transform: `translate(-50%, ${hidden})`,
        }}
      />
      <button
        type="button"
        className="lp-secret-logo"
        onClick={() => setTaps(taps + 1)}
      >
        {image}
      </button>
      {isOpen && (
        <Suspense>
          <Invitations onClose={() => setTaps(0)} />
        </Suspense>
      )}
    </>
  );
}
