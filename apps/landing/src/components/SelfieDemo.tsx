import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { buttonStyle } from '@signature/ui/components';
import {
  colors,
  outline,
  palette,
  radii,
  typography,
} from '@signature/ui/theme/web';
import mascot from '@signature/ui/assets/mascotte.svg';
import { stars } from '../stars';
import { outlined, signatureHalo } from '../styles';
import Polaroid from './Polaroid';

type Step = 'ready' | 1 | 2 | 3 | 'flash' | 'sign' | 'done';
type Point = [number, number];

const WIDTH = 300;
const HEIGHT = 400;
const COUNT_MS = 800;

/** What follows each step that ends by itself. */
const next: Partial<Record<Step, Step>> = {
  1: 2,
  2: 3,
  3: 'flash',
  flash: 'sign',
};

const toPath = (points: Point[]) => {
  const [first, ...rest] = points;
  if (rest.length === 0) return `M${first.join(' ')}l0.1 0`;
  const curves = rest.slice(0, -1).map(([x, y], i) => {
    const [nextX, nextY] = rest[i + 1];
    return `Q${x} ${y} ${(x + nextX) / 2} ${(y + nextY) / 2}`;
  });
  return `M${first.join(' ')}${curves.join('')}L${rest[rest.length - 1].join(' ')}`;
};

const pill = {
  ...buttonStyle({ variant: 'secondary' }),
  borderRadius: radii.full,
};

/** The gesture of the app, with a drawn selfie: no camera, nothing is sent. */
export default function SelfieDemo() {
  const [step, setStep] = useState<Step>('ready');
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [signedByStar, setSignedByStar] = useState(false);
  const drawing = useRef(false);
  const demo = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const following = next[step];
    if (!following) return;
    const timer = setTimeout(() => setStep(following), COUNT_MS);
    return () => clearTimeout(timer);
  }, [step]);

  // On a phone, the photo is taller than what is left under the title
  useEffect(() => {
    if (step === 1) demo.current?.scrollIntoView({ block: 'nearest' });
  }, [step]);

  // The button that had the focus is gone: hand it to the new instruction
  useEffect(() => {
    if (step === 'sign' || step === 'done') {
      title.current?.focus({ preventScroll: true });
    }
  }, [step]);

  const start = () => {
    setStrokes([]);
    setSignedByStar(false);
    setStep(1);
  };

  const pointAt = (event: PointerEvent): Point => {
    const box = event.currentTarget.getBoundingClientRect();
    return [
      Math.round(((event.clientX - box.left) / box.width) * WIDTH),
      Math.round(((event.clientY - box.top) / box.height) * HEIGHT),
    ];
  };

  const startStroke = (event: PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    const point = pointAt(event);
    setStrokes((all) => [...all, [point]]);
  };

  const extendStroke = (event: PointerEvent) => {
    if (!drawing.current) return;
    const point = pointAt(event);
    setStrokes((all) => [...all.slice(0, -1), [...all[all.length - 1], point]]);
  };

  const endStroke = () => {
    drawing.current = false;
  };

  if (step === 'ready') {
    return (
      <div className="lp-demo">
        <div className="lp-buzzer">
          <img src={mascot} alt="" className="lp-buzzer-mascot" />
          <span
            className="lp-buzzer-base"
            style={{ borderColor: palette.ink }}
          />
          <span
            className="lp-buzzer-side"
            style={{ borderColor: palette.ink }}
          />
          <button
            type="button"
            onClick={start}
            className="lp-buzzer-top"
            style={{ backgroundColor: palette.rose, borderColor: palette.ink }}
          >
            <span style={{ ...outlined, fontSize: '18.8cqw', lineHeight: 1 }}>
              Selfie !
            </span>
            <span style={{ ...typography.button, color: colors.text.onDark }}>
              Appuie pour essayer
            </span>
          </button>
        </div>
      </div>
    );
  }

  const counting = typeof step === 'number';
  const signing = step === 'sign';
  const signed = strokes.length > 0;

  return (
    <div className="lp-demo" ref={demo}>
      <p
        ref={title}
        tabIndex={-1}
        aria-live="polite"
        style={{ ...typography.headingL, outline: 'none', textAlign: 'center' }}
      >
        {signing && 'À toi de jouer la star !'}
        {step === 'done' && 'Et voilà, c’est signé !'}
        {(counting || step === 'flash') && 'Souris !'}
      </p>
      <Polaroid
        selfie={stars.leo.selfie}
        signature={signedByStar ? stars.leo.signature : undefined}
        alt="Un selfie avec une star"
        style={{
          margin: '0 auto',
          padding: 12,
          position: 'relative',
          transform: step === 'done' ? 'rotate(-4deg)' : undefined,
          transition: 'transform 220ms',
          width: 'min(100%, 330px)',
        }}
      >
        {counting && (
          <span
            key={step}
            className="lp-count"
            style={{ ...outlined, backgroundColor: colors.overlay.medium }}
          >
            {step}
          </span>
        )}
        {step === 'flash' && <span className="lp-flash" />}
        {signing && !signed && (
          <span
            className="lp-sign-here"
            style={{ ...typography.headingL, color: colors.text.inverse }}
          >
            Signe ici, avec le doigt
          </span>
        )}
        {(signing || step === 'done') && (
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-hidden="true"
            className="lp-ink"
            onPointerDown={signing ? startStroke : undefined}
            onPointerMove={signing ? extendStroke : undefined}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
            style={{
              cursor: signing ? 'crosshair' : undefined,
              filter: signatureHalo,
              touchAction: signing ? 'none' : undefined,
            }}
          >
            {strokes.map((points, i) => (
              <path
                key={i}
                d={toPath(points)}
                fill="none"
                stroke={palette.encreSignature}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={5}
              />
            ))}
          </svg>
        )}
      </Polaroid>

      <div className="lp-demo-actions">
        {counting &&
          [1, 2, 3].map((n) => (
            <span
              key={n}
              aria-hidden="true"
              style={{
                ...typography.headingL,
                alignItems: 'center',
                backgroundColor: n <= step ? palette.rose : colors.surface.card,
                border: outline.thin,
                borderRadius: radii.full,
                color: n <= step ? colors.text.onDark : colors.text.primary,
                display: 'flex',
                height: 48,
                justifyContent: 'center',
                width: 48,
              }}
            >
              {n}
            </span>
          ))}
        {signing && signed && (
          <>
            <button
              type="button"
              className="sa-press"
              style={pill}
              onClick={() => setStrokes([])}
            >
              Effacer
            </button>
            <button
              type="button"
              className="sa-press"
              style={buttonStyle({ variant: 'action' })}
              onClick={() => setStep('done')}
            >
              C’est signé !
            </button>
          </>
        )}
        {signing && !signed && (
          <button
            type="button"
            className="sa-press"
            style={pill}
            onClick={() => {
              setSignedByStar(true);
              setStep('done');
            }}
          >
            Laisser la star signer
          </button>
        )}
        {step === 'done' && (
          <button
            type="button"
            className="sa-press"
            style={pill}
            onClick={start}
          >
            Recommencer
          </button>
        )}
      </div>
    </div>
  );
}
