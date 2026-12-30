import { colors, outline, radii, typography } from '@signature/ui/theme/web';

const questions = [
  {
    question: 'Ma star doit avoir l’app ?',
    answer: 'Non. Elle signe au doigt, sur ton téléphone.',
  },
  {
    question: 'Il me faut un compte ?',
    answer:
      'Pas pour ton premier selfie. Il est gardé quelque temps sur ton téléphone : crée un compte pour ne pas le perdre et continuer ta collection.',
  },
  {
    question: 'Et si ma star ne veut pas de photo ?',
    answer: 'Elle peut signer sans photo. Tu gardes sa signature toute seule.',
  },
  {
    question: 'C’est pour quand ?',
    answer: 'Bientôt, sur iOS et Android. L’app est en préparation.',
  },
];

export default function Faq() {
  return (
    <section
      style={{
        backgroundColor: colors.surface.backgroundTint,
        borderTop: outline.thick,
      }}
    >
      <div className="lp-section lp-faq">
        <h2 style={typography.displayL}>Avant de courir au premier rang</h2>
        <div>
          {questions.map(({ question, answer }) => (
            <details
              key={question}
              style={{
                backgroundColor: colors.surface.card,
                border: outline.thin,
                borderRadius: radii.regular,
              }}
            >
              <summary style={typography.headingM}>{question}</summary>
              <p className="lp-text">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
