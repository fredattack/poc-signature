import { typography } from '@signature/ui/theme/web';
import { t } from '../i18n';
import { screens } from '../screens';
import Phone from './Phone';

const steps = (['press', 'smile', 'sign'] as const).map((id) => ({
  ...t.steps[id],
  screen: screens[id],
}));

export default function Steps() {
  return (
    <section id="comment" className="lp-section">
      <h2 className="lp-title" style={typography.displayL}>
        {t.steps.title}
      </h2>
      <ol className="lp-steps">
        {steps.map(({ title, text, screen, alt }) => (
          <li key={title}>
            <Phone>
              <img
                src={screen}
                alt={alt}
                width={640}
                height={1385}
                loading="lazy"
                style={{ display: 'block', height: '100%', width: '100%' }}
              />
            </Phone>
            <div>
              <h3 style={typography.displayM}>{title}</h3>
              <p className="lp-text">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
