import leo from '@signature/ui/assets/selfie-1.svg';
import maya from '@signature/ui/assets/selfie-2.svg';
import tom from '@signature/ui/assets/selfie-3.svg';
import zoe from '@signature/ui/assets/selfie-4.svg';
import kikoSignature from '@signature/ui/assets/signature-kiko-lune.svg';
import leoSignature from '@signature/ui/assets/signature-leo-vasco.svg';
import mayaSignature from '@signature/ui/assets/signature-maya-bell.svg';
import tomSignature from '@signature/ui/assets/signature-tom-rivo.svg';
import zoeSignature from '@signature/ui/assets/signature-zoe-karm.svg';
import { t } from './i18n';

export interface Star {
  name: string;
  met: string;
  signature: string;
  /** Missing when the star signed without a photo. */
  selfie?: string;
}

/** Made-up stars: the page never shows a real person. */
export const stars = {
  leo: {
    name: 'Léo Vasco',
    met: t.wall.met.concert,
    selfie: leo,
    signature: leoSignature,
  },
  maya: {
    name: 'Maya Bell',
    met: t.wall.met.festival,
    selfie: maya,
    signature: mayaSignature,
  },
  tom: {
    name: 'Tom Rivo',
    met: t.wall.met.stadium,
    selfie: tom,
    signature: tomSignature,
  },
  zoe: {
    name: 'Zoé Karm',
    met: t.wall.met.convention,
    selfie: zoe,
    signature: zoeSignature,
  },
  kiko: { name: 'Kiko Lune', met: t.wall.met.street, signature: kikoSignature },
} satisfies Record<string, Star>;
