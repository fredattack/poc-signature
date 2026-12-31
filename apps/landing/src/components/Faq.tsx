import { colors, outline, radii, typography } from '@signature/ui/theme/web';
import { rich, t } from '../i18n';

const { title, ...questions } = t.faq;

export default function Faq() {
  return (
    <section
      style={{
        borderTop: outline.thick,
      }}
    >
      <div className="lp-section lp-faq">
        <h2 style={typography.displayL}>{title}</h2>
        <div>
          {Object.values(questions).map(({ question, answer }) => (
            <details
              key={question}
              style={{
                backgroundColor: colors.surface.card,
                border: outline.thin,
                borderRadius: radii.regular,
              }}
            >
              <summary style={typography.headingM}>{question}</summary>
              <p className="lp-text">{rich(answer)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
