import { typography } from '@signature/ui/theme/web';
import press from '../assets/ecran-appuie.webp';
import sign from '../assets/ecran-signe.webp';
import smile from '../assets/ecran-souris.webp';
import Phone from './Phone';

const steps = [
  {
    title: 'Appuie',
    text: 'Ta star est là ? Un seul gros bouton, rien à régler.',
    screen: press,
    alt: 'L’accueil de l’app : une mascotte étoile sur un gros bouton rose « Selfie ! »',
  },
  {
    title: 'Souris',
    text: '3, 2, 1, clic ! La photo se prend toute seule.',
    screen: smile,
    alt: 'Le compte à rebours affiche 2 sur le selfie',
  },
  {
    title: 'Fais signer',
    text: 'Tends-lui ton téléphone. Ta star signe au doigt, là où elle veut.',
    screen: sign,
    alt: 'Le selfie signé « Maya Bell » en violet, avec quatre couleurs de stylo',
  },
];

export default function Steps() {
  return (
    <section id="comment" className="lp-section">
      <h2 className="lp-title" style={typography.displayL}>
        Trois gestes, et c’est signé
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
