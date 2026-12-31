import { colors, outline, radii, typography } from '@signature/ui/theme/web';
import { APP_NAME } from '../brand';

const questions = [
  {
    question: 'Ma star doit avoir l’app ?',
    answer: 'Non. Elle signe au doigt, sur ton téléphone.',
  },
  {
    question: 'Il me faut un compte ?',
    answer:
      'Pas pour ton premier selfie signé. Il est gardé 7 jours sur ton téléphone : crée un compte gratuit pour ne pas le perdre et en signer deux autres.',
  },
  {
    question: 'Et si ma star ne veut pas de photo ?',
    answer: 'Elle peut signer sans photo. Tu gardes sa signature toute seule.',
  },
  {
    question: 'Et après mes trois selfies signés ?',
    answer: `Ils restent sur ton mur, même sans payer. Pour en ajouter d’autres, il y aura ${APP_NAME}+, par an ou à vie. Pas de formule au mois.`,
  },
  {
    question: 'Je peux publier mon selfie signé ?',
    answer:
      'Oui, si ta star est d’accord : demande-lui avant. En publiant, tu certifies avoir son accord et tu es responsable de ce que tu publies.',
  },
  {
    question: 'C’est pour quand ?',
    answer:
      'Bientôt, sur iPhone, iPad et Android, écran debout ou couché. L’app est en préparation.',
  },
];

export default function Faq() {
  return (
    <section
      style={{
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
